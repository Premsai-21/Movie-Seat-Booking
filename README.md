# ShowTime – Movie Seat Booking

ShowTime is a modern movie ticket booking web application built with React and Vite. Users can browse movies, select theaters and showtimes, choose seats, apply coupon offers, complete a demo payment, and view booking history. It also includes an admin dashboard for managing movies, users, bookings, and offers.

**Live Demo:** [https://movie-seat-booking-red.vercel.app/](https://movie-seat-booking-red.vercel.app/)

## Features

### User Features

- User login and quick demo login
- Browse now-playing and upcoming movies
- Search and filter the movie catalog
- Select a city, theater, language, date, and showtime
- Interactive seat selection
- Gold, Platinum, and Recliner seat categories
- Available, occupied, and selected seat states
- Quick seat selection
- Booking summary with seat-tier pricing
- UPI, card, and wallet payment options
- Flat and percentage coupon discounts
- Booking confirmation ticket
- Booking history
- Cancel bookings and release seats

### Admin Features

- Add, edit, delete, and reset movies
- Manage now-playing and upcoming shows
- View and filter registered users
- View, search, and cancel bookings
- Add, enable, pause, delete, and reset coupons
- Monitor movies, users, active offers, and revenue

## Tech Stack

- React 19
- Vite 8
- JavaScript
- CSS
- Browser Local Storage
- ESLint

## Project Structure

```text
.
├── public/
├── src/
│   ├── assets/
│   │   └── posters/
│   ├── components/
│   │   ├── AdminDashboard.jsx
│   │   ├── BookingHistoryPage.jsx
│   │   ├── BookingModal.jsx
│   │   ├── BookingSummary.jsx
│   │   ├── Header.jsx
│   │   ├── LoginPage.jsx
│   │   ├── MovieBooking.jsx
│   │   ├── MovieSelector.jsx
│   │   ├── MoviesPage.jsx
│   │   ├── PaymentPage.jsx
│   │   ├── SeatLegend.jsx
│   │   ├── SeatMap.jsx
│   │   └── ToastContainer.jsx
│   ├── data/
│   │   ├── movies.js
│   │   ├── offers.js
│   │   ├── seatLayout.js
│   │   └── theaters.js
│   ├── utils/
│   │   ├── formatters.js
│   │   └── storage.js
│   ├── App.css
│   ├── index.css
│   ├── movieBooking.css
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
└── README.md
