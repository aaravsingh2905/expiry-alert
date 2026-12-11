# ExpiryAlert – Smart Product Expiry Tracking System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) SaaS web application designed for households, grocery stores, and small shop owners to manage inventory, scan barcodes, monitor expiry dates, receive automated expiry notifications, and track wastage analytics.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Chart.js (`react-chartjs-2`), ZXing Barcode Library (`@zxing/browser`), Lucide Icons, Axios
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`
- **Database:** MongoDB

## Project Structure

```text
expiry-alert/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── notificationController.js
│   │   └── productController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Notification.js
│   │   ├── Product.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── notificationRoutes.js
│   │   └── productRoutes.js
│   ├── utils/
│   │   ├── barcodeLookup.js
│   │   ├── expiryHelper.js
│   │   ├── notificationService.js
│   │   └── seedData.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   │   ├── AlertBanner.jsx
    │   │   ├── BarcodeScannerModal.jsx
    │   │   ├── LoadingSpinner.jsx
    │   │   ├── ProductFormModal.jsx
    │   │   ├── ProductImage.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   ├── StatCard.jsx
    │   │   └── StatusBadge.jsx
    │   ├── hooks/
    │   │   └── useAuth.jsx
    │   ├── layouts/
    │   │   └── DashboardLayout.jsx
    │   ├── pages/
    │   │   ├── AnalyticsPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── ForgotPasswordPage.jsx
    │   │   ├── InventoryPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── NotificationsPage.jsx
    │   │   └── RegisterPage.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   ├── authService.js
    │   │   ├── dashboardService.js
    │   │   ├── notificationService.js
    │   │   └── productService.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    └── vite.config.js
```

## Connecting MongoDB

1. **Local MongoDB:** Ensure MongoDB Community Server is running locally on port `27017`:
   ```bash
   brew services start mongodb-community
   ```
   Set `MONGO_URI=mongodb://127.0.0.1:27017/expiry_alert` in `backend/.env`.
2. **MongoDB Atlas (Cloud):** Create a cluster, obtain your SRV connection string, and update `MONGO_URI` in `backend/.env`.

## Installation & Running Locally

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run seed   # Optional: creates demo@expiryalert.io / Password123! with 12 sample products
npm run dev    # Runs Express API on http://localhost:5001
```

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev    # Runs React Vite app on http://localhost:5173
```

## Demo Credentials
- **Email:** `demo@expiryalert.io`
- **Password:** `Password123!`

## Deployment

The frontend is configured for Vercel in `frontend/vercel.json`, and the API service is described by the Render Blueprint in `render.yaml`.

### Vercel frontend

- Set the project root directory to `frontend`.
- Set `VITE_API_URL` to the deployed API URL, including `/api` (for example, `https://<render-service>.onrender.com/api`).
- Redeploy after changing environment variables.

### Render API

Use `backend` as the root directory, `npm ci` as the build command, and `npm start` as the start command. Configure these environment variables in Render:

- `MONGO_URI`: MongoDB Atlas connection string.
- `JWT_SECRET`: a strong secret; Render can generate one.
- `JWT_EXPIRE`: `7d`.
- `CLIENT_URL`: the production Vercel URL, for CORS.
- `NODE_ENV`: `production`.

Do not commit `.env` files or production secrets.
