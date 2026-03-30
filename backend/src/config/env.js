import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  appUrl: process.env.APP_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  firebaseServiceAccountBase64: process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 || '',
  firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  smtpFrom: process.env.SMTP_FROM || 'no-reply@example.com',
  enableRealSms: String(process.env.ENABLE_REAL_SMS || 'false') === 'true',
  enableRealEmail: String(process.env.ENABLE_REAL_EMAIL || 'false') === 'true',
  defaultClinicPaymentAmount: Number(process.env.DEFAULT_CLINIC_PAYMENT_AMOUNT || 200000),
  lockMinutes: Number(process.env.LOCK_MINUTES || 10)
};
