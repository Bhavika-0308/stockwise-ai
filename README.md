# StockWise AI

**AI-Powered Inventory Forecasting & Smart Reordering System**

- **Project Name:** StockWise AI
- **Project Title:** AI-Powered Inventory Forecasting & Smart Reordering System
- **Vertical:** Industries

---

## Problem Statement

Small shop owners, neighborhood grocery stores, and independent retail businesses manage hundreds of products every day with tight margins and limited storage space. Relying on manual stock counts, notebooks, or disconnected spreadsheets frequently leads to:

- **Overstocking products:** Tying up cash flow in slow-moving items and risking spoilage or markdowns.
- **Stockouts on popular items:** Losing daily sales and regular customers when fast-moving products run out unexpectedly.
- **Manual inventory tracking:** Spending hours updating stock records without clear visibility into reorder thresholds.
- **Difficulty predicting customer demand:** Struggling to plan restocks ahead of weekends, festivals, and seasonal shifts.

---

## Proposed Solution

**StockWise AI** is a responsive SaaS web application built with React, Vite, and Firebase that helps small retail businesses turn their store catalog and historical sales records into clear, actionable inventory decisions. Users authenticate securely with Firebase Authentication, manage products in Cloud Firestore, upload historical CSV sales data, and view real-time analytics, moving-average demand forecasts, smart reorder alerts, seasonal simulations, and inventory valuation insights—all isolated per user account.

---

## Target Audience

- Small shop owners and local general stores
- Independent grocery stores and mini-markets
- Small retail businesses looking for spreadsheet-friendly inventory planning without complex enterprise software

---

## Key Features

- **Firebase Authentication & Per-User Data Isolation:** Email/password signup and login (`Remember me` persistence, password reset email), protected `/dashboard/*` routes, and per-UID Firestore scoping (`users/{userId}/...`).
- **Live Analytics Dashboard:** Real-time summary cards, sales trends, category stock distribution, product demand comparison charts, low-stock/reorder alerts, and recent Firestore activity.
- **Inventory Management:** Full CRUD (`Add`, `Edit`, `Delete` with confirmation modal), live search by product name, category filtering, low-stock row highlighting, and automatic total inventory valuation.
- **CSV Sales Data Upload:** Drag-and-drop and file browser upload powered by PapaParse, downloadable sample CSV, strict column/number/date validation, row-level error reporting, duplicate record detection (in-file and against Firestore), upload progress bar, and import summary.
- **Demand Forecasting:** Per-product 7-day and 30-day moving-average demand estimates with Recharts visualizations and graceful insufficient-history handling.
- **Smart Reordering:** Automated reorder point and order quantity calculations using actual stock, demand forecasts, and Firestore-saved supplier lead time & safety stock rules.
- **Seasonal Insights:** Built-in festival/seasonal presets and custom dated events with user-configured uplift estimates.
- **Profit & Inventory Insights:** Category-wise inventory valuation, actual sales trends, top-selling rankings, slow-moving vs. unsold item tracking, and excess inventory detection.
- **Ask StockWise AI:** Interactive natural-language query assistant grounded strictly in the logged-in user's real Firestore records.

---

## Core Analytics Modules

### Demand Forecasting

- Groups historical sales records from `users/{userId}/sales` by product and aggregates quantities by date.
- Uses a trailing moving average over up to the last 7 recorded sales dates (`MOVING_AVERAGE_WINDOW = 7`) to calculate daily velocity, then projects **7-day** and **30-day** demand estimates.
- Requires at least **3 distinct dated sales records** (`MIN_HISTORY_RECORDS = 3`) per product; products with fewer records are marked **Insufficient History** instead of fabricating forecasts.
- Plots **Actual Historical Sales** (solid navy line) alongside **Predicted Demand Estimates** (dashed teal line) in Recharts and displays the exact formula used for each product.

### Smart Reordering

- Combines actual `currentStock` from `users/{userId}/products`, daily demand estimates from the Demand Forecasting module, and per-user settings stored in `users/{userId}/settings/reorder`.
- Applies standard inventory formulas:
  - `Reorder Point = (Average Daily Sales × Supplier Lead Time) + Safety Stock`
  - `Safety Stock = (Average Daily Sales × Supplier Lead Time) × (Safety Stock % / 100)`
  - `Recommended Order Quantity = max(0, Reorder Point - Current Stock)` (rounded up to whole orderable units when above zero)
- Classifies stock into **Critical** (below reorder point), **Low** (at or within 25% above reorder point), **Healthy**, or **No Data** (when no sales history or daily sales rate exists), and estimates reorder cost (`Recommended Qty × Unit Price`).
- Shop owners can configure **Supplier Lead Time (days)** and **Safety Stock Percentage (%)** in **Settings**.

