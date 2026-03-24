import { Router, Request, Response } from 'express';
import { upload } from '../middleware/upload';
import { uploadToS3, extractS3Key, deleteFromS3 } from '../services/s3Service';
import { sendSuccess, sendError } from '../utils/responses';
import { authMiddleware } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

/**
 * POST /api/admin/upload/image
 * Upload a single image to S3
 * Body: multipart/form-data with 'image' field
 */
router.post('/image', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      sendError(res, 'VALIDATION_ERROR', 'No image file provided', 400);
      return;
    }

    const folder = (req.query.folder as string) || 'images';
    const result = await uploadToS3(req.file, folder);

    sendSuccess(res, {
      url: result.url,
      key: result.key,
    });
  } catch (error) {
    console.error('Upload error:', error);
    sendError(
      res,
      'UPLOAD_ERROR',
      error instanceof Error ? error.message : 'Failed to upload image',
      500
    );
  }
});

/**
 * POST /api/admin/upload/profile-photo
 * Upload profile photo to S3
 */
router.post('/profile-photo', upload.single('photo'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      sendError(res, 'VALIDATION_ERROR', 'No photo file provided', 400);
      return;
    }

    const result = await uploadToS3(req.file, 'profile-photos');

    sendSuccess(res, {
      url: result.url,
      key: result.key,
    });
  } catch (error) {
    console.error('Upload error:', error);
    sendError(
      res,
      'UPLOAD_ERROR',
      error instanceof Error ? error.message : 'Failed to upload photo',
      500
    );
  }
});

/**
 * DELETE /api/admin/upload/:key
 * Delete an image from S3 by key
 */
router.delete('/:key', async (req: Request, res: Response) => {
  try {
    const key = decodeURIComponent(req.params.key);
    await deleteFromS3(key);
    sendSuccess(res, { deleted: true });
  } catch (error) {
    console.error('Delete error:', error);
    sendError(
      res,
      'DELETE_ERROR',
      error instanceof Error ? error.message : 'Failed to delete image',
      500
    );
  }
});

/**
 * DELETE /api/admin/upload/by-url
 * Delete an image from S3 by URL
 * Body: { url: string }
 */
router.delete('/by-url', async (req: Request, res: Response) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      sendError(res, 'VALIDATION_ERROR', 'URL is required', 400);
      return;
    }

    const key = extractS3Key(url);
    if (!key) {
      sendError(res, 'VALIDATION_ERROR', 'Invalid S3 URL', 400);
      return;
    }

    await deleteFromS3(key);
    sendSuccess(res, { deleted: true });
  } catch (error) {
    console.error('Delete error:', error);
    sendError(
      res,
      'DELETE_ERROR',
      error instanceof Error ? error.message : 'Failed to delete image',
      500
    );
  }
});

export default router;
