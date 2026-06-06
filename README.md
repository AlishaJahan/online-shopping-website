# E-commerce Platform (Flipkart Clone)

This project contains a separate Frontend (Next.js) and Backend (Express + SQLite).

## System Requirements
- Node.js (v18.x or later)
- npm (v9.x or later)

---

## How to Run the Application

To run the full application, you need to start **both** the backend server and the frontend Next.js server.

### Step 1: Start the Backend Server
1. Open a new terminal.
2. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
3. Run the backend development server:
   ```bash
   npm run dev
   ```
   *The backend will start running on [http://localhost:5000](http://localhost:5000).*

### Step 2: Start the Frontend Next.js Server
1. Open a second terminal.
2. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
3. Run the Next.js development server:
   ```bash
   npm run dev
   ```
   *The frontend will start running on [http://localhost:3000](http://localhost:3000).*

4. Open your browser and go to [http://localhost:3000](http://localhost:3000).

---

## Features
- **Landing Page**: Banner carousel, dynamic categories, trending products list.
- **Product Search & Filtering**: Fast search bar, category quick-filters, price slider, and sorting options.
- **Product Details Page**: Visual image preview, dynamic reviews, stock quantity controls, and buy now triggers.
- **Shopping Cart**: Real-time quantity updating, interactive item delete, item counts, and price calculations.
- **Secure Guest Checkout**: Delivery details, billing address, dummy credit card/UPI selection, and live order placement updating backend SQLite DB.