### Seasonal Insights

- Includes 6 built-in events: **Diwali**, **Eid**, **Christmas**, **New Year**, **Summer Season**, and **Monsoon Season**.
- Allows shop owners to create **Custom Seasonal Events** with start/end dates, target category, and expected demand increase percentage stored in `users/{userId}/seasonalEvents/{eventId}`.
- Saves per-event percentage adjustments in `users/{userId}/settings/seasonal`.
- Applies the user-configured percentage to actual historical Firestore sales baselines and compares **Historical Average Demand** vs. **Estimated Seasonal Demand** in a Recharts bar chart—clearly labeled as user-configured planning estimates rather than guaranteed predictions.

### Profit & Inventory Insights

- Calculates **Total Inventory Value** (`currentStock × unitPrice`), total product count, and **Category-Wise Inventory Value**.
- Computes **Total Units Sold**, **Sales Trends Over Time**, and **Top-Selling Products** from actual Firestore sales records (explicitly labeled as **Gross Sales (Not Profit)**).
- Identifies **Slow-Moving Products** (recorded sales averaging below 2 units per recorded sales day) separately from **Products With No Recorded Sales**.
- Highlights **Potential Excess Inventory** where current stock exceeds 30 days of estimated demand (`avgDailyDemand × 30`) and is above minimum stock.

### Ask StockWise AI

- Provides an interactive chat interface with 6 clickable suggested questions, typing indicator, and chat reset (`Clear Chat`) without requiring any paid external AI API.
- Uses keyword/intent matching and product-name lookup to answer questions directly from the signed-in user's real Firestore products, sales, forecasts, and reorder calculations.
- Explains calculation formulas when relevant and clearly informs the user when data is unavailable (for example, explaining that net profit cannot be computed without unit cost prices).

---

## How the Application Works

1. **Public Landing & Auth:** Visitors explore the product overview on `/` (Home, Problem, Features, How It Works, About), then register (`/signup`) or sign in (`/login`) with Firebase Authentication.
2. **Data Entry:** Once authenticated inside `/dashboard`, shop owners add products in **Inventory** (`users/{userId}/products`) and import historical CSV spreadsheets via **Upload Sales Data** (`users/{userId}/sales`).
3. **Configuration:** Owners set supplier lead time and safety stock percentage in **Settings** (`users/{userId}/settings/reorder`).
4. **Automated Analysis:** The **Dashboard**, **Demand Forecast**, **Smart Reorder**, **Seasonal Insights**, **Profit Insights**, and **Ask StockWise** pages subscribe to the logged-in user's Firestore collections in real time to compute charts, alerts, and recommendations.

### Website Pages & Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Marketing landing page (Navbar, Hero with dashboard preview, Problems, Features, How It Works, About, Footer) |
| `/login` | Public | Firebase Email/Password sign-in with Remember Me, password toggle, and Forgot Password reset email |
| `/signup` | Public | Store owner registration saving profile details (`ownerName`, `shopName`) to Firebase & Firestore |
| `/dashboard` | Protected | Live Firestore overview with KPIs, sales trend chart, category pie chart, product demand chart, alerts, and recent activity |
| `/dashboard/inventory` | Protected | Product CRUD, search, category filter, low-stock highlighting, and total stock valuation |
| `/dashboard/upload` | Protected | Drag-and-drop CSV upload, PapaParse validation, duplicate detection, sample CSV download, and import summary |
| `/dashboard/forecast` | Protected | Moving-average 7-day & 30-day demand forecasts per product with Recharts comparison |
| `/dashboard/reorder` | Protected | Reorder point, recommended order quantity, estimated cost, and Critical/Low/Healthy alerts |
| `/dashboard/seasonal` | Protected | 6 preset seasonal events + custom dated events with user-configured uplift estimates |
| `/dashboard/profit` | Protected | Category valuation, sales trends, top sellers, slow-moving vs. unsold tracking, and excess inventory |
| `/dashboard/ask` | Protected | Interactive Q&A assistant backed strictly by the logged-in user's Firestore data |
| `/dashboard/settings` | Protected | Store owner profile view and Firestore-backed Supplier Lead Time & Safety Stock configuration |

### CSV Sales Upload Format

The **Upload Sales Data** page accepts `.csv` files with the following required columns (you can also click **Download Sample CSV** directly in the app):

```csv
product_name,category,date,quantity_sold,current_stock,unit_price,minimum_stock
Whole Milk (1L),Dairy,2026-11-10,24,18,3.49,30
Basmati Rice (5kg),Pantry,2026-11-10,8,42,14.50,15
```

---

