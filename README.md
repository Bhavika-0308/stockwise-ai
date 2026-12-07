# StockWise AI

AI-Powered Inventory Forecasting & Smart Reordering System for small shop owners, grocery stores, and retail businesses.

## Tech Stack
- React + Vite (JavaScript + CSS)
- React Router
- Recharts
- PapaParse
- Firebase Authentication & Cloud Firestore

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the project root based on `.env.example` and add your Firebase Web App configuration:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   VITE_FIREBASE_MEASUREMENT_ID=...
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```
