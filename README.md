# ShopEase – Modern E-commerce Shopping Platform

> **Full Stack Development Internship – Task 1**  
> Built for **SAKRIX GROUP**

ShopEase is a complete, responsive, full-stack e-commerce web application inspired by modern shopping platforms such as Amazon and Flipkart. It features a clean Vanilla HTML/CSS/JavaScript storefront integrated with a RESTful Node.js + Express backend, MongoDB/Mongoose persistence, JWT authentication, bcrypt password hashing, order tracking, and a full Admin Control Center.

---

## Project Objectives

- Build an end-to-end full-stack shopping experience without relying on static mock pages.
- Implement secure user registration, login, and role-based authorization (`user` vs `admin`) using JWT and `bcryptjs`.
- Support dynamic product discovery (search, category filtering, price/rating/discount sorting, product details, and related items).
- Manage persistent shopping carts, checkout validation, simulated payments, atomic stock decrementing, unique order ID generation, and order status tracking.
- Provide an Admin Dashboard to manage inventory (CRUD), inspect registered users, update order fulfillment statuses, and view revenue & order analytics.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | HTML5, CSS3 (Custom Responsive Grid/Flexbox Design System), Vanilla JavaScript (ES6+ Fetch API) |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose ODM |
| **Security & Auth** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` password hashing, `dotenv`, `cors` |

---

## Key Features

### Customer Storefront
1. **Home Page (`index.html`)**: Sticky navigation bar with live search, hero promotional banner, trust highlights, shop-by-category cards, featured products, and trending products.
2. **Product Catalog (`products.html`)**: Responsive grid cards with discount badges, stock status indicators, star ratings, category filter pills, keyword search, and price/rating/discount sorting.
3. **Product Details (`product-details.html`)**: High-resolution product preview, stock count, quantity selector, Add to Cart, Buy Now, and category-based related products.
4. **Authentication (`register.html`, `login.html`)**: Client & server form validation, bcrypt password hashing, JWT token storage, quick demo credential autofill, and logout.
5. **Shopping Cart (`cart.html`)**: Add/remove items, adjust quantities bounded by available stock, free-shipping progress bar (free shipping over `$100`), subtotal, and total calculation.
6. **Checkout & Simulated Payment (`checkout.html`)**: Authenticated checkout with contact & shipping address validation, simulated Card / UPI / Cash on Delivery payment options, automatic stock update, and unique Order ID (`SHP-YYYYMMDD-XXXXXX`) confirmation.
7. **My Orders (`orders.html`)**: Full order history with itemized receipts, payment status, and a 5-stage visual delivery tracker (`Pending → Confirmed → Shipped → Out for Delivery → Delivered`).

### Admin Control Center (`admin.html`)
- Role-protected Admin Dashboard (`role: "admin"`).
- Real-time KPI cards: Total Sales Revenue, Total Orders, Active/Pending Orders, and Catalog/Customer counts.
- **Products Management**: Add new products, edit existing products, and delete products via modal form.
- **Orders Management**: View all customer orders and update order status in real time.
- **Registered Users**: View registered customer and admin accounts.

---

## Folder Structure

```text
ShopEase/
├── frontend/
│   ├── index.html
│   ├── products.html
│   ├── product-details.html
│   ├── cart.html
│   ├── login.html
│   ├── register.html
│   ├── checkout.html
│   ├── orders.html
│   ├── admin.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── common.js
│   │   ├── home.js
│   │   ├── products.js
│   │   ├── product-details.js
│   │   ├── cart.js
│   │   ├── auth.js
│   │   ├── checkout.js
│   │   ├── orders.js
│   │   └── admin.js
│   └── assets/
│       └── images/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   └── orderController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   └── orderRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── seed/
│   │   └── seedData.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── README.md
└── .gitignore
```

---

## Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally on port `27017` (or a MongoDB Atlas URI)

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Environment Variable Setup
Create `backend/.env` by copying `backend/.env.example`:
```bash
cp .env.example .env
```
Update values if needed:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/shopease
JWT_SECRET=replace_with_a_strong_secret_key
JWT_EXPIRES_IN=7d
ADMIN_NAME=Sakrix Admin
ADMIN_EMAIL=admin@shopease.com
ADMIN_PASSWORD=Admin@123
```

### 3. MongoDB Configuration & Sample Data Seeding
Ensure your local MongoDB service is running (e.g., `mongod` on `127.0.0.1:27017`).

The server automatically seeds **12 sample products**, an **Admin account**, and a **Demo Customer account** on first startup if the database is empty. You can also seed or reset sample data manually at any time:
```bash
cd backend
npm run seed
```

### 4. Run the Backend & Frontend
Because the Express server also serves the `frontend/` directory as static files, a single command starts the entire full-stack application:
```bash
cd backend
npm start
```
Then open your browser to:
- **Storefront**: `http://localhost:5000`
- **Admin Dashboard**: `http://localhost:5000/admin.html`

> **Alternative Frontend Run (VS Code Live Server)**: You can also open `frontend/index.html` with VS Code Live Server (e.g. `http://127.0.0.1:5500/frontend/index.html`). `frontend/js/api.js` automatically detects ports other than `5000` and routes API calls to `http://localhost:5000/api`.

### Default Demo Accounts
| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@shopease.com` | `Admin@123` |
| **Customer** | `customer@shopease.com` | `Customer@123` |

---

## RESTful API Documentation

Base URL: `http://localhost:5000/api`

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new customer account |
| `POST` | `/auth/login` | Public | Authenticate user and receive JWT token |
| `GET` | `/auth/me` | Private | Get currently logged-in user profile |
| `GET` | `/auth/users` | Admin | List all registered users |

### Products
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/products` | Public | List products (`?search=`, `?category=`, `?sort=`, `?featured=true`, `?trending=true`) |
| `GET` | `/products/:id` | Public | Get product details and up to 4 related products |
| `POST` | `/products` | Admin | Create a new product |
| `PUT` | `/products/:id` | Admin | Update an existing product |
| `DELETE` | `/products/:id` | Admin | Delete a product |

### Orders
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/orders` | Private | Place an order and decrement product stock |
| `GET` | `/orders/my-orders` | Private | Fetch authenticated user's order history |
| `GET` | `/orders` | Admin | List all orders with sales and order statistics |
| `PUT` | `/orders/:id/status` | Admin | Update order fulfillment status |

---

## Screenshots

> Add screenshots of your running local instance here before submitting your internship report:
> - **Home Page**: Hero banner, category cards, featured & trending product grids
> - **Product Catalog & Details**: Search, category filter pills, price sorting, product detail view
> - **Cart & Checkout**: Quantity controls, order summary, simulated payment & order confirmation
> - **My Orders & Admin Dashboard**: 5-stage order tracking timeline, admin inventory & order management
