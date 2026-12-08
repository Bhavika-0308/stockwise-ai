# StockWise AI – AI-Powered Inventory Forecasting & Smart Reordering System

- **Project Title:** StockWise AI – AI-Powered Inventory Forecasting & Smart Reordering System
- **Chosen Vertical:** Industries *(Retail, Grocery & Small Businesses)*
- **Live Application Link:** https://stockwise-ai-navy.vercel.app/
- **GitHub Repository:** https://github.com/Bhavika-0308/stockwise-ai

---

## 1. Problem Identified

Small shop owners, neighborhood grocery stores, and independent retail businesses manage hundreds of SKUs daily with tight working capital and limited shelf/storage space. Relying on manual stock counts, paper logs, or disconnected spreadsheets creates four recurring operational problems:

- **Overstocking products:** Excess inventory ties up cash flow, takes up valuable shelf space, and increases spoilage or markdown losses.
- **Stockouts on popular products:** Running out of fast-moving daily staples causes immediate lost sales and drives repeat customers to nearby stores.
- **Manual inventory management:** Tracking stock and reordering manually takes hours each week and increases human counting errors.
- **Difficulty predicting customer demand:** Without structured historical sales analysis, store owners struggle to estimate demand ahead of busy weeks, seasons, and local festivals.

---

## 2. Target Audience

- Small retail shop owners and general stores
- Independent grocery stores and mini-markets
- Neighborhood retail businesses seeking practical, CSV-ready inventory forecasting and reordering without complex enterprise ERP software

---

## 3. Proposed Solution

**StockWise AI** is a responsive SaaS web platform built with React, Vite, and Firebase that helps small business owners manage store inventory, import historical CSV sales spreadsheets, visualize demand trends, and generate transparent restocking recommendations. Each store owner logs into an isolated workspace backed by Firebase Authentication and Cloud Firestore, where all analytics, alerts, and Q&A responses are computed directly from their own real store data.

---

## 4. Approach and Logic (Workflows, Decision-Making & Underlying Rules)

### End-to-End Application Workflow
1. **Authentication & Isolation:** Users sign up or log in via Firebase Authentication; every Firestore read/write is scoped strictly to `users/{userId}/...`.
2. **Inventory & Sales Ingestion:** Owners add/manage products in **Inventory** (`users/{userId}/products`) and upload historical sales spreadsheets in **Upload Sales Data** (`users/{userId}/sales`).
3. **Rule Configuration:** Owners configure supplier lead time and safety stock percentage in **Settings** (`users/{userId}/settings/reorder`).
4. **Analytics & Decision Support:** Real-time Firestore listeners feed deterministic calculations for **Demand Forecasting**, **Smart Reordering**, **Seasonal Insights**, **Profit & Inventory Insights**, and **Ask StockWise AI**.

### Decision-Making & Underlying Rules

- **CSV Parsing & Validation Rules (`src/utils/csvSalesParser.js`):**
  - Requires exact headers: `product_name, category, date, quantity_sold, current_stock, unit_price, minimum_stock`.
  - Rejects empty fields, non-numeric values, negative quantities/stock/prices, and invalid calendar dates.
  - Detects duplicate `(product_name, date)` records both inside the uploaded CSV and against existing Cloud Firestore sales records, skipping invalid rows with row-specific error messages.
  - Never overwrites existing inventory products during sales import; optional new-product sync only adds product names not already present in Inventory.

- **Demand Forecasting Logic (`src/utils/demandForecast.js`):**
  - Aggregates sales quantities per product per date and sorts chronologically.
  - Requires at least **3 distinct dated sales records** (`MIN_HISTORY_RECORDS = 3`) per product; items below this threshold are marked **Insufficient History** (`null` forecast) rather than inventing numbers.
  - Computes a **trailing moving average** over up to the latest **7 recorded sales dates** (`MOVING_AVERAGE_WINDOW = 7`), projecting **7-day** (`avg × 7`) and **30-day** (`avg × 30`) demand estimates.

