import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import { env } from '../config/env';

const s3Client = new S3Client({
  region: env.s3Region,
  credentials: env.s3AccessKeyId && env.s3SecretAccessKey
    ? {
        accessKeyId: env.s3AccessKeyId,
        secretAccessKey: env.s3SecretAccessKey,
      }
    : undefined,
});

export interface UploadResult {
  url: string;
  key: string;
}

/**
 * Upload a file buffer to S3
 */
export async function uploadToS3(
  file: Express.Multer.File,
  folder: string = 'uploads'
): Promise<UploadResult> {
  if (!env.s3Bucket) {
    throw new Error('S3 bucket not configured. Please set AWS_S3_BUCKET_NAME environment variable.');
  }

  // Generate unique filename
  const extension = file.originalname.split('.').pop() || 'jpg';
  const filename = `${folder}/${randomUUID()}.${extension}`;

  // Upload to S3
  const command = new PutObjectCommand({
    Bucket: env.s3Bucket,
    Key: filename,
    Body: file.buffer,
    ContentType: file.mimetype,
    ACL: 'public-read', // Make file publicly accessible
  });

  await s3Client.send(command);

  // Construct public URL using base URL if provided, otherwise construct from bucket name
  const url = env.s3PublicUrl
    ? `${env.s3PublicUrl}/${filename}`
    : `https://${env.s3Bucket}.s3.${env.s3Region}.amazonaws.com/${filename}`;

  return {
    url,
    key: filename,
  };
}

/**
 * Delete a file from S3
 */
export async function deleteFromS3(key: string): Promise<void> {
  if (!env.s3Bucket) {
    throw new Error('S3 bucket not configured');
  }

  const command = new DeleteObjectCommand({
    Bucket: env.s3Bucket,
    Key: key,
  });

  await s3Client.send(command);
}

/**
 * Extract S3 key from URL
 */
export function extractS3Key(url: string): string | null {
  // Extract key from various S3 URL formats
  const patterns = [
    /s3\.amazonaws\.com\/(.+)$/,
    /s3-[^.]+\.amazonaws\.com\/(.+)$/,
    /\.s3\.([^.]+)\.amazonaws\.com\/(.+)$/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[match.length - 1];
    }
  }

  // If custom domain, try to extract from path
  if (env.s3PublicUrl && url.startsWith(env.s3PublicUrl)) {
    return url.replace(env.s3PublicUrl + '/', '');
  }

  return null;
}
