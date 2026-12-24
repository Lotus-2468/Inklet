# Inklet
1. `npm install`
2. Firebase console: create a project, add a Web app, enable Google sign-in, create Firestore (production mode).
3. Copy `.env.example` to `.env.local` and fill in the web app config.
4. Google Cloud console (same project): enable Drive API and Calendar API; on the consent screen add yourself as a test user.
5. `npm install -g firebase-tools`, `firebase login`, `firebase use --add`, `firebase deploy --only firestore:rules`
6. `npm run dev` (guest mode works even before steps 2 to 5)
7. Publish: `npm run build`, then `firebase deploy`
