# AgriConnect Frontend

Frontend for AgriConnect - Farm Fresh Directly From Farmers.

## Tech Stack

- React 19 + Vite
- Tailwind CSS
- React Router DOM
- Axios (to talk to the backend)
- React Hot Toast (popup messages)

## Getting Started

1. Go into the frontend folder:

   ```bash
   cd frontend
   ```

2. Install the packages:

   ```bash
   npm install
   ```

3. Create your environment file:

   ```bash
   cp .env.example .env
   ```

   `.env` holds the backend address (`VITE_API_URL`).

4. Start the app:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

   Make sure the backend is also running (see `../backend`).

## Folder Structure

```
frontend/
  src/
    api/         Axios setup to talk to the backend
    components/  Reusable UI pieces (buttons, cards, navbar)
    pages/       Full pages (Home, Login, Products, etc.)
    context/     Shared state (like the logged-in user)
    main.jsx     Starting point
    App.jsx      Main component with the routes
```
