# TripEasy — Local Setup (M1: free, no paid Google APIs)

## What works now
- Google login (Auth0), Create Trip form, AI itinerary generation (Gemini)
- Hotels + Places lists with real photos (Wikipedia, free) and AI data
- Save trips to Firebase, "All Trips" dashboard, dark mode, responsive UI

## What is NOT wired yet (next milestones)
- Interactive maps / route / distance (detail pages) — planned with free Leaflet
- Weather, budget breakdown, AI chatbot, PDF export, analytics

## Prerequisites
- Node.js 18+ (https://nodejs.org) and VS Code

## 1. Install
```
npm install
```

## 2. Create your .env file
Copy `.env.sample` to `.env` and fill in these (all free):
- VITE_GEMINI_API_KEY        -> https://aistudio.google.com/apikey
- VITE_DOMAIN_NAME           -> Auth0 app domain (e.g. dev-xxxx.us.auth0.com)
- VITE_AUTH0_CLIENT_ID       -> Auth0 app Client ID
- VITE_FIREBASE_*            -> Firebase project web app config
You can leave VITE_GOOGLE_MAP_API_KEY and VITE_BACKEND_URL blank for now.

## 3. Run
```
npm run dev
```
Open the printed URL (usually http://localhost:5173).

## 4. Build for production
```
npm run build
```
