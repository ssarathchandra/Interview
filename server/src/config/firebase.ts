import admin from 'firebase-admin';
import 'dotenv/config';

let firebaseApp: admin.app.App;

if (admin.apps.length > 0) {
  firebaseApp = admin.apps[0]!;
} else {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (privateKey) {
    // Strip external quotes if present and replace double escaped \\n
    privateKey = privateKey.replace(/^"(.*)"$/, '$1').replace(/\\n/g, '\n');
  }

  if (projectId && clientEmail && privateKey) {
    try {
      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
      console.log('⚡ Firebase Admin initialized with .env service account credentials.');
    } catch (err) {
      console.error('⚠️ Failed to initialize Firebase Admin with cert credentials:', err);
      firebaseApp = admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
    }
  } else {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
    console.log('⚡ Firebase Admin initialized with application default credentials.');
  }
}

export const auth: admin.auth.Auth = admin.auth();