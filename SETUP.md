# SkillForge AI — Setup & Installation Guide

Follow these steps to set up and run **SkillForge AI** locally from scratch.

---

## 1. Prerequisites

- **Node.js**: v18+ (recommended v20+)
- **MySQL**: v8.0+ running locally (or a remote MySQL connection URL)
- **API Accounts / Keys**:
  1. **Firebase Project** (Auth with **Google** & **Email/Password** enabled + Service Account credentials)
  2. **Google Gemini API Key** ([Google AI Studio](https://aistudio.google.com/))
  3. **Deepgram API Key** ([Deepgram Console](https://console.deepgram.com/) — for Nova-2 Speech-to-Text)
  4. **YouTube Data API v3 Key** ([Google Cloud Console](https://console.cloud.google.com/) — for tutorial video retrieval)

---

## 2. Database Setup (MySQL)

Create an empty MySQL database (for example, `interview`):

```sql
CREATE DATABASE interview;
```

---

## 3. Firebase Console Configuration

1. Open [Firebase Console](https://console.firebase.google.com/) and create/select your project.
2. Go to **Authentication → Sign-in method** and enable:
   - **Google**
   - **Email/Password**
3. Under **Authentication → Settings → Authorized domains**, ensure `localhost` is listed.
4. Go to **Project Settings → General → Your Apps (Web App)** and copy your Web SDK config (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
5. Go to **Project Settings → Service accounts → Generate new private key** to get `project_id`, `client_email`, and `private_key` for the backend.

---

## 4. Backend Setup (`server/`)

1. Install dependencies:
   ```bash
   cd server
   npm install
   ```

2. Create `server/.env` (you can start from `server/.env.example`) and populate:
   ```env
   PORT=5000
   NODE_ENV=development

   # MySQL Connection String (used by Drizzle ORM & mysql2 pool)
   DATABASE_URL="mysql://root:YOUR_PASSWORD@127.0.0.1:3306/interview"

   # Firebase Admin SDK
   FIREBASE_PROJECT_ID=your-firebase-project-id
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY_HERE\n-----END PRIVATE KEY-----\n"

   # External AI & Media APIs
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   DEEPGRAM_API_KEY=your_deepgram_api_key
   YOUTUBE_API_KEY=your_youtube_api_key
   ```
   > **Note:** If your MySQL password contains special characters like `@`, URL-encode them in `DATABASE_URL` (e.g. `@` → `%40`).

3. Push the Drizzle schema to MySQL to create all tables (`users`, `interviews`, `interview_records`, `weaknesses`, `cached_videos`, `quiz_submissions`, `elearning_progress`):
   ```bash
   npx drizzle-kit push
   ```

4. Start the backend development server (runs on `http://localhost:5000`):
   ```bash
   npm run dev
   ```

---

## 5. Frontend Setup (`client/`)

Open a **second terminal**:

1. Install dependencies:
   ```bash
   cd client
   npm install
   ```

2. Create `client/.env` (from `client/.env.example`) and fill in your Firebase Web App keys:
   ```env
   VITE_FIREBASE_API_KEY=your_firebase_web_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id

   # Proxied by Vite to http://localhost:5000
   VITE_API_BASE_URL=/api
   ```

3. Start the frontend development server (runs on `http://localhost:3000`):
   ```bash
   npm run dev
   ```

4. Open **http://localhost:3000** in your browser.

---

## 6. Production Build Verification

To verify TypeScript compilation and production bundles for both apps:

```bash
# Backend
cd server
npm run build

# Frontend
cd ../client
npm run build
```

---

## 7. Quick Troubleshooting

- **Email/Password login fails with `operation-not-allowed`**: Enable **Email/Password** in Firebase Console → Authentication → Sign-in method.
- **Gemini `404 Not Found` model error**: Ensure `GEMINI_MODEL=gemini-2.5-flash` (the backend defaults to `gemini-2.5-flash` with `gemini-flash-latest` fallback).
- **Database connection errors**: Verify MySQL is running on port `3306`, the `interview` database exists, and `DATABASE_URL` in `server/.env` is URL-encoded properly.
- **Audio recording not working**: Allow microphone permissions in your browser on `http://localhost:3000`, or switch to **Type Answer** / **Code Editor** mode inside the Interview Room.
