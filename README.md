# ShowTime – Movie Ticket Booking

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

## Demo Credentials

### User Login

Enter a valid name and email address with a password containing at least four characters.

Quick demo user:

- Name: `Prem`
- Email: `prem@showtime.in`

### Admin Login

- Email: `admin@showtime.in`
- Password: `admin123`

## Local Storage

This project does not use a backend. It stores application data in the browser using `localStorage`.

Saved data includes:

- Selected and occupied seats
- Movie catalog changes
- Coupon and offer changes
- Registered users
- Booking records
- Booking cancellations

Data is stored separately for each browser or browser profile.

## Booking Flow

1. Sign in as a user.
2. Browse now-playing or upcoming movies.
3. Select a city and theater.
4. Choose a language, date, and showtime.
5. Select seats on the seat map.
6. Review the booking details.
7. Apply an eligible coupon.
8. Enter contact and payment details.
9. Confirm the booking and view the ticket.

## Demo Notice

Login and payment functionality is for demonstration purposes only. It does not authenticate with a backend or process real payments. Do not enter real card, UPI, or banking information.

## Language Composition

- JavaScript: 66.3%
- CSS: 32.6%
- HTML: 1.1%

## License

No license has been added to this project.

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

