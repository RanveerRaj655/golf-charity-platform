# Golf for Good ⛳️

**Golf for Good** is a premium platform that connects the passion for golf with charitable impact. Our platform allows golfers to support their favorite causes while participating in exciting monthly prize draws based on their actual game performance.

🚀 **Deployed at**: [golf-charity-platform-lyart.vercel.app](https://golf-charity-platform-lyart.vercel.app/)

## 🌟 Core Features

-   **Charitable Impact**: A portion of every subscription goes directly to a charity of the user's choice.
-   **Stableford Prize Draws**: Users log their actual Stableford scores, which are used as entry numbers for monthly draws.
-   **Automated Draw Engine**: Monthly draws with multiple winning tiers (5-match jackpot, 4-match, and 3-match prizes) using random or weighted algorithms.
-   **Transparent Prize Pools**: Automated calculation and distribution of prize funds based on subscription volume and rollovers.
-   **Integrated Payments**: Secure subscription management (Monthly/Yearly) powered by **Stripe**.
-   **Unified Dashboards**:
    -   **Member Portal**: Track scores, manage charity selections, and view winnings.
    -   **Admin Panel**: Manage charities, run monthly draws, and verify winners.

## 🛠️ Technology Stack

-   **Frontend**: Next.js 15+ (App Router), React 19, Tailwind CSS.
-   **Backend**: Supabase (Auth, Database, Storage), Next.js API Routes.
-   **Payments**: Stripe Subscriptions & Webhooks.
-   **Type Safety**: TypeScript with full database schema inference.
-   **Animations**: Framer Motion for a premium user experience.

## 📁 Project Structure

```text
src/
├── app/                  # Next.js App Router
│   ├── (admin)/          # Admin-only management pages
│   ├── (auth)/           # Authentication (Login/Register)
│   ├── (dashboard)/      # Member-facing portal
│   ├── api/              # Backend API routes (Stripe, Draws, Charities)
│   └── page.tsx          # Premium Landing Page
├── components/           # Reusable UI components
│   ├── dashboard/        # Specific features (ScoreManager, CharitySelector)
│   ├── layout/           # Navigation and common wrappers
│   └── ui/               # Base UI components (Radix UI, Shadcn)
├── lib/                  # Core business logic
│   ├── draw-engine/      # Draw generation and number matching
│   ├── prize-pool/       # Prize calculation and splitting logic
│   ├── stripe/           # Stripe client and webhook logic
│   └── supabase/         # Typed Supabase client (Server/Client/Service)
└── types/                # TypeScript definitions & DB Schema
```

## 🚀 Getting Started

1.  **Clone the repository**
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Set up environment variables**:
    Create a `.env.local` file with:
    - `NEXT_PUBLIC_SUPABASE_URL`
    - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
    - `SUPABASE_SERVICE_ROLE_KEY`
    - `STRIPE_SECRET_KEY`
    - `STRIPE_WEBHOOK_SECRET`
    - `STRIPE_MONTHLY_PRICE_ID`
    - `STRIPE_YEARLY_PRICE_ID`
4.  **Run the development server**:
    ```bash
    npm run dev
    ```

## 📝 License

Built with purpose for the Golf for Good community.
