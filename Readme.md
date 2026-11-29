# Habesha Coffee

A full-stack e-commerce store for a fictional Ethiopian specialty coffee roaster. Customers browse single-origin coffees, fill a cart (even as a guest), pay with Stripe, and follow their orders. Admins manage products, stock, discounts and orders from a built-in dashboard.

It is a portfolio project, built to show a complete, production-style flow end to end: catalog, cart, discounts, payments, email, and an admin area. Payments run in Stripe **test mode**, so no real money moves.

<!--  screenshots to docs/screenshots/ .
![Home](docs/screenshots/home.png)
![Shop](docs/screenshots/shop.png)
![Cart](docs/screenshots/cart.png)
![Admin dashboard](docs/screenshots/admin.png)
-->

## Features

**Shopping**
- Product catalog with search, category filter, price range, sorting and pagination
- Product pages with size and grind selection, live price and stock status
- Guest cart that is kept in the database and merged into the account cart on login
- Discount codes (percent or fixed amount) with expiry and usage limits, checked on the server
- Stock checks in the cart, so out-of-stock items cannot be bought

**Checkout and orders**
- Stripe Checkout (hosted payment page), so card details never touch the server
- An order is marked paid **only** by the Stripe webhook, never by the browser redirect
- If an item sells out between checkout and payment, the order is cancelled and the payment is refunded automatically
- Order confirmation email (Nodemailer)
- "My Orders" with status (paid, shipped, delivered) and order details

**Admin dashboard** (admin accounts only)
- Sales overview: revenue, orders, average order, new customers, daily revenue chart, top products, orders by status, low-stock list
- Orders: search, filter by status, mark as shipped or delivered
- Products: create and edit, product photo upload, sizes, prices and stock per variant
- Discount codes: create, activate and deactivate

**Quality**
- Input validation with zod on both the server and the forms
- Money stored as integer cents, never floats
- JWT authentication with bcrypt password hashing, role-based access (customer, admin)
- Rate limiting on the API, with stricter limits on login, register, checkout and discount checks
- Accessible UI: labelled forms, keyboard-friendly controls, loading and error states, responsive down to phone width

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, react-hook-form, zod |
| Backend | Node.js, Express 5, TypeScript |
| Database | PostgreSQL (plain SQL with `pg`, no ORM) |
| Auth | JWT, bcrypt |
| Payments | Stripe Checkout and webhooks |
| Email | Nodemailer (works with Mailtrap in development) |
| Uploads | multer (local disk) |

## Project structure

```
Habesha-Coffee/
├── client/                 Next.js storefront and admin UI
│   └── src/
│       ├── app/            Routes (shop, cart, checkout, account, admin, content pages)
│       ├── components/     UI by area (product, cart, checkout, orders, admin, layout)
│       ├── features/       Auth and cart state (React context)
│       └── lib/            API client, types, formatting helpers
└── server/                 Express API
    └── src/
        ├── config/         Env validation (zod), database pool, Stripe, mailer
        ├── middleware/     Auth, role checks, validation, rate limiting, errors
        ├── modules/        auth, catalog, cart, discount, order, payment, admin
        │                   (each: route, controller, service, schema)
        └── db/             schema.sql and seed files
```

The backend is layered: routes handle HTTP, controllers read the validated request, services hold the business logic and SQL.

## Getting started

