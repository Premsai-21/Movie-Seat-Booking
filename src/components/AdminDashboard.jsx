import { useMemo, useState } from "react";
import defaultPosterFallback from "../assets/posters/pushpa-2.jpg";
import { getMovieLanguages } from "../data/movies.js";
import {
  formatCurrency,
  formatDateLabel,
  formatShowtimeLabel,
} from "../utils/formatters.js";

const ALL_LANGUAGES = ["Telugu", "Hindi", "English", "Tamil", "Kannada"];

const emptyForm = {
  id: "",
  movieName: "",
  price: 200,
  genre: "Action • Drama",
  duration: "2h 45m",
  rating: "8.2",
  languages: ["Telugu", "Hindi"],
  format: "Dolby Atmos",
  isUpcoming: false,
  releaseDate: "",
  showtimesText: "2026-01-11T14:00, 2026-01-11T18:30, 2026-01-12T20:00",
  poster: defaultPosterFallback,
};

const emptyOfferForm = {
  code: "",
  title: "",
  description: "",
  discountType: "flat",
  value: 50,
  minSubtotal: 100,
  minSeats: 1,
};

export default function AdminDashboard({
  movies,
  offers,
  users,
  bookings,
  onAddMovie,
  onUpdateMovie,
  onDeleteMovie,
  onResetCatalog,
  onDeleteUser,
  onCancelBooking,
  onAddOffer,
  onToggleOffer,
  onDeleteOffer,
  onResetOffers,
  onOpenStorefront,
}) {
  const [activeTab, setActiveTab] = useState("shows");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerForm, setOfferForm] = useState(emptyOfferForm);
  const [offerError, setOfferError] = useState("");
  const [selectedUserFilter, setSelectedUserFilter] = useState("");
  const [bookingCategoryFilter, setBookingCategoryFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const totalRevenue = useMemo(
    () => bookings.reduce((sum, b) => sum + (b.total || 0), 0),
    [bookings],
  );

  const filteredMovies = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return movies;
    return movies.filter(
      (m) =>
        m.movieName.toLowerCase().includes(q) ||
        m.genre.toLowerCase().includes(q) ||
        getMovieLanguages(m).join(" ").toLowerCase().includes(q),
    );
  }, [movies, searchTerm]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (bookingCategoryFilter === "regular" && b.isUpcoming) return false;
      if (bookingCategoryFilter === "advance" && !b.isUpcoming) return false;
      if (
        selectedUserFilter &&
        (b.userEmail || b.email || "").toLowerCase() !==
          selectedUserFilter.toLowerCase()
      ) {
        return false;
      }
      const q = searchTerm.trim().toLowerCase();
      if (!q) return true;
      return (
        b.movieName.toLowerCase().includes(q) ||
        (b.userName || "").toLowerCase().includes(q) ||
        (b.userEmail || b.email || "").toLowerCase().includes(q) ||
        (b.bookingId || "").toLowerCase().includes(q)
      );
    });
  }, [bookings, bookingCategoryFilter, selectedUserFilter, searchTerm]);

  const startCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setShowForm(true);
  };

  const startEdit = (movie) => {
    setEditingId(movie.id);
    setForm({
      id: movie.id,
      movieName: movie.movieName,
      price: movie.price,
      genre: movie.genre,
      duration: movie.duration,
      rating: movie.rating,
      languages: getMovieLanguages(movie),
      format: movie.format,
      isUpcoming: !!movie.isUpcoming,
      releaseDate: movie.releaseDate || "",
      showtimesText: (movie.showtimes || []).join(", "),
      poster: movie.poster || defaultPosterFallback,
    });
    setFormError("");
    setShowForm(true);
  };

  const toggleLanguage = (lang) => {
    setForm((prev) => {
      const exists = prev.languages.includes(lang);
      const next = exists
        ? prev.languages.filter((l) => l !== lang)
        : [...prev.languages, lang];
      return { ...prev, languages: next };
    });
  };

  const handleSaveShow = (e) => {
    e.preventDefault();
    if (!form.movieName.trim()) {
      setFormError("Movie title is required.");
      return;
    }
    const priceNum = Number(form.price);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setFormError("Ticket price must be greater than 0.");
      return;
    }
    if (!form.languages.length) {
      setFormError("Select at least one language for this movie.");
      return;
    }
    const showtimes = form.showtimesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!showtimes.length) {
      setFormError("Provide at least one showtime (e.g. 2026-01-11T18:00).");
      return;
    }

    const payload = {
      id:
        editingId ||
        `${form.movieName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`,
      movieName: form.movieName.trim(),
      price: priceNum,
      genre: form.genre.trim() || "Drama",
      duration: form.duration.trim() || "2h 30m",
      rating: form.rating.trim() || "8.0",
      languages: form.languages,
      language: form.languages.join(" / "),
      format: form.format.trim() || "2D",
      isUpcoming: !!form.isUpcoming,
      releaseDate: form.isUpcoming
        ? form.releaseDate.trim() || "Coming Soon"
        : undefined,
      showtimes,
      poster: form.poster || defaultPosterFallback,
    };

    if (editingId) {
      onUpdateMovie(payload);
    } else {
      onAddMovie(payload);
    }
    setShowForm(false);
    setEditingId(null);
  };

  const handleSaveOffer = (e) => {
    e.preventDefault();
    const code = offerForm.code.trim().toUpperCase();
    if (!code) {
      setOfferError("Coupon code is required.");
      return;
    }
    if (offers.some((o) => o.code === code)) {
      setOfferError(`Coupon "${code}" already exists.`);
      return;
    }
    const val = Number(offerForm.value);
    if (!Number.isFinite(val) || val <= 0) {
      setOfferError("Discount value must be greater than 0.");
      return;
    }
    onAddOffer({
      code,
      title: offerForm.title.trim() || `${code} Offer`,
      description:
        offerForm.description.trim() ||
        `Save ${offerForm.discountType === "percent" ? `${val}%` : `₹${val}`} on your booking.`,
      discountType: offerForm.discountType,
      value: val,
      maxDiscount: offerForm.discountType === "percent" ? 150 : undefined,
      minSubtotal: Number(offerForm.minSubtotal) || 0,
      minSeats: Number(offerForm.minSeats) || 1,
      active: true,
    });
    setOfferForm(emptyOfferForm);
    setOfferError("");
    setShowOfferForm(false);
  };

  return (
    <main className="pageShell">
      <section className="moviesHeroBanner adminHeroBanner">
        <div className="adminHeroContent">
          <div>
            <span className="heroEyebrow">
              Admin Control Center • Local Storage Mode
            </span>
            <h2>Full Admin Control Without Backend</h2>
            <p>
              Manage all shows (add, edit, delete), inspect and manage user
              accounts, cancel bookings to free seats, and configure payment
              offers.
            </p>
          </div>
          <button
            type="button"
            className="backNavBtn"
            onClick={onOpenStorefront}
          >
            Preview User Storefront →
          </button>
        </div>
      </section>

      <section className="statsStrip" aria-label="Admin overview metrics">
        <div className="statCard">
          <span className="statLabel">Total Movies</span>
          <strong className="statValue">{movies.length}</strong>
        </div>
        <div className="statCard">
          <span className="statLabel">Registered Users</span>
          <strong className="statValue">{users.length}</strong>
        </div>
        <div className="statCard">
          <span className="statLabel">Active Coupons</span>
          <strong className="statValue">
            {offers.filter((o) => o.active !== false).length}
          </strong>
        </div>
        <div className="statCard">
          <span className="statLabel">Total Revenue</span>
          <strong className="statValue accentEmerald">
            {formatCurrency(totalRevenue)}
          </strong>
        </div>
      </section>

      <div className="adminToolbar">
        <div className="adminTabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "shows"}
            className={`datePillBtn${activeTab === "shows" ? " active" : ""}`}
            onClick={() => setActiveTab("shows")}
          >
            Movies &amp; Shows ({movies.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "users"}
            className={`datePillBtn${activeTab === "users" ? " active" : ""}`}
            onClick={() => setActiveTab("users")}
          >
            Users &amp; Bookings ({bookings.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "offers"}
            className={`datePillBtn${activeTab === "offers" ? " active" : ""}`}
            onClick={() => setActiveTab("offers")}
          >
            Coupons &amp; Offers ({offers.length})
          </button>
        </div>

        <div className="adminToolbarRight">
          {activeTab !== "offers" && (
            <input
              type="search"
              className="movieSearchInput"
              placeholder={
                activeTab === "shows"
                  ? "Filter shows by title, language..."
                  : "Search users or booking ID..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          )}
          {activeTab === "shows" && (
            <>
              <button
                type="button"
                className="promoApplyBtn"
                onClick={startCreate}
              >
                + Add Show
              </button>
              <button
                type="button"
                className="backNavBtn"
                onClick={onResetCatalog}
              >
                Reset Catalog
              </button>
            </>
          )}
          {activeTab === "offers" && (
            <>
              <button
                type="button"
                className="promoApplyBtn"
                onClick={() => setShowOfferForm((v) => !v)}
              >
                + Add Coupon
              </button>
              <button
                type="button"
                className="backNavBtn"
                onClick={onResetOffers}
              >
                Reset Offers
              </button>
            </>
          )}
        </div>
      </div>

      {activeTab === "shows" && (
        <>
          {showForm && (
            <section className="movieGallerySection adminFormSection">
              <div className="offersHeaderRow">
                <h3 style={{ margin: 0 }}>
                  {editingId ? "Edit Movie / Show" : "Add New Movie / Show"}
                </h3>
                <button
                  type="button"
                  className="backNavBtn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </div>

              <form className="adminShowForm" onSubmit={handleSaveShow}>
                <div className="adminFormGrid">
                  <div className="contactFieldGroup">
                    <label htmlFor="adminMovieName">Movie Title</label>
                    <input
                      id="adminMovieName"
                      type="text"
                      value={form.movieName}
                      onChange={(e) =>
                        setForm({ ...form, movieName: e.target.value })
                      }
                      placeholder="e.g. RRR: Re-Release"
                    />
                  </div>
                  <div className="contactFieldGroup">
                    <label htmlFor="adminMoviePrice">
                      Gold Base Price (INR)
                    </label>
                    <input
                      id="adminMoviePrice"
                      type="number"
                      min="1"
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                    />
                  </div>
                  <div className="contactFieldGroup">
                    <label htmlFor="adminMovieGenre">Genre</label>
                    <input
                      id="adminMovieGenre"
                      type="text"
                      value={form.genre}
                      onChange={(e) =>
                        setForm({ ...form, genre: e.target.value })
                      }
                    />
                  </div>
                  <div className="contactFieldGroup">
                    <label htmlFor="adminMovieFormat">Format</label>
                    <input
                      id="adminMovieFormat"
                      type="text"
                      value={form.format}
                      onChange={(e) =>
                        setForm({ ...form, format: e.target.value })
                      }
                    />
                  </div>
                  <div className="contactFieldGroup">
                    <label htmlFor="adminMovieDuration">Duration</label>
                    <input
                      id="adminMovieDuration"
                      type="text"
                      value={form.duration}
                      onChange={(e) =>
                        setForm({ ...form, duration: e.target.value })
                      }
                    />
                  </div>
                  <div className="contactFieldGroup">
                    <label htmlFor="adminMovieStatus">Release Type</label>
                    <select
                      id="adminMovieStatus"
                      className="selectControl"
                      value={form.isUpcoming ? "upcoming" : "now"}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          isUpcoming: e.target.value === "upcoming",
                        })
                      }
                    >
                      <option value="now">Now Showing</option>
                      <option value="upcoming">
                        Upcoming (Advance Booking)
                      </option>
                    </select>
                  </div>
                </div>

                {form.isUpcoming && (
                  <div className="contactFieldGroup">
                    <label htmlFor="adminReleaseDate">Release Date</label>
                    <input
                      id="adminReleaseDate"
                      type="text"
                      placeholder="e.g. 15 Aug 2026"
                      value={form.releaseDate}
                      onChange={(e) =>
                        setForm({ ...form, releaseDate: e.target.value })
                      }
                    />
                  </div>
                )}

                <div>
                  <span className="fieldLabel">Available Languages</span>
                  <div className="datePills">
                    {ALL_LANGUAGES.map((lang) => {
                      const active = form.languages.includes(lang);
                      return (
                        <button
                          key={lang}
                          type="button"
                          className={`datePillBtn${active ? " active" : ""}`}
                          onClick={() => toggleLanguage(lang)}
                        >
                          {lang}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="contactFieldGroup">
                  <label htmlFor="adminShowtimes">
                    Showtimes (comma-separated ISO date-times)
                  </label>
                  <input
                    id="adminShowtimes"
                    type="text"
                    value={form.showtimesText}
                    onChange={(e) =>
                      setForm({ ...form, showtimesText: e.target.value })
                    }
                  />
                </div>

                {formError && (
                  <div className="alert warning" role="alert">
                    <span className="alertText">{formError}</span>
                  </div>
                )}

                <div className="buttonCont">
                  <button
                    type="submit"
                    className="payNowBtn"
                    style={{ marginTop: 0 }}
                  >
                    {editingId ? "Save Show Changes" : "Add Show to Catalog"}
                  </button>
                </div>
              </form>
            </section>
          )}

          <section className="movieGallerySection" aria-label="Shows list">
            <div className="adminTableWrap">
              <table className="adminTable">
                <thead>
                  <tr>
                    <th>Movie</th>
                    <th>Status</th>
                    <th>Languages</th>
                    <th>Gold / Plat / Recliner</th>
                    <th>Showtimes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMovies.map((movie) => (
                    <tr key={movie.id}>
                      <td>
                        <div className="adminMovieCell">
                          <img
                            src={movie.poster}
                            alt=""
                            className="adminMiniPoster"
                          />
                          <div>
                            <strong>{movie.movieName}</strong>
                            <div className="adminSubCell">
                              {movie.format} • {movie.duration}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={
                            movie.isUpcoming
                              ? "advanceChip"
                              : "ticketSuccessTag"
                          }
                          style={{ marginBottom: 0 }}
                        >
                          {movie.isUpcoming
                            ? `Upcoming (${movie.releaseDate || "TBA"})`
                            : "Now Showing"}
                        </span>
                      </td>
                      <td>{getMovieLanguages(movie).join(", ")}</td>
                      <td>
                        ₹{movie.price} / ₹{movie.price + 60} / ₹
                        {movie.price + 160}
                      </td>
                      <td>{movie.showtimes?.length || 0} slots</td>
                      <td>
                        <div className="adminRowActions">
                          <button
                            type="button"
                            className="offerActionBtn"
                            onClick={() => startEdit(movie)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="removeCouponBtn"
                            onClick={() => onDeleteMovie(movie.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === "users" && (
        <div className="adminUsersLayout">
          <section
            className="movieGallerySection"
            aria-label="Registered users"
          >
            <div className="offersHeaderRow">
              <h3 style={{ margin: 0 }}>Registered Users ({users.length})</h3>
              {selectedUserFilter && (
                <button
                  type="button"
                  className="removeCouponBtn"
                  onClick={() => setSelectedUserFilter("")}
                >
                  Clear User Filter
                </button>
              )}
            </div>

            {!users.length ? (
              <p className="noSelected">
                No user logins recorded yet. Sign in via User Login to see user
                profiles here.
              </p>
            ) : (
              <div className="adminUsersGrid">
                {users.map((u) => {
                  const userBookings = bookings.filter(
                    (b) =>
                      (b.userEmail || b.email || "").toLowerCase() ===
                      u.email.toLowerCase(),
                  );
                  const spent = userBookings.reduce(
                    (s, b) => s + (b.total || 0),
                    0,
                  );
                  const active =
                    selectedUserFilter.toLowerCase() === u.email.toLowerCase();
                  return (
                    <div
                      key={u.email}
                      className={`adminUserCard${active ? " active" : ""}`}
                    >
                      <div
                        className="adminUserClickArea"
                        role="button"
                        tabIndex={0}
                        onClick={() =>
                          setSelectedUserFilter(active ? "" : u.email)
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            setSelectedUserFilter(active ? "" : u.email);
                          }
                        }}
                      >
                        <strong>{u.name}</strong>
                        <div className="adminSubCell">{u.email}</div>
                        <div className="adminUserStats">
                          <span>{userBookings.length} bookings</span>
                          <span className="accentEmerald">
                            {formatCurrency(spent)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="removeCouponBtn"
                        style={{ marginTop: 8, alignSelf: "flex-start" }}
                        onClick={() => onDeleteUser(u.email)}
                      >
                        Remove User
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section
            className="movieGallerySection"
            aria-label="All user bookings"
          >
            <div className="offersHeaderRow">
              <h3 style={{ margin: 0 }}>
                All Bookings ({filteredBookings.length})
              </h3>
              <div className="datePills">
                <button
                  type="button"
                  className={`datePillBtn${bookingCategoryFilter === "all" ? " active" : ""}`}
                  onClick={() => setBookingCategoryFilter("all")}
                >
                  All
                </button>
                <button
                  type="button"
                  className={`datePillBtn${bookingCategoryFilter === "regular" ? " active" : ""}`}
                  onClick={() => setBookingCategoryFilter("regular")}
                >
                  Now Showing
                </button>
                <button
                  type="button"
                  className={`datePillBtn${bookingCategoryFilter === "advance" ? " active" : ""}`}
                  onClick={() => setBookingCategoryFilter("advance")}
                >
                  Advance Booking
                </button>
              </div>
            </div>

            {!filteredBookings.length ? (
              <p className="noSelected">No bookings found.</p>
            ) : (
              <div className="adminTableWrap">
                <table className="adminTable">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>User</th>
                      <th>Movie &amp; Language</th>
                      <th>Venue &amp; Showtime</th>
                      <th>Seats &amp; Tier</th>
                      <th>Paid</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.bookingId}>
                        <td>
                          <strong>{b.bookingId}</strong>
                          <div className="adminSubCell">
                            {b.isUpcoming ? "Advance" : "Regular"}
                          </div>
                        </td>
                        <td>
                          <div>{b.userName || "Guest"}</div>
                          <div className="adminSubCell">
                            {b.userEmail || b.email}
                          </div>
                        </td>
                        <td>
                          <div>{b.movieName}</div>
                          <div className="adminSubCell">
                            {b.language} • {b.format}
                          </div>
                        </td>
                        <td>
                          <div>{b.venue}</div>
                          <div className="adminSubCell">
                            {formatDateLabel(b.showtime)} •{" "}
                            {formatShowtimeLabel(b.showtime)}
                          </div>
                        </td>
                        <td>
                          <div>
                            {(b.seats || []).map((s) => `#${s}`).join(", ")}
                          </div>
                          {b.seatTiers?.length > 0 && (
                            <div className="adminSubCell">
                              {b.seatTiers.join(", ")}
                            </div>
                          )}
                        </td>
                        <td className="accentEmerald">
                          <strong>{formatCurrency(b.total)}</strong>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="removeCouponBtn"
                            onClick={() => onCancelBooking(b.bookingId)}
                          >
                            Cancel &amp; Free Seats
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === "offers" && (
        <>
          {showOfferForm && (
            <section className="movieGallerySection adminFormSection">
              <div className="offersHeaderRow">
                <h3 style={{ margin: 0 }}>Create Promo Offer</h3>
                <button
                  type="button"
                  className="backNavBtn"
                  onClick={() => setShowOfferForm(false)}
                >
                  Cancel
                </button>
              </div>
              <form className="adminShowForm" onSubmit={handleSaveOffer}>
                <div className="adminFormGrid">
                  <div className="contactFieldGroup">
                    <label htmlFor="offerCode">Coupon Code</label>
                    <input
                      id="offerCode"
                      type="text"
                      placeholder="e.g. RECLINER75"
                      value={offerForm.code}
                      onChange={(e) =>
                        setOfferForm({
                          ...offerForm,
                          code: e.target.value.toUpperCase(),
                        })
                      }
                    />
                  </div>
                  <div className="contactFieldGroup">
                    <label htmlFor="offerTitle">Offer Title</label>
                    <input
                      id="offerTitle"
                      type="text"
                      placeholder="e.g. ₹75 Off"
                      value={offerForm.title}
                      onChange={(e) =>
                        setOfferForm({ ...offerForm, title: e.target.value })
                      }
                    />
                  </div>
                  <div className="contactFieldGroup">
                    <label htmlFor="offerType">Discount Type</label>
                    <select
                      id="offerType"
                      className="selectControl"
                      value={offerForm.discountType}
                      onChange={(e) =>
                        setOfferForm({
                          ...offerForm,
                          discountType: e.target.value,
                        })
                      }
                    >
                      <option value="flat">Flat Amount (₹)</option>
                      <option value="percent">Percentage (%)</option>
                    </select>
                  </div>
                  <div className="contactFieldGroup">
                    <label htmlFor="offerValue">Value (₹ or %)</label>
                    <input
                      id="offerValue"
                      type="number"
                      min="1"
                      value={offerForm.value}
                      onChange={(e) =>
                        setOfferForm({ ...offerForm, value: e.target.value })
                      }
                    />
                  </div>
                  <div className="contactFieldGroup">
                    <label htmlFor="offerMinSeats">Min Tickets</label>
                    <input
                      id="offerMinSeats"
                      type="number"
                      min="1"
                      value={offerForm.minSeats}
                      onChange={(e) =>
                        setOfferForm({ ...offerForm, minSeats: e.target.value })
                      }
                    />
                  </div>
                  <div className="contactFieldGroup">
                    <label htmlFor="offerMinSub">Min Subtotal (₹)</label>
                    <input
                      id="offerMinSub"
                      type="number"
                      min="0"
                      value={offerForm.minSubtotal}
                      onChange={(e) =>
                        setOfferForm({
                          ...offerForm,
                          minSubtotal: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div className="contactFieldGroup">
                  <label htmlFor="offerDesc">Description</label>
                  <input
                    id="offerDesc"
                    type="text"
                    placeholder="Short offer description"
                    value={offerForm.description}
                    onChange={(e) =>
                      setOfferForm({
                        ...offerForm,
                        description: e.target.value,
                      })
                    }
                  />
                </div>
                {offerError && (
                  <div className="alert warning" role="alert">
                    <span className="alertText">{offerError}</span>
                  </div>
                )}
                <button
                  type="submit"
                  className="payNowBtn"
                  style={{ marginTop: 0 }}
                >
                  Save Offer
                </button>
              </form>
            </section>
          )}

          <section className="movieGallerySection" aria-label="Manage coupons">
            <div className="adminTableWrap">
              <table className="adminTable">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {offers.map((offer) => (
                    <tr key={offer.code}>
                      <td>
                        <span className="offerCodeBadge">{offer.code}</span>
                      </td>
                      <td>
                        <strong>{offer.title}</strong>
                      </td>
                      <td>{offer.description}</td>
                      <td>
                        <span
                          className={
                            offer.active !== false
                              ? "ticketSuccessTag"
                              : "advanceChip"
                          }
                          style={{ marginBottom: 0 }}
                        >
                          {offer.active !== false ? "Active" : "Paused"}
                        </span>
                      </td>
                      <td>
                        <div className="adminRowActions">
                          <button
                            type="button"
                            className="offerActionBtn"
                            onClick={() => onToggleOffer(offer.code)}
                          >
                            {offer.active !== false ? "Pause" : "Enable"}
                          </button>
                          <button
                            type="button"
                            className="removeCouponBtn"
                            onClick={() => onDeleteOffer(offer.code)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
