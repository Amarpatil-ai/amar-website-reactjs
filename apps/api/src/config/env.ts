import dotenv from 'dotenv';
import path from 'path';

// Load .env from monorepo root (apps/api/src/config -> ../../../.env)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') }); // fallback: cwd

function requireEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env: ${key}`);
  return val;
}

function optionalEnv(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const env = {
  nodeEnv: optionalEnv('NODE_ENV', 'development'),
  port: parseInt(optionalEnv('PORT', '3001'), 10),
  databaseUrl: requireEnv('DATABASE_URL'),
  jwtAccessSecret: requireEnv('JWT_ACCESS_SECRET'),
  jwtRefreshSecret: requireEnv('JWT_REFRESH_SECRET'),
  jwtAccessExpiry: optionalEnv('JWT_ACCESS_EXPIRY', '15m'),
  jwtRefreshExpiry: optionalEnv('JWT_REFRESH_EXPIRY', '7d'),
  corsOrigin: optionalEnv('CORS_ORIGIN', 'http://localhost:5173'),
  googleClientId: optionalEnv('GOOGLE_CLIENT_ID', ''),
  googleClientSecret: optionalEnv('GOOGLE_CLIENT_SECRET', ''),
  googleRedirectUri: optionalEnv('GOOGLE_REDIRECT_URI', 'http://localhost:3001/api/admin/fitness/google/callback'),
  // S3 Configuration
  s3Bucket: optionalEnv('AWS_S3_BUCKET_NAME', ''),
  s3Region: optionalEnv('AWS_S3_BUCKET_REGION', 'us-east-2'),
  s3AccessKeyId: optionalEnv('AWS_ACCESS_KEY_ID', ''),
  s3SecretAccessKey: optionalEnv('AWS_SECRET_ACCESS_KEY', ''),
  s3PublicUrl: optionalEnv('S3_BUCKET_BASE_URL', ''), // Base URL for S3 bucket
};
