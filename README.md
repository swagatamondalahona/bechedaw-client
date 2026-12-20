# Bechedaw.com — Community Buy & Sell Marketplace (Client)

**Bechedaw.com** is a full-stack, role-based community marketplace where users can safely buy and sell pre-owned goods with verified sellers, moderated listings, secure Stripe checkout, downloadable PDF receipts, and an AI-powered shopping assistant.

## Live URL
- **Production Frontend:** `https://your-bechedaw-client-url.vercel.app` *(update after deploying)*
- **Production Backend API:** `https://your-bechedaw-server-url.vercel.app`

## Key Features
- **3-Role Access Control (Admin, Seller, User/Buyer)** powered by BetterAuth + JWT verification on Express.
- **Seller Verification Workflow:** Visitors can register as Seller (`pending`) or existing Buyers can apply via **Become a Seller** with NID/document upload; pending sellers see an approval status gate until approved by an Admin.
- **Moderated Listings:** All new listings save as `pending` until reviewed and published by an Admin.
- **Advanced Marketplace Search (Challenge 2):** Backend MongoDB search (title & description), category, min/max price, condition, location, sorting (price, newest, popular views), and multi-page pagination.
- **AI Shopping Assistant — Bechedaw Assistant (Challenge 1):** Conversational AI powered by Google Gemini API routed through the Express backend, recommending only real live listings from MongoDB.
- **Secure Stripe Checkout & PDF Receipts:** Server-verified Stripe payment sessions using authoritative DB prices, duplicate-payment prevention, and instant downloadable PDF receipts (`jsPDF`).
- **Role-Based Dashboards & Analytics (Challenge 4):** Responsive User, Seller, and Admin dashboards with Recharts visualizations backed by MongoDB Aggregation Pipelines.

## Test Credentials (Seeded via Server `npm run seed`)

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **Admin** | `admin@bechedaw.com` | `Admin123` | Full platform analytics & moderation |
| **Approved Seller** | `seller@bechedaw.com` | `Seller123` | Active seller dashboard & listings |
| **Pending Seller** | `pending.seller@bechedaw.com` | `Seller123` | Demonstrates pending approval status gate |
| **Buyer (User)** | `buyer@bechedaw.com` | `Buyer123` | Orders, wishlist, delivered review & Become a Seller |

## Environment Variables (`client/.env.local`)
Copy `.env.example` to `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=false
```

## NPM Packages Used
- `next`, `react`, `react-dom` — Next.js App Router framework
- `tailwindcss`, `class-variance-authority`, `clsx`, `tailwind-merge` — Styling & ShadCN UI tokens
- `@radix-ui/react-*` — Accessible ShadCN UI primitives (Dialog, AlertDialog, DropdownMenu, Avatar, Label, Slot)
- `lucide-react` — Crisp iconography
- `motion` — Smooth Framer Motion entrance & UI transitions
- `better-auth` — BetterAuth React client & `jwtClient` plugin
- `recharts` — Dashboard analytics charts
- `sonner` — Toast notifications
- `jspdf`, `jspdf-autotable` — Downloadable PDF Payment Receipts

## Running Locally
```bash
npm install
npm run dev
```