- **Smart Reordering Rules (`src/utils/smartReorder.js`):**
  - Uses actual `currentStock` from Firestore Inventory, daily demand from Demand Forecasting (falling back to partial sales history or Inventory `dailySales` only when available; otherwise marked **No Data**), and saved user settings (default: `3` days lead time, `20%` safety stock):
    - `Lead-Time Demand = Average Daily Sales × Supplier Lead Time`
    - `Safety Stock = Lead-Time Demand × (Safety Stock % / 100)`
    - `Reorder Point = Lead-Time Demand + Safety Stock`
    - `Recommended Order Quantity = max(0, ceil(Reorder Point - Current Stock))`
    - `Estimated Reorder Cost = Recommended Order Quantity × Unit Price`
  - **Alert Classifications:**
    - **Critical:** `currentStock < Reorder Point`
    - **Low:** `Reorder Point <= currentStock <= Reorder Point × 1.25`
    - **Healthy:** `currentStock > Reorder Point × 1.25`

- **Seasonal Demand Insights Rules (`src/utils/seasonalInsights.js`):**
  - Includes 6 preset events (**Diwali**, **Eid**, **Christmas**, **New Year**, **Summer Season**, **Monsoon Season**) plus user-created custom dated events (`users/{userId}/seasonalEvents/{eventId}`).
  - Applies the user-configured uplift percentage (`0%–200%`) strictly to actual historical baselines and labels adjusted figures as **user-configured estimates**, never guaranteed predictions.

- **Profit & Inventory Insights Rules (`src/utils/profitInsights.js`):**
  - **Total & Category Inventory Value:** `sum(currentStock × unitPrice)`.
  - **Sales Totals:** Sum of recorded `quantity_sold` and gross sales value (explicitly labeled as **Gross Sales (Not Profit)**).
  - **Slow-Moving Products:** Products with recorded sales averaging `< 2` units per recorded sales date (`SLOW_MOVING_DAILY_THRESHOLD = 2`), listed separately from **Products With No Recorded Sales**.
  - **Potential Excess Inventory:** Products where `currentStock > (avgDailyDemand × 30)` and `currentStock > minStock`.

- **Ask StockWise AI Logic (`src/utils/stockwiseAssistant.js`):**
  - Uses deterministic keyword, intent, and product-name matching over the signed-in user's live Firestore data (`products`, `sales`, `settings`, forecasts, reorder plans, and inventory insights).
  - Explains calculation steps and transparently states when data is unavailable (e.g., net profit cannot be computed without unit cost prices).

---

## 5. Technology Stack

- **Frontend Framework:** React 19, Vite 6, JavaScript (ES Modules), CSS3
- **Routing:** React Router (`react-router-dom`)
- **Data Visualization:** Recharts
- **CSV Processing:** PapaParse
- **Backend / Cloud Services:** Firebase Authentication (Email/Password) & Cloud Firestore (Modular Web SDK v13)
- **Hosting:** Vercel (`vercel.json` SPA rewrites) / Firebase Hosting (`firebase.json`)

---

## 6. How It Works (Main Features & Usage)