### Prerequisites
- Node.js 20 or newer
- PostgreSQL 14 or newer
- A free [Stripe](https://stripe.com) account (test mode) and the [Stripe CLI](https://stripe.com/docs/stripe-cli)
- Optional: a [Mailtrap](https://mailtrap.io) inbox to see confirmation emails

### 1. Database

```bash
createdb habesha_coffee
cd server
psql "postgres://USER:PASSWORD@localhost:5432/habesha_coffee" -f src/db/schema.sql
psql "postgres://USER:PASSWORD@localhost:5432/habesha_coffee" -f src/db/seed.sql
```

Optional seeds: `seed-discounts.sql` adds sample discount codes, and `seed-images.sql` attaches the product photos (copy the images into `server/uploads/products/` first).

### 2. Backend

```bash
cd server
npm install
# create server/.env with the values below
npm run dev              # http://localhost:5005
```

Server environment variables:

| Variable | Description |
| --- | --- |
| `PORT` | API port (default `5005`) |
| `CLIENT_URL` | Frontend address, used for CORS and the Stripe return links (default `http://localhost:3000`) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Random string of at least 32 characters |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `STRIPE_SECRET_KEY` | Stripe test secret key (`sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Printed by `stripe listen` (`whsec_...`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Email settings. If `SMTP_HOST` is empty, emails are skipped and the app still works |

### 3. Stripe webhook

In a separate terminal, forward Stripe events to the API:

```bash
stripe listen --events checkout.session.completed --forward-to localhost:5005/api/webhooks/stripe
```

Copy the `whsec_...` secret it prints into `STRIPE_WEBHOOK_SECRET` and restart the server.

### 4. Frontend

```bash
cd client
npm install
cp .env.example .env.local
npm run dev              # http://localhost:3000
```

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | API address including `/api` (default `http://localhost:5005/api`) |
| `NEXT_PUBLIC_SITE_URL` | Public site address, used for the sitemap (default `http://localhost:3000`) |

### 5. Create an admin

Register a normal account in the browser, then promote it:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

Log in again and an **Admin** button appears in the header.

## Try the full flow

1. Browse the shop and add a coffee to your cart as a guest.
2. Apply a discount code in the cart.
3. Click checkout, then register or log in. Your cart is kept.
4. Enter a shipping address and pay with the Stripe test card `4242 4242 4242 4242` (any future date, any CVC).
5. You land on the success page. Within a few seconds the webhook marks the order paid and the cart empties.
6. Open **My Orders** to see it. As an admin, open **Admin > Orders** and mark it shipped.

## API overview

All routes are under `/api`. Responses use the shape `{ success, data, pagination? }`, and errors use `{ success: false, message, errors? }`.

| Area | Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Catalog | `GET /categories`, `GET /products`, `GET /products/:slug` |
| Cart | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:variantId`, `DELETE /cart/items/:variantId`, `POST /cart/merge` |
| Discounts | `POST /discounts/validate` |
| Orders | `POST /orders/checkout`, `GET /orders`, `GET /orders/:id` |
| Payments | `POST /webhooks/stripe` |
| Admin | `/admin/stats/overview`, `/admin/orders`, `/admin/products` (and variants and image), `/admin/discounts` |

Guests identify their cart with an `X-Cart-Session` header (a UUID kept in the browser). Logged-in users send `Authorization: Bearer <token>`.

## Design decisions

- **The webhook is the source of truth.** The browser redirect after payment is never trusted. Only a verified Stripe webhook marks an order paid and empties the cart.
- **Prices come from the database.** The cart and checkout recompute every price and discount on the server, so the client cannot change what it pays.
- **Cents, not floats.** All money is stored and calculated as integers, and formatted only for display.
- **Plain SQL.** Queries are written by hand, which keeps the data layer explicit and easy to review.
- **Guest-friendly.** Visitors can fill a cart without an account, and the cart follows them into login.

## Limitations and next steps

This is a demo, and these are the things I would do before a real launch:

- Store product images in cloud storage (S3 or similar) instead of local disk
- Keep the login token in an httpOnly cookie instead of localStorage
- Expire unpaid (pending) orders after a time limit
- Handle delayed payment methods, and add admin cancel and refund
- Use a shared store such as Redis for rate limiting when running more than one server instance
- Set `trust proxy` when deploying behind a reverse proxy
- Add automated tests (API integration tests and end-to-end checkout)

## Author

 **Mesud**, full-stack developer.
[GitHub](https://github.com/m3sudx) · [LinkedIn](https://linkedin.com/in/m3sudx)