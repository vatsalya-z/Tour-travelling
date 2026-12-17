# TourTripHolidays Monorepo Architecture

This repository is organized as a production-ready monorepo containing:
1. **`apps/web`** — Main Customer Website (Next.js App Router, deployed at `tourtripholidays.com`)
2. **`apps/admin`** — Admin Management Portal (Next.js App Router, deployed at `admin.tourtripholidays.com`)
3. **`app`** — Independent React Native Mobile Application (Expo + TypeScript + Supabase JWT Auth)
4. **`supabase`** — Shared PostgreSQL schemas, RLS policies, and SQL migrations

---

## 📁 Monorepo Folder Structure

```text
Tour-travelling/
├── apps/
│   ├── web/                     # 🌐 Main Customer Website (Vercel Root: apps/web)
│   │   ├── app/                 # Next.js App Router (Homepage, /about, /blog, /packages, /destinations, /tours)
│   │   ├── components/          # Web UI components (home, blog, seo, shared)
│   │   ├── features/            # Web Authentication & State
│   │   ├── lib/                 # Supabase client, search index, helpers & default datasets
│   │   ├── public/              # Static media, hero banners & destination photography
│   │   ├── types/               # TypeScript definitions
│   │   ├── package.json         # Web dependencies & scripts
│   │   └── next.config.ts       # Web config with automatic /admin redirect
│   │
│   └── admin/                   # ⚙️ Admin Management Portal (Vercel Root: apps/admin)
│       ├── app/                 # Admin App Router (Dashboard, /tours, /bookings, /leads, /blogs, /about, /users)
│       ├── components/          # Admin UI components (AdminSidebar, AdminHeader, TourForm, BlogForm)
│       ├── features/            # Admin AuthGuard & Session
│       ├── lib/                 # Supabase Admin client & storage handlers
│       ├── public/              # Admin static assets & logos
│       ├── types/               # TypeScript definitions
│       ├── package.json         # Admin dependencies & scripts
│       └── next.config.ts       # Admin config with subdomain rewrites
│
├── app/                         # 📱 React Native Mobile App (Expo + TypeScript)
│   ├── src/
│   │   ├── components/          # Reusable native UI controls & branded widgets
│   │   ├── screens/             # Login, Signup, Forgot Password & Protected Home screens
│   │   ├── navigation/          # AuthStack, AppStack & RootNavigator with deep linking
│   │   ├── services/            # Supabase client, SecureStore adapter & Auth/Profile services
│   │   ├── hooks/               # Custom mobile hooks (useAuth, form validation)
│   │   ├── context/             # Central AuthContext & JWT session restoration
│   │   ├── constants/           # TourTripHolidays brand palette, typography & spacing tokens
│   │   └── types/               # Auth, Profile & Navigation TypeScript definitions
│   ├── assets/                  # App icon, adaptive icon, splash screen & brand logo
│   ├── app.json                 # Expo config (scheme, Android package, plugins)
│   ├── eas.json                 # EAS Build configuration (development, preview APK, production)
│   ├── package.json             # Independent Expo & React Native dependencies
│   └── tsconfig.json            # Expo TypeScript configuration
│
├── packages/                    # 📦 Shared workspace utilities & packages
├── scripts/                     # 🛠️ Database seeding & maintenance scripts
├── supabase/                    # 🗄️ Database schemas & SQL migrations
│   ├── migrations/
│   ├── register_user.sql
│   └── schema.sql
├── database_migration_phase_1.txt # Phase 1 non-destructive SQL migration for mobile RLS & profile sync
├── .env.example                 # Web/Admin example environment variables
├── .gitignore                   # Monorepo ignore rules (Next.js + Expo + env secrets)
├── package.json                 # Root monorepo scripts & Next.js workspaces
├── tsconfig.json                # Root TypeScript configuration
└── README.md                    # Documentation, local dev & deployment guide
```

---

## 🚀 Local Development Commands

Run each application independently from the repository root (or inside its own directory):

| Command | Application | Action |
| :--- | :--- | :--- |
| `npm run dev:web` | Customer Website (`apps/web`) | Starts Next.js website at `http://localhost:3000` |
| `npm run dev:admin` | Admin Portal (`apps/admin`) | Starts Admin Portal at `http://localhost:3001` |
| `npm run dev:app` | Mobile App (`app/`) | Starts Expo development server (Expo Go / Dev Build) |
| `npm run android:app` | Mobile App (`app/`) | Opens mobile app on connected Android device / emulator |
| `npm run build:web` | Customer Website (`apps/web`) | Production build check for website |
| `npm run build:admin` | Admin Portal (`apps/admin`) | Production build check for admin portal |
| `npm run typecheck:app` | Mobile App (`app/`) | Runs TypeScript check on Expo mobile app |

---

## 📱 Mobile App (Expo + Android Preview APK)

### 1. Environment Variables (`app/.env`)
Copy `app/.env.example` to `app/.env` and provide ONLY public Supabase credentials (never put `SUPABASE_SERVICE_ROLE_KEY` in the mobile app):
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
EXPO_PUBLIC_APP_SCHEME=tourtripholidays
```

### 2. Testing on a Physical Android Device
1. Install **Expo Go** from Google Play Store on your Android phone.
2. Connect your computer and phone to the same Wi-Fi network (or use tunnel mode `npx expo start --tunnel`).
3. Run:
   ```bash
   cd app
   npx expo start
   ```
4. Scan the terminal QR code from Expo Go to launch the app immediately.

### 3. Building an Android Preview APK via EAS Build
`app/eas.json` includes a `preview` profile preconfigured with `"buildType": "apk"` for direct Android installation:
```bash
cd app
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

---

## ☁️ Vercel Deployment Guide (Preserved)

Both existing Next.js Vercel deployments remain unchanged:
- **Customer Website**: Vercel Root Directory -> **`apps/web`** (`tourtripholidays.com`)
- **Admin Portal**: Vercel Root Directory -> **`apps/admin`** (`admin.tourtripholidays.com`)
