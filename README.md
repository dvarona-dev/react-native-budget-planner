# Budget Planner

A React Native budget planning app built with Expo, SQLite, and Drizzle ORM.

## Features

- SQLite database with Drizzle ORM
- TypeScript support
- Clean, modern UI with React Native StyleSheet
- Ready for Android development

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- npm or yarn
- Android device with Expo Go app installed

### Installation

1. Install dependencies:

```bash
npm install
```

2. Generate database migrations (optional):

```bash
npm run db:generate
```

### Running on Android

1. **Install Expo Go on your Android device:**

   - Go to Google Play Store
   - Search for "Expo Go"
   - Install the app

2. **Start the development server:**

   ```bash
   npm start
   # or
   npm run android
   ```

3. **Connect your device:**
   - Make sure your Android device and computer are on the same WiFi network
   - Open Expo Go app on your device
   - Scan the QR code displayed in your terminal/browser
   - The app will load on your device

### Alternative: Android Emulator

If you have Android Studio set up with an emulator:

```bash
npm run android
```

## Project Structure

```
src/
  db/
    schema.ts      # Database schema definitions
    client.ts      # Database connection and Drizzle setup
App.tsx           # Main app component
drizzle.config.ts # Drizzle ORM configuration
```

## Database Schema

The app includes example tables:

- `users` - User information
- `categories` - Budget categories
- `transactions` - Financial transactions

## Development

- The app uses React Native StyleSheet for styling
- Database operations are handled through Drizzle ORM
- TypeScript provides type safety throughout the app

## Next Steps

This is a boilerplate setup. You can now:

- Add more screens and navigation
- Implement budget tracking features
- Add transaction management
- Create category management
- Add charts and analytics
