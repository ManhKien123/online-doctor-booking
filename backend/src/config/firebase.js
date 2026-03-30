import admin from 'firebase-admin';
import { env } from './env.js';

function getServiceAccount() {
  if (!env.firebaseServiceAccountBase64) {
    console.warn('FIREBASE_SERVICE_ACCOUNT_BASE64 is empty. Firestore calls will fail until configured.');
    return null;
  }
  return JSON.parse(Buffer.from(env.firebaseServiceAccountBase64, 'base64').toString('utf-8'));
}

if (!admin.apps.length) {
  const serviceAccount = getServiceAccount();
  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: env.firebaseStorageBucket || undefined
    });
  }
}

export const db = admin.apps.length ? admin.firestore() : null;
export const FieldValue = admin.apps.length ? admin.firestore.FieldValue : null;
export default admin;
