# InventoryAI Client

React (Vite) frontend wired to the InventoryAI backend (Segments 1 & 2).

## Setup

1. Make sure the backend server is running first (see the server's README — should be on `http://localhost:5001`).
2. Install dependencies:
   ```
   npm install
   ```
3. Copy `.env.example` to `.env`:
   ```
   cp .env.example .env
   ```
   By default it points to `http://localhost:5001/api` — change `VITE_API_URL` if your backend runs elsewhere.
4. Run it:
   ```
   npm run dev
   ```
5. Open `http://localhost:5173`.

## What's included

- **Login / Register** — register as either `manager` or `supplier`. Managers can also add suppliers directly from their dashboard (this creates the supplier's login too).
- **Manager Dashboard**
  - *Suppliers* tab — full CRUD (add, edit, delete)
  - *Product Catalogue* tab — full CRUD, products are assigned to a supplier via dropdown
  - *Product Requests* tab — approve or reject requests submitted by suppliers; approving auto-creates the product in the catalogue
- **Supplier Dashboard**
  - *My Products* tab — read-only view of products assigned to that supplier
  - *My Requests* tab — submit a request for a new catalogue product, and track its status (pending/approved/rejected)

## How auth works

On login/register, the backend's response (`{ _id, name, email, role, token }`) is saved to `localStorage`. Every API call automatically attaches `Authorization: Bearer <token>` via an axios interceptor (see `src/api.js`). `ProtectedRoute` redirects to `/login` if there's no logged-in user, and can optionally restrict a route to specific roles.

## Not yet built (later segments)
- Inventory module (spreadsheet view, stock levels)
- Purchase Orders + accept/reject workflow
- Goods receiving / stock auto-update
- Email notifications
- Real-time in-app notifications (Socket.io)

## Notes
- Theme: dark background, yellow accent, glassmorphic cards — matches your existing InventoryAI visual direction.
- Manager-created suppliers require a password to be set by the Manager (shown to them once) since there's no invite-email flow yet — that would come with the Segment 6 email module.
