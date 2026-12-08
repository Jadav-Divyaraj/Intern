# ShopStack — E-commerce Demo

A small full-stack e-commerce site: products created in an admin panel appear on the
public storefront, and customers can add them to a persistent cart.

- **Frontend:** React 18 + Vite + React Router
- **Backend:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **Auth:** JWT for admin-only routes

## Features

**Storefront (`/`)**
- Responsive product grid (image, name, price, stock, Add to Cart)
- **Search** products by name/description and **filter by category**
- Products load from the API and **auto-refresh every 5 seconds**
- Header cart icon with a live item count
- Click any product to open a dedicated **product detail page** (`/product/:id`)

**Product detail (`/product/:id`)**
- Large image, name, price, stock status and full description
- Quantity picker (capped at available stock) and Add to Cart
- Live subtotal, breadcrumb navigation and back-to-store link
- Handles loading, not-found and out-of-stock states

**Cart (`/cart`)**
- Add to cart; adding the same product again increases quantity
- Increase / decrease quantity, remove items, clear cart
- Line totals and grand total
- Cart persisted in `localStorage` (survives refresh)

**Admin (`/admin`)**
- Login with credentials from `.env`, protected by JWT
- Add, edit and delete products
- New products show on the storefront immediately (within the 5s poll or on refresh)
- Admin routes are inaccessible without a valid token (UI redirect + API `401`)

## Project structure

```
.
├─ client/                 # React (Vite) app
│  └─ src/
│     ├─ components/       # Header, ProductCard, ProtectedRoute
│     ├─ context/          # CartContext (localStorage), AuthContext (JWT)
│     ├─ pages/            # Home, ProductDetail, Cart, AdminLogin, AdminDashboard
│     ├─ api.js            # fetch wrapper
│     └─ utils/format.js
└─ server/                 # Express API
   └─ src/
      ├─ config/db.js
      ├─ models/Product.js
      ├─ controllers/      # product, admin
      ├─ routes/           # productRoutes, adminRoutes
      ├─ middleware/       # auth (JWT), validate, errorHandler, asyncHandler
      ├─ seed.js           # optional sample data
      └─ index.js          # app entry
```

## Prerequisites

- Node.js 18+ and npm
- A running MongoDB instance (default `mongodb://127.0.0.1:27017`)

## Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run seed              # optional: insert 4 sample products
npm run dev               # or: npm start   → http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
npm run dev               # → http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:5000`, so no CORS setup is
needed in development. Open **http://localhost:5173**.

## Environment variables (`server/.env`)

| Variable         | Description                        | Example                                  |
| ---------------- | ---------------------------------- | ---------------------------------------- |
| `PORT`           | API port                           | `5000`                                    |
| `MONGO_URI`      | MongoDB connection string          | `mongodb://127.0.0.1:27017/ecommerce`     |
| `ADMIN_EMAIL`    | Admin login email                  | `admin@shop.com`                          |
| `ADMIN_PASSWORD` | Admin login password               | `admin123`                                |
| `JWT_SECRET`     | Secret used to sign JWTs           | `change-this-super-secret-key-in-production` |
| `JWT_EXPIRES_IN` | Token lifetime                     | `1d`                                      |

> `.env` is git-ignored. Commit `.env.example` only. **Change these values for any real use.**

## Admin credentials (demo)

```
Email:    admin@shop.com
Password: admin123
```

## API

| Method | Route                | Access | Purpose                  |
| ------ | -------------------- | ------ | ------------------------ |
| GET    | `/api/products`      | Public | List all products (supports `?search=&category=`) |
| GET    | `/api/products/categories` | Public | List distinct categories |
| GET    | `/api/products/:id`  | Public | Get a single product     |
| POST   | `/api/products`      | Admin  | Create a product         |
| PUT    | `/api/products/:id`  | Admin  | Update a product         |
| DELETE | `/api/products/:id`  | Admin  | Delete a product         |
| POST   | `/api/admin/login`   | Public | Log in, returns JWT      |
| GET    | `/api/admin/me`      | Admin  | Current admin (token check) |
| GET    | `/api/health`        | Public | Health check             |

Admin requests send `Authorization: Bearer <token>`. Requests without a valid token
receive `401 Unauthorized`.

**Product payload**

```json
{
  "name": "Wireless Headphones",
  "category": "Audio",
  "price": 89.99,
  "description": "Over-ear noise cancelling headphones.",
  "image": "https://example.com/headphones.jpg",
  "stock": 12
}
```

Input is validated on the server with `express-validator` (required name, non-negative
price/stock, valid image URL) and errors are returned as `400` with a field list.

## Scripts

**server**
- `npm run dev` — start with file watching
- `npm start` — start the API
- `npm run seed` — replace products with sample data

**client**
- `npm run dev` — start Vite dev server
- `npm run build` — production build
- `npm run preview` — preview the build

## How it fits together

1. Admin logs in → server validates credentials from `.env` and returns a JWT.
2. The client stores the token in `localStorage` and sends it on admin requests.
3. Admin creates a product → saved in MongoDB.
4. The storefront fetches `/api/products` on load and every 5 seconds, so new products
   appear automatically.
5. Add to Cart updates a reducer-backed cart context that writes to `localStorage`.

## Notes / non-goals

- No checkout or payment.
- Images are supplied by URL (no file upload).
- The demo admin password is stored as plain text in `.env` for simplicity.