### Website Pages & Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Landing page with Hero revolving showcase, problem overview, 6 feature cards, 4-step workflow, About section, and smooth navigation |
| `/login` | Public | Email/Password sign-in with show/hide password, Remember Me persistence, and Forgot Password reset email |
| `/signup` | Public | Store owner registration saving profile details (`ownerName`, `shopName`) to Firebase & Firestore |
| `/dashboard` | Protected | Live Firestore overview with KPI cards, sales line chart, category pie chart, demand bar chart, low-stock alerts, and recent activity |
| `/dashboard/inventory` | Protected | Add, edit, delete (with confirmation), search, category filter, low-stock highlight, and total stock valuation |
| `/dashboard/upload` | Protected | Drag-and-drop CSV upload, sample CSV download, validation error table, upload progress, summary cards, and imported sales table |
| `/dashboard/forecast` | Protected | Per-product 7-day & 30-day moving-average forecasts with Recharts chart and formula breakdown |
| `/dashboard/reorder` | Protected | Smart reorder points, recommended order quantities, estimated costs, and Critical/Low/Healthy alert filters |
| `/dashboard/seasonal` | Protected | 6 preset seasonal events, custom dated events, and baseline vs. estimated seasonal demand bar chart |
| `/dashboard/profit` | Protected | Category inventory valuation, sales trends, top sellers, slow-moving vs. unsold products, and excess stock alerts |
| `/dashboard/ask` | Protected | Interactive chat assistant with 6 suggested questions backed by real Firestore records |
| `/dashboard/settings` | Protected | Store profile view and Firestore-persisted Supplier Lead Time & Safety Stock configuration |

### Sample CSV Format (`Upload Sales Data`)

```csv
product_name,category,date,quantity_sold,current_stock,unit_price,minimum_stock
Whole Milk (1L),Dairy,2026-11-10,24,18,3.49,30
Basmati Rice (5kg),Pantry,2026-11-10,8,42,14.50,15
```

---

## 7. Deployment Instructions (Running Locally)

### Prerequisites
- Node.js (v18+ recommended) and npm
- A Firebase project with **Authentication (Email/Password)** and **Cloud Firestore** enabled

### Step 1: Clone & Install
```bash
git clone https://github.com/Bhavika-0308/stockwise-ai.git
cd stockwise-ai
npm install
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env` in the project root and add your Firebase Web App credentials:
```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### Step 3: Publish Firestore Security Rules
The repository includes [`firestore.rules`](firestore.rules), which strictly isolates all store data per authenticated user UID:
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
Deploy it via Firebase CLI (`firebase deploy --only firestore:rules`) or paste it into **Firebase Console → Firestore Database → Rules**.

### Step 4: Run Tests, Dev Server & Production Build
```bash
# Run automated unit tests for forecasting, reorder, CSV validation, and assistant logic
npm test

# Start local development server (http://localhost:5173/)
npm run dev

# Create production build in dist/
npm run build

# Preview production build locally
npm run preview
```

### Step 5: Cloud Deployment (Vercel / Firebase Hosting)
- **Vercel:** Connect the GitHub repository, add all 7 `VITE_FIREBASE_*` variables under **Project Settings → Environment Variables**, deploy (`vercel.json` handles SPA rewrites and HTTP security headers), and add your Vercel domain to **Firebase Console → Authentication → Settings → Authorized domains**.
- **Firebase Hosting:** Run `npx firebase-tools login`, `npm run build`, and `npx firebase-tools deploy --only hosting`.

---

## 8. Assumptions and Limitations

- **Moving-Average Assumption:** Forecasts use a trailing moving average (up to the last 7 recorded sales dates, requiring at least 3 dated records per product) and assume recent sales patterns reflect near-term demand rather than external market shocks.
- **Seasonal Uplifts Are Estimates:** Seasonal adjustment percentages are user-configured planning inputs applied to historical baselines, not guaranteed demand predictions.
- **No Unit Cost / Net Profit Tracking Yet:** The current product and CSV schemas track selling `unitPrice` without supplier purchase cost; therefore, sales metrics represent **gross sales value** rather than net profit.
- **Deterministic Assistant (No External Paid LLM):** Ask StockWise AI uses keyword/intent matching and product-name lookup directly on Firestore data rather than an external generative AI API.
- **Daily Aggregation Key for CSV Duplicates:** CSV duplicate detection keys on `(product_name, date)`, assuming sales are uploaded as daily totals per product.

---

## 9. Live Application Link

- **Live Website:** https://stockwise-ai-navy.vercel.app/
- **Source Code:** https://github.com/Bhavika-0308/stockwise-ai
