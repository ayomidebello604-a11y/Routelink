# RouteLink

RouteLink is a responsive React, TypeScript, and Tailwind CSS application for discovering and booking intercity bus trips. The single-page app includes traveler, organizer, booking, and administration workflows.

## Getting started

Install dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

Build and type-check the application with:

```sh
npm run build
```

## Application structure

- `src/pages` contains the home, traveler, organizer, booking, and admin screens.
- `src/components` contains shared navigation, dashboard, modal, theme, and account UI.
- `src/context` exposes shared authentication and theme state through React hooks.
- `src/lib/storage.ts` provides typed access to the existing browser storage records.
- `src/types.ts` defines the shared user, trip, and booking models.

The application keeps the existing `routelinkUser`, `routelinkUsersRegistry`, `routelinkTrips`, and `routelinkBookings` local-storage keys. Legacy `.html` routes are supported as React route aliases, including `/traveller.html`, `/organizer.html`, `/booking.html`, and `/admin.html`.

## Prototype notes

The app stores data in the current browser and the admin demo login is `admin@routelink.com` with password `1234`. This client-side authentication and the simulated payment flow are for local demonstration only. A production deployment should use a secure server-side identity provider, database, and payment gateway.