## Technology Stack

- **Frontend:** React 19, Vite 6, JavaScript (ES Modules), CSS3
- **Routing:** React Router (`react-router-dom`)
- **Charts & Visualization:** Recharts
- **CSV Parsing:** PapaParse
- **Authentication & Database:** Firebase Authentication & Cloud Firestore (Modular Web SDK v13)

---

## Firebase Setup Instructions

1. Open the [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Register a **Web App** in **Project Settings → Your apps** to obtain your `firebaseConfig` values.
3. Enable **Authentication → Sign-in method → Email/Password**.
4. Create a **Cloud Firestore** database under **Build → Firestore Database**.
5. Configure **Firestore Security Rules** so each user can only access their own documents:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{collectionName}/{docId} {
      allow read, write: if request.auth != null
        && request.auth.uid == userId
        && collectionName in ['products', 'sales', 'settings', 'seasonalEvents'];
    }
  }
}
```

> **Security Note:** Never commit `.env` or any Firebase Admin SDK service account JSON/private key to GitHub.

---

## Installation & Running Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/Bhavika-0308/stockwise-ai.git
   cd stockwise-ai
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create your local `.env` file by copying `.env.example` and filling in your Firebase Web App credentials:
   ```env
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_firebase_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```

4. Start the local development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` in your browser.

5. Build for production:
   ```bash
   npm run build
   ```

### Deploying to Firebase Hosting

A `firebase.json` configuration with SPA rewrites (`**` → `/index.html`) is included for publishing `dist/`:

```bash
npx firebase-tools login
npm run build
npx firebase-tools deploy --only hosting --project your_project_id
```

---

## Project Folder Structure

```text
stockwise-ai/
├── .env.example
├── .gitignore
├── firebase.json
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── vite.config.js
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── components/
    │   ├── AboutSection.jsx
    │   ├── FeaturesSection.jsx
    │   ├── Footer.jsx
    │   ├── HeroSection.jsx
    │   ├── HowItWorksSection.jsx
    │   ├── Icons.jsx
    │   ├── Navbar.jsx
    │   ├── PasswordInput.jsx
    │   ├── ProblemSection.jsx
    │   ├── ProtectedRoute.jsx
    │   └── dashboard/
    │       ├── ConfirmDeleteModal.jsx
    │       ├── CustomSeasonalEventModal.jsx
    │       ├── DashboardLayout.jsx
    │       ├── EmptyState.jsx
    │       ├── LoadingSkeleton.jsx
    │       ├── ProductFormModal.jsx
    │       ├── Sidebar.jsx
    │       ├── StatCard.jsx
    │       └── Topbar.jsx
    ├── context/
    │   └── AuthContext.jsx
    ├── firebase/
    │   └── config.js
    ├── pages/
    │   ├── AskStockWisePage.jsx
    │   ├── DashboardPage.jsx
    │   ├── DemandForecastPage.jsx
    │   ├── HomePage.jsx
    │   ├── InventoryPage.jsx
    │   ├── LoginPage.jsx
    │   ├── ProfitInsightsPage.jsx
    │   ├── SeasonalInsightsPage.jsx
    │   ├── SettingsPage.jsx
    │   ├── SignupPage.jsx
    │   ├── SmartReorderPage.jsx
    │   └── UploadSalesPage.jsx
    ├── services/
    │   ├── productService.js
    │   ├── salesService.js
    │   ├── seasonalService.js
    │   └── settingsService.js
    ├── styles/
    │   └── global.css
    └── utils/
        ├── csvSalesParser.js
        ├── demandForecast.js
        ├── firebaseErrors.js
        ├── profitInsights.js
        ├── seasonalInsights.js
        ├── smartReorder.js
        ├── stockwiseAssistant.js
        └── validation.js
```

---

## Limitations and Assumptions

- **Historical Moving Average:** Demand forecasts use a trailing moving average over up to 7 recorded sales dates and require at least 3 distinct dated sales records per product. They assume recent sales patterns remain indicative of near-term demand and do not use external macroeconomic signals.
- **Seasonal Adjustments:** Seasonal uplift percentages are user-configured planning estimates applied to historical baselines—they are not automated predictions or guaranteed sales increases.
- **Gross Sales vs. Net Profit:** The current product and CSV schemas store selling `unitPrice` without supplier unit cost prices; therefore, sales totals represent gross sales value rather than net profit.
- **Assistant Scope:** Ask StockWise AI uses deterministic keyword and intent matching over the user's Firestore data rather than an external generative LLM API.
- **CSV Duplicate Check:** CSV duplicate detection uses `(product_name, date)` pairs; multiple transactions for the same product on the same date should be aggregated per day prior to upload.
