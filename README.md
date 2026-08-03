# InfluxAI Marketing & Analytics Platform

Enterprise AI-driven influencer marketing and campaign analytics platform built with modern full-stack architecture based on the **Lumina Tech Glassmorphism** design system.

---

## Technical Stack

### Frontend
- **Framework:** React 18 + Vite
- **Styling & System:** Tailwind CSS with custom `Lumina Tech` design system tokens (`surface`, `primary`, `secondary`, `tertiary`, `glassmorphism`, `JetBrains Mono`)
- **Routing:** React Router v6
- **State Management & Forms:** React Context (Auth, Theme, Toast) + React Hook Form + Zod validation
- **API Client:** Centralized Axios instance with request/response interceptors & mock fallback
- **Data Visualization:** Recharts (Line charts, Donut distribution charts, Radar comparison matrix)
- **Icons & Motion:** Lucide Icons + Framer Motion micro-interactions

### Backend
- **Runtime:** Node.js + Express.js
- **Database:** MongoDB + Mongoose ODM
- **Security & Auth:** JWT Access & Refresh Tokens, bcrypt password hashing, Helmet headers, CORS, Express Rate Limiter
- **Architecture:** Controller-Service-Repository pattern with thin controllers and centralized error handling middleware.

---

## Directory Structure

```
/
├── frontend/                  # React 18 + Vite + Tailwind CSS Application
│   ├── src/
│   │   ├── components/        # Atomic UI, Layout, Table, Chart components
│   │   ├── constants/         # Theme tokens & mock data
│   │   ├── contexts/          # Theme, Auth, Toast contexts
│   │   ├── hooks/             # Custom hooks
│   │   ├── layouts/           # Main, Auth, Public layout wrappers
│   │   ├── pages/             # 12 production application screens
│   │   ├── services/          # Centralized API service layer
│   │   └── styles/            # Tailwind CSS & Glassmorphic utility styles
│   ├── .env.example
│   └── package.json
│
└── backend/                   # Node.js + Express + MongoDB REST API
    ├── server.js              # Server entrypoint
    ├── src/
    │   ├── config/            # DB & Environment setup
    │   ├── controllers/       # Thin API controllers
    │   ├── middleware/        # JWT Auth, Roles, Rate Limiting, Error handling
    │   ├── models/            # Mongoose User, Influencer, Campaign, Analytics schemas
    │   ├── routes/            # REST API endpoints (/api/v1)
    │   ├── seeders/           # Database seeding script
    │   ├── services/          # Core business logic layer
    │   └── utils/             # JWT, Password, Response helpers
    ├── .env.example
    └── package.json
```

---

## Getting Started

### 1. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend will start at `http://localhost:3000`.

### 2. Backend Setup
```bash
cd backend
npm install
npm run seed   # Populates default MongoDB collections
npm run dev    # Starts Express server at http://localhost:5000
```

---

## Application Features & Screens

1. **Public Landing Page (`/`):** Hero showcase, live metric counter bar, top neural matched influencers, features grid, pricing tiers.
2. **Authentication (`/login`, `/register`):** Glassmorphic auth card, toggleable Sign In / Register / Forgot Password forms, Google OAuth button.
3. **Main Dashboard (`/dashboard`):** Overview KPI metric cards, monthly reach area chart, platform distribution donut chart, top AI recommendations teaser, recent campaigns table.
4. **Influencer Recommendations (`/recommendations`):** Search bar, multi-filter controls (Platform, Niche, Min AI Match Score slider), creator grid with match score pills, compare selection bar.
5. **Influencer Profile Details (`/influencers/:id`):** Creator banner, audience demographic breakdowns, rate cards, top performing posts grid.
6. **Compare Influencers (`/compare`):** Multi-dimensional competitor radar chart matrix, side-by-side metric table (Match Score, Followers, Engagement, Authenticity, Rates).
7. **Campaign Wizard (`/campaigns/new`):** 4-step campaign creator wizard (Objectives, Audience, AI Thresholds, Review & Forecast).
8. **AI Processing Loading Screen (`/ai-processing`):** Glowing AI particle ring, step-by-step progress animation, automated creator matching simulation.
9. **Campaign Report Summary (`/reports/:id`):** Post-campaign ROI stats, impression velocity chart, spend efficiency analysis (CPM, CPE, Fraud index), PDF export trigger.
10. **Platform Analytics (`/analytics`):** Macro platform performance charts, spend distribution, neural fraud detection matrix.
11. **User & Brand Profile (`/profile`):** Tabbed interface for Brand Settings, Team Members access control, API Key generation, Notification preferences.
12. **Admin Console (`/admin`):** System health indicators (CPU, API latency, DB pool), User directory management, Real-time audit logs.
