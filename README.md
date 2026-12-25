# Hotel Kamat — Visakhapatnam, Andhra Pradesh

Luxury bilingual (**English / తెలుగు**) restaurant website, interactive digital menu with online ordering & PhonePe QR payments, photo gallery with lightbox, Google Maps & reviews integration, and a protected `/admin` CMS dashboard.

## Features
- **Public Website (`/`)**:
  - Full-screen hero, About section, Featured Culinary Creations
  - Interactive 11-category Digital Menu with search, Veg/Popular filters, Dish Spotlight, and scannable QR Menu
  - Online Food Ordering Cart & Checkout (Delivery / Self Pickup, Address, Cash on Delivery or PhonePe / UPI QR + UTR)
  - Photo Gallery with Lightbox and authenticity badges
  - Google Maps Rating (`3.9 / 5 • ~16,350 reviews`), Guest Feedback Form, and Table Booking with PhonePe / UPI QR
- **Protected Admin Dashboard (`/admin`)**:
  - Overview Analytics, Orders & Delivery workflow, Menu Management, Gallery Management, Restaurant & PhonePe QR Setup, Reviews Approval, Enquiries & Bookings, and Website Customisation.

## Environment Variables
Set these before deploying to production:
- `ADMIN_DEFAULT_PASSWORD` — Admin login password (defaults to `KamatVizag#2026` if unset)
- `ADMIN_SESSION_SECRET` — Secret key for HMAC-SHA256 session cookies

## Deployment
Because this app uses Node 22 built-in SQLite (`node:sqlite`, stored in `data/hotel-kamat.db`) and local image uploads (`public/uploads/`), deploy to a persistent-disk host such as **Railway**, **Render** (with Persistent Disk), or an **Ubuntu VPS** (Node 22+):

```bash
npm install
npm run build
npm run start
```
