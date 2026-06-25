# Gem Testing Laboratory — Certificate Verification System

> A full-stack web application for a real gem testing business to issue, manage, and verify gemstone authenticity certificates digitally.

🌐 **Live at:** [https://gems-testing-laboratory.vercel.app](https://gems-testing-laboratory.vercel.app)

---

## Problem It Solves

Gem Testing Laboratory (GTL), Bareilly, U.P., previously issued paper-based gemstone authenticity certificates — a process prone to forgery, slow to verify, and impossible to access remotely. This system replaces that entirely with a digital certificate platform where certificates can be issued, stored, and instantly verified via QR code scan from any mobile device.

---

## What I Built

### Core Features
- **Certificate Issuance** — Admin panel to create and publish gemstone certificates with stone details, weight, quality grade, and lab findings
- **QR Code Verification** — Each certificate generates a unique QR code; scanning it opens the live certificate URL for instant authenticity verification
- **Cloud Image Storage** — Jewellery and gemstone images stored securely via Cloudinary
- **Mobile-friendly Verification** — Certificate verification page optimized for customers scanning QR codes on-site at jewellers
- **Search Console Indexing** — Submitted to Google Search Console for organic discoverability

### Product Decisions Made
- Chose QR-based verification over token/PIN entry because operators in a jewellery shop need zero-friction verification
- Used environment variables to configure QR URL routing, enabling the same codebase to work across local dev, staging, and production
- Selected Vercel + Render split deployment to keep frontend CDN-optimized and backend independently scalable
- Used MongoDB Atlas over relational DB to allow flexible certificate schema as stone grading attributes vary by gem type

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB Atlas |
| Image Storage | Cloudinary |
| QR Code | qrcode.react |
| Deployment | Vercel (frontend) + Render (backend) |

---

## Architecture

```
Client (React/Vite)
      │
      ▼
REST API (Express/Node.js) ──► MongoDB Atlas
      │
      ├──► Cloudinary (image upload/retrieval)
      └──► QR Code Generator (certificate URL embedding)
```

---

## Key Engineering Challenges

- **CORS configuration** across Vercel and Render required environment-specific origin whitelisting
- **QR URL routing** had to be decoupled from hardcoded base URLs — solved via `.env` variables injected at build time
- **Cloudinary secure upload** implemented with signed upload presets to prevent unauthorized writes

---

## Setup & Running Locally

```bash
# Clone the repo
git clone https://github.com/Kaustubh190503/Gems-Testing-Laboratory.git

# Backend
cd backend
npm install
# Add .env with MONGO_URI, CLOUDINARY_*, PORT, FRONTEND_URL
npm start

# Frontend
cd frontend
npm install
# Add .env with VITE_API_URL, VITE_QR_BASE_URL
npm run dev
```

---

## Screenshots

> Live demo available at [https://gems-testing-laboratory.vercel.app](https://gems-testing-laboratory.vercel.app)

---

## What I Learned

- End-to-end ownership of a product used by a real business — from requirements gathering with the lab owner to deployment and SEO
- How product decisions (QR vs PIN, Vercel vs full-server) directly affect UX for non-technical end users
- Managing multi-environment deployment configuration cleanly using environment variables

---

*Built by [Kaustubh Arora](https://github.com/Kaustubh190503) · B.Tech CSE, SRMIST*
