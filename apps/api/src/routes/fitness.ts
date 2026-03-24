import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';
import { sendSuccess, sendError } from '../utils/responses';
import { env } from '../config/env';

const router = Router();
const prisma = new PrismaClient();

/** Google OAuth token response shape */
interface GoogleTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
}

/** Google Fit dataset point (e.g. weight) */
interface GoogleFitDataPoint {
  value?: Array<{ fpVal?: number; intVal?: number }>;
}

/** Google Fit dataset response (e.g. weight data) */
interface GoogleFitDatasetResponse {
  point?: GoogleFitDataPoint[];
}

// Google OAuth2 URLs
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_FIT_API_BASE = 'https://www.googleapis.com/fitness/v1';

// Common Google Fit activity type codes to display names (subset of https://developers.google.com/fit/rest/v1/reference/activity-types)
const ACTIVITY_TYPE_NAMES: Record<number, string> = {
  0: 'Unknown',
  1: 'In vehicle',
  2: 'Biking',
  3: 'Still',
  4: 'Unknown',
  5: 'Tilting',
  6: 'On foot',
  7: 'Walking',
  8: 'Running',
  9: 'Aerobics',
  10: 'Badminton',
  11: 'Baseball',
  12: 'Basketball',
  13: 'Biathlon',
  14: 'Biking (hand)',
  15: 'Biking (stationary)',
  16: 'Boxing',
  17: 'Calisthenics',
  18: 'Circuit training',
  19: 'Cricket',
  20: 'Cross fit',
  21: 'Curling',
  22: 'Dancing',
  23: 'Elliptical',
  24: 'Fencing',
  25: 'Football (American)',
  26: 'Football (Australian)',
  27: 'Football (soccer)',
  28: 'Frisbee',
  29: 'Gardening',
  30: 'Golf',
  31: 'Gymnastics',
  32: 'Handball',
  33: 'Hiking',
  34: 'Hockey',
  35: 'Horseback riding',
  36: 'Ice skating',
  37: 'Kayaking',
  38: 'Kettlebell',
  39: 'Kickboxing',
  40: 'Kitesurfing',
  41: 'Martial arts',
  42: 'Meditation',
  43: 'Mixed martial arts',
  44: 'P90X',
  45: 'Paragliding',
  46: 'Pilates',
  47: 'Polo',
  48: 'Racquetball',
  49: 'Rock climbing',
  50: 'Rowing',
  51: 'Rugby',
  52: 'Running (treadmill)',
  53: 'Sailing',
  54: 'Scuba diving',
  55: 'Skateboarding',
  56: 'Skiing',
  57: 'Snowboarding',
  58: 'Snowshoeing',
  59: 'Squash',
  60: 'Stair climbing',
  61: 'Stand-up paddleboarding',
  62: 'Strength training',
  63: 'Surfing',
  64: 'Swimming',
  65: 'Table tennis',
  66: 'Tennis',
  67: 'Treadmill (walking)',
  68: 'Volleyball',
  69: 'Wakeboarding',
  70: 'Walking (fitness)',
  71: 'Water polo',
  72: 'Weightlifting',
  73: 'Wheelchair',
  74: 'Yoga',
  75: 'Zumba',
};

function getActivityTypeName(activityType: number | undefined | null): string {
  if (activityType == null || activityType === undefined) return 'Workout';
  return ACTIVITY_TYPE_NAMES[activityType] ?? `Activity ${activityType}`;
}

// Scopes needed for Google Fit
const SCOPES = [
  'https://www.googleapis.com/auth/fitness.activity.read',
  'https://www.googleapis.com/auth/fitness.body.read',
  'https://www.googleapis.com/auth/fitness.location.read',
].join(' ');

// Initiate Google OAuth flow
router.get('/google/connect', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const redirectUri = env.googleRedirectUri;
    const clientId = env.googleClientId;

    if (!clientId || !env.googleClientSecret) {
      return sendError(res, 'OAUTH_NOT_CONFIGURED', 'Google OAuth not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET', 500);
    }

    const state = Buffer.from(JSON.stringify({ userId })).toString('base64');
    
    const authUrl = `${GOOGLE_AUTH_URL}?` +
      `client_id=${encodeURIComponent(clientId)}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent(SCOPES)}&` +
      `access_type=offline&` +
      `prompt=consent&` +
      `state=${encodeURIComponent(state)}`;

    return sendSuccess(res, { authUrl });
  } catch (error) {
      return sendError(res, 'OAUTH_INIT_FAILED', 'Failed to initiate Google OAuth', 500);
  }
});

// OAuth callback handler
router.get('/google/callback', async (req: Request, res: Response) => {
  try {
    const { code, state, error: oauthError } = req.query;

    // Check for OAuth errors from Google
    if (oauthError) {
      return res.redirect(`${env.corsOrigin}/admin/fitness?error=oauth_error&details=${encodeURIComponent(oauthError as string)}`);
    }

    if (!code || !state) {
      return res.redirect(`${env.corsOrigin}/admin/fitness?error=missing_params`);
    }

    let decodedState;
    try {
      decodedState = JSON.parse(Buffer.from(state as string, 'base64').toString());
    } catch (e) {
      return res.redirect(`${env.corsOrigin}/admin/fitness?error=invalid_state`);
    }

    const userId = decodedState.userId;
    if (!userId) {
      return res.redirect(`${env.corsOrigin}/admin/fitness?error=invalid_state`);
    }

    // Exchange code for tokens
    const tokenResponse = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: code as string,
        client_id: env.googleClientId,
        client_secret: env.googleClientSecret,
        redirect_uri: env.googleRedirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      await tokenResponse.text();
      return res.redirect(`${env.corsOrigin}/admin/fitness?error=token_exchange_failed`);
    }

    const tokens = (await tokenResponse.json()) as GoogleTokenResponse;

    if (!tokens.access_token) {
      return res.redirect(`${env.corsOrigin}/admin/fitness?error=no_access_token`);
    }

    const expiresAt = new Date(Date.now() + ((tokens.expires_in ?? 0) * 1000));

    // Store tokens in database
    try {
      await prisma.googleFitToken.upsert({
        where: { userId },
        create: {
          userId,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          expiresAt,
        },
        update: {
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token || undefined,
          expiresAt,
        },
      });
    } catch (dbError: any) {
      // Check if it's a table doesn't exist error
      if (dbError.message?.includes('does not exist') || dbError.code === '42P01') {
        return res.redirect(`${env.corsOrigin}/admin/fitness?error=db_migration_needed`);
      }
      throw dbError;
    }

    return res.redirect(`${env.corsOrigin}/admin/fitness?connected=true`);
  } catch (error: any) {
    return res.redirect(`${env.corsOrigin}/admin/fitness?error=callback_failed&details=${encodeURIComponent(error.message || 'Unknown error')}`);
  }
});

// Get access token (with refresh if needed)
// Returns null if not connected, throws with code 'TOKEN_REVOKED' if tokens are stale/revoked
async function getAccessToken(userId: string): Promise<string | null> {
  const tokenRecord = await prisma.googleFitToken.findUnique({
    where: { userId },
  });

  if (!tokenRecord) {
    return null;
  }

  // Token still valid — return it directly
  if (tokenRecord.expiresAt > new Date()) {
    return tokenRecord.accessToken;
  }

  // Token expired — need to refresh
  if (!tokenRecord.refreshToken) {
    // No refresh token stored — delete the stale record so status shows disconnected
    await prisma.googleFitToken.deleteMany({ where: { userId } });
    return null;
  }

  try {
    const refreshResponse = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: env.googleClientId,
        client_secret: env.googleClientSecret,
        refresh_token: tokenRecord.refreshToken,
        grant_type: 'refresh_token',
      }),
    });

    if (!refreshResponse.ok) {
      // Refresh rejected by Google (revoked, expired, or bad credentials)
      // Delete the stale record so the UI correctly shows "Not Connected"
      await prisma.googleFitToken.deleteMany({ where: { userId } });
      const err = new Error('Google Fit token has been revoked. Please reconnect.');
      (err as any).code = 'TOKEN_REVOKED';
      throw err;
    }

    const tokens = (await refreshResponse.json()) as GoogleTokenResponse;
    if (!tokens.access_token) {
      await prisma.googleFitToken.deleteMany({ where: { userId } });
      return null;
    }

    const expiresAt = new Date(Date.now() + ((tokens.expires_in ?? 3600) * 1000));

    await prisma.googleFitToken.update({
      where: { userId },
      data: {
        accessToken: tokens.access_token,
        expiresAt,
      },
    });

    return tokens.access_token;
  } catch (error: any) {
    if (error?.code === 'TOKEN_REVOKED') throw error;
    return null;
  }
}

// Check connection status
router.get('/google/status', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const token = await prisma.googleFitToken.findUnique({
      where: { userId },
    });

    if (!token) {
      return sendSuccess(res, { connected: false, expiresAt: null });
    }

    // A token record exists but has no refresh token and is already expired — treat as disconnected
    const isExpired = token.expiresAt <= new Date();
    const hasRefreshToken = !!token.refreshToken;
    const connected = !isExpired || hasRefreshToken;

    return sendSuccess(res, {
      connected,
      expiresAt: token.expiresAt,
      needsReconnect: isExpired && !hasRefreshToken,
    });
  } catch (error) {
      return sendError(res, 'STATUS_CHECK_FAILED', 'Failed to check connection status', 500);
  }
});

// Disconnect Google Fit
router.post('/google/disconnect', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    await prisma.googleFitToken.deleteMany({
      where: { userId },
    });

    return sendSuccess(res, { message: 'Disconnected successfully' });
  } catch (error) {
      return sendError(res, 'DISCONNECT_FAILED', 'Failed to disconnect', 500);
  }
});

// Test endpoint to debug date parsing (remove in production)
router.get('/google/test-dates', authMiddleware, async (req: Request, res: Response) => {
  const { startDate, endDate } = req.query;
  try {
    const start = startDate ? new Date(startDate as string) : new Date();
    const end = endDate ? new Date(endDate as string) : new Date();
    
    return sendSuccess(res, {
      startDate: startDate,
      endDate: endDate,
      start: start.toString(),
      end: end.toString(),
      startTime: start.getTime(),
      endTime: end.getTime(),
      startISO: start.toISOString(),
      endISO: end.toISOString(),
      isValid: !isNaN(start.getTime()) && !isNaN(end.getTime()),
    });
  } catch (error: any) {
    return sendError(res, 'TEST_ERROR', error.message, 400);
  }
});

// Fetch fitness data from Google Fit
router.get('/google/data', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { startDate, endDate } = req.query;

    let accessToken: string | null;
    try {
      accessToken = await getAccessToken(userId);
    } catch (tokenErr: any) {
      const code = tokenErr?.code === 'TOKEN_REVOKED' ? 'TOKEN_REVOKED' : 'NOT_CONNECTED';
      return sendError(res, code, tokenErr?.message || 'Not connected to Google Fit', 401);
    }
    if (!accessToken) {
      return sendError(res, 'NOT_CONNECTED', 'Not connected to Google Fit. Please connect your account.', 401);
    }

    // Validate and parse dates - wrap in try-catch to catch any date errors
    let start: Date | null = null;
    let end: Date | null = null;
    let startDateStr: string = '';
    let endDateStr: string = '';
    
    try {
      // Parse dates more carefully - handle YYYY-MM-DD format
      if (startDate) {
        const startStr = startDate as string;
        // Try ISO format first (YYYY-MM-DD)
        if (/^\d{4}-\d{2}-\d{2}$/.test(startStr)) {
          const startParts = startStr.split('-');
          const year = parseInt(startParts[0], 10);
          const month = parseInt(startParts[1], 10) - 1; // Month is 0-indexed
          const day = parseInt(startParts[2], 10);
          
          if (isNaN(year) || isNaN(month) || isNaN(day) || month < 0 || month > 11 || day < 1 || day > 31) {
            throw new Error(`Invalid date components: ${startStr} (year: ${year}, month: ${month}, day: ${day})`);
          }
          
          start = new Date(year, month, day);
          const startTimeCheck = start.getTime();
          if (isNaN(startTimeCheck)) {
            throw new Error(`Failed to create valid date from: ${startStr}`);
          }
        } else {
          // Try parsing as-is
          start = new Date(startStr);
          const startTimeCheck = start.getTime();
          if (isNaN(startTimeCheck)) {
            throw new Error(`Invalid date string format: ${startStr}`);
          }
        }
      } else {
        start = new Date();
      }
      
      if (endDate) {
        const endStr = endDate as string;
        // Try ISO format first (YYYY-MM-DD)
        if (/^\d{4}-\d{2}-\d{2}$/.test(endStr)) {
          const endParts = endStr.split('-');
          const year = parseInt(endParts[0], 10);
          const month = parseInt(endParts[1], 10) - 1; // Month is 0-indexed
          const day = parseInt(endParts[2], 10);
          
          if (isNaN(year) || isNaN(month) || isNaN(day) || month < 0 || month > 11 || day < 1 || day > 31) {
            throw new Error(`Invalid date components: ${endStr} (year: ${year}, month: ${month}, day: ${day})`);
          }
          
          end = new Date(year, month, day);
          const endTimeCheck = end.getTime();
          if (isNaN(endTimeCheck)) {
            throw new Error(`Failed to create valid date from: ${endStr}`);
          }
        } else {
          // Try parsing as-is
          end = new Date(endStr);
          const endTimeCheck = end.getTime();
          if (isNaN(endTimeCheck)) {
            throw new Error(`Invalid date string format: ${endStr}`);
          }
        }
      } else {
        end = new Date();
      }
      
      // Check if dates are valid
      const startTime = start.getTime();
      const endTime = end.getTime();
      
      if (isNaN(startTime) || isNaN(endTime)) {
        return sendError(res, 'INVALID_DATE', `Invalid date format. Use YYYY-MM-DD. Got: ${startDate} to ${endDate}`, 400);
      }
      
      // Set time components
      try {
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        
        // Verify dates are still valid after setting hours
        const checkStart = start.getTime();
        const checkEnd = end.getTime();
        if (isNaN(checkStart) || isNaN(checkEnd)) {
          throw new Error(`Date became invalid after setting hours. Start: ${checkStart}, End: ${checkEnd}`);
        }
      } catch (error: any) {
        throw new Error(`Failed to set time components: ${error.message}`);
      }
      
      // Re-validate after setting hours
      const startTimeAfter = start.getTime();
      const endTimeAfter = end.getTime();
      
      if (isNaN(startTimeAfter) || isNaN(endTimeAfter)) {
        return sendError(res, 'INVALID_TIME', 'Invalid time value after date processing', 400);
      }
      
      // Check if end is before start
      if (end < start) {
        return sendError(res, 'INVALID_DATE_RANGE', 'End date must be after start date', 400);
      }
      
      // Check if dates are too far in the future (Google Fit doesn't have future data)
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      const todayTime = today.getTime();
      
      if (start > today) {
        return sendError(res, 'FUTURE_DATE', 'Cannot fetch data from future dates', 400);
      }
      
      // Cap end date to today - create a fresh copy to avoid issues
      const currentEndTime = end.getTime();
      
      if (currentEndTime > todayTime) {
        // Create a new date from today's timestamp to avoid reference issues
        end = new Date(todayTime);
        end.setHours(23, 59, 59, 999);
        
        // Verify the new date is valid
        const newEndTime = end.getTime();
        if (isNaN(newEndTime)) {
          // Fallback: use today without modification
          end = new Date(todayTime);
        }
      }
      
      // Final validation
      const finalStartTime = start.getTime();
      const finalEndTime = end.getTime();
      
      if (isNaN(finalStartTime) || isNaN(finalEndTime)) {
        return sendError(res, 'INVALID_TIME', 'Invalid final time values', 400);
      }
      
      // One more check - try toISOString to catch any remaining issues
      try {
        start.toISOString();
        end.toISOString();
      } catch (isoError: any) {
        return sendError(res, 'INVALID_TIME', `Date conversion failed: ${isoError.message}`, 400);
      }
      
    } catch (error: any) {
      const errorMsg = error?.message || String(error);
      return sendError(res, 'INVALID_DATE_PARAMS', `Invalid date parameters: ${errorMsg}`, 400);
    }
    
    // Validate that dates were successfully parsed
    if (!start || !end || isNaN(start.getTime()) || isNaN(end.getTime())) {
      return sendError(res, 'INVALID_DATE', 'Failed to parse dates', 400);
    }
    
    // At this point, start and end should be valid Date objects
    // Convert to milliseconds (Google Fit API uses milliseconds since epoch)
    const startTimeMillis = start.getTime();
    const endTimeMillis = end.getTime();

    
    // Validate time values
    if (isNaN(startTimeMillis) || isNaN(endTimeMillis)) {
      return sendError(res, 'INVALID_TIME', 'Invalid time values calculated from dates', 400);
    }

    // Safe date string conversion - moved inside the date parsing try-catch
    try {
      // Double-check dates are valid before calling toISOString
      const startTimeCheck = start.getTime();
      const endTimeCheck = end.getTime();
      
      if (isNaN(startTimeCheck) || isNaN(endTimeCheck)) {
        return sendError(res, 'DATE_CONVERSION_ERROR', 'Dates are invalid before conversion', 400);
      }
      
      startDateStr = start.toISOString().split('T')[0];
      endDateStr = end.toISOString().split('T')[0];
      
      // Validate strings were created
      if (!startDateStr || !endDateStr) {
        throw new Error('Failed to create date strings');
      }
    } catch (error: any) {
      return sendError(res, 'DATE_CONVERSION_ERROR', `Failed to convert dates: ${error.message}`, 400);
    }

    // Final validation before proceeding
    if (!startDateStr || !endDateStr || !startTimeMillis || !endTimeMillis) {
      return sendError(res, 'MISSING_DATA', 'Missing required date/time values', 400);
    }

    // Fetch steps
    const stepsResponse = await fetch(
      `${GOOGLE_FIT_API_BASE}/users/me/dataset:aggregate`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          aggregateBy: [{
            dataTypeName: 'com.google.step_count.delta',
            dataSourceId: 'derived:com.google.step_count.delta:com.google.android.gms:estimated_steps',
          }],
          bucketByTime: { durationMillis: 86400000 }, // 1 day
          startTimeMillis,
          endTimeMillis,
        }),
      }
    );

    let stepsData: any = null;
    if (stepsResponse.ok) {
      stepsData = await stepsResponse.json();
    }

    // Fetch calories
    const caloriesResponse = await fetch(
      `${GOOGLE_FIT_API_BASE}/users/me/dataset:aggregate`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          aggregateBy: [{
            dataTypeName: 'com.google.calories.expended',
            dataSourceId: 'derived:com.google.calories.expended:com.google.android.gms:merge_calories_expended',
          }],
          bucketByTime: { durationMillis: 86400000 },
          startTimeMillis,
          endTimeMillis,
        }),
      }
    );

    let caloriesData: any = null;
    if (caloriesResponse.ok) {
      caloriesData = await caloriesResponse.json();
    }

    let steps = 0;
    if (stepsData?.bucket && stepsData.bucket.length > 0) {
      steps = stepsData.bucket.reduce((sum: number, bucket: any) => {
        if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
          return sum + bucket.dataset[0].point.reduce((pSum: number, point: any) => {
            return pSum + (point.value?.[0]?.intVal || 0);
          }, 0);
        }
        return sum;
      }, 0);
    }

    let calories = 0;
    if (caloriesData?.bucket && caloriesData.bucket.length > 0) {
      calories = caloriesData.bucket.reduce((sum: number, bucket: any) => {
        if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
          return sum + bucket.dataset[0].point.reduce((pSum: number, point: any) => {
            return pSum + (point.value?.[0]?.fpVal || 0);
          }, 0);
        }
        return sum;
      }, 0);
    }

    const distanceResponse = await fetch(
      `${GOOGLE_FIT_API_BASE}/users/me/dataset:aggregate`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          aggregateBy: [{
            dataTypeName: 'com.google.distance.delta',
            dataSourceId: 'derived:com.google.distance.delta:com.google.android.gms:merge_distance_delta',
          }],
          bucketByTime: { durationMillis: 86400000 },
          startTimeMillis,
          endTimeMillis,
        }),
      }
    );
    let distanceData: any = null;
    if (distanceResponse.ok) {
      distanceData = await distanceResponse.json();
    }
    let distanceMeters = 0;
    if (distanceData?.bucket && distanceData.bucket.length > 0) {
      distanceMeters = distanceData.bucket.reduce((sum: number, bucket: any) => {
        if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
          return sum + bucket.dataset[0].point.reduce((pSum: number, point: any) => {
            return pSum + (point.value?.[0]?.fpVal || 0);
          }, 0);
        }
        return sum;
      }, 0);
    }

    const moveMinutesResponse = await fetch(
      `${GOOGLE_FIT_API_BASE}/users/me/dataset:aggregate`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          aggregateBy: [{
            dataTypeName: 'com.google.active_minutes',
            dataSourceId: 'derived:com.google.active_minutes:com.google.android.gms:merge_active_minutes',
          }],
          bucketByTime: { durationMillis: 86400000 },
          startTimeMillis,
          endTimeMillis,
        }),
      }
    );
    let moveMinutesData: any = null;
    if (moveMinutesResponse.ok) {
      moveMinutesData = await moveMinutesResponse.json();
    }
    let moveMinutes = 0;
    if (moveMinutesData?.bucket && moveMinutesData.bucket.length > 0) {
      moveMinutes = moveMinutesData.bucket.reduce((sum: number, bucket: any) => {
        if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
          return sum + bucket.dataset[0].point.reduce((pSum: number, point: any) => {
            return pSum + (point.value?.[0]?.intVal || point.value?.[0]?.fpVal || 0);
          }, 0);
        }
        return sum;
      }, 0);
    }

    const heartPointsResponse = await fetch(
      `${GOOGLE_FIT_API_BASE}/users/me/dataset:aggregate`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          aggregateBy: [{
            dataTypeName: 'com.google.heart_minutes.summary',
            dataSourceId: 'derived:com.google.heart_minutes.summary:com.google.android.gms:merge_heart_minutes',
          }],
          bucketByTime: { durationMillis: 86400000 },
          startTimeMillis,
          endTimeMillis,
        }),
      }
    );
    let heartPointsData: any = null;
    if (heartPointsResponse.ok) {
      heartPointsData = await heartPointsResponse.json();
    }
    let heartPoints = 0;
    if (heartPointsData?.bucket && heartPointsData.bucket.length > 0) {
      heartPoints = heartPointsData.bucket.reduce((sum: number, bucket: any) => {
        if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
          return sum + bucket.dataset[0].point.reduce((pSum: number, point: any) => {
            return pSum + (point.value?.[0]?.fpVal || point.value?.[0]?.intVal || 0);
          }, 0);
        }
        return sum;
      }, 0);
    }

    // Fetch weight (most recent) - convert milliseconds to nanoseconds for dataset API
    const startTimeNanos = startTimeMillis * 1000000;
    const endTimeNanos = endTimeMillis * 1000000;
    
    const weightResponse = await fetch(
      `${GOOGLE_FIT_API_BASE}/users/me/dataSources/derived:com.google.weight:com.google.android.gms:merge_weight/datasets/${startTimeNanos}-${endTimeNanos}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    let weight: number | undefined;
    if (weightResponse.ok) {
      const weightData = (await weightResponse.json()) as GoogleFitDatasetResponse;
      if (weightData.point && weightData.point.length > 0) {
        // Get most recent weight
        const latestPoint = weightData.point[weightData.point.length - 1];
        weight = latestPoint.value?.[0]?.fpVal;
      }
    }

    // Fetch activities/workouts
    const activitiesResponse = await fetch(
      `${GOOGLE_FIT_API_BASE}/users/me/sessions?startTime=${startTimeMillis}&endTime=${endTimeMillis}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    let activitiesData: any = null;
    if (activitiesResponse.ok) {
      activitiesData = await activitiesResponse.json();
    }

    let workouts: Array<{ name: string; duration: number; startTime?: string; endTime?: string; activityType?: number }> = [];
    if (activitiesData?.session) {
      workouts = activitiesData.session.map((session: any) => ({
        name: getActivityTypeName(session.activityType),
        duration: session.activeTimeMillis ? Math.floor(session.activeTimeMillis / 60000) : 0,
        startTime: session.startTimeMillis ? new Date(session.startTimeMillis).toISOString() : undefined,
        endTime: session.endTimeMillis ? new Date(session.endTimeMillis).toISOString() : undefined,
        activityType: session.activityType,
      }));
    }

    // If date range spans multiple days, return per-day breakdown
    const endTime = end.getTime();
    const startTime = start.getTime();
    
    if (isNaN(endTime) || isNaN(startTime)) {
      return sendError(res, 'INVALID_TIME', 'Invalid time values for date range calculation', 400);
    }
    
    const daysDiff = Math.ceil((endTime - startTime) / (1000 * 60 * 60 * 24));
    
    if (daysDiff > 1) {
      // Return per-day data
      const dailyData: Array<{
        date: string;
        steps?: number;
        calories?: number;
        weight?: number;
        workouts?: Array<{ name: string; duration: number; startTime?: string; endTime?: string; activityType?: number }>;
        distanceMeters?: number;
        distanceKm?: number;
        moveMinutes?: number;
        heartPoints?: number;
      }> = [];

      // Parse bucket data for daily breakdown
      if (stepsData?.bucket && stepsData.bucket.length > 0) {
        stepsData.bucket.forEach((bucket: any, index: number) => {
          const bucketStart = bucket.startTimeMillis;
          if (!bucketStart || isNaN(bucketStart)) {
            return;
          }
          let date: string;
          try {
            const bucketDate = new Date(bucketStart);
            if (isNaN(bucketDate.getTime())) {
              return;
            }
            date = bucketDate.toISOString().split('T')[0];
          } catch (dateError: any) {
            return;
          }
          let daySteps = 0;
          // Check multiple possible data structures
          if (bucket.dataset && bucket.dataset.length > 0) {
            bucket.dataset.forEach((dataset: any) => {
              if (dataset.point && dataset.point.length > 0) {
                dataset.point.forEach((point: any) => {
                  if (point.value && point.value.length > 0) {
                    const stepValue = point.value[0]?.intVal || point.value[0]?.value || 0;
                    daySteps += stepValue;
                  }
                });
              }
            });
          }
          
          const existingDay = dailyData.find(d => d.date === date);
          if (existingDay) {
            existingDay.steps = daySteps;
          } else {
            dailyData.push({ date, steps: daySteps });
          }
        });
      }

      // Parse calories data
      if (caloriesData?.bucket && caloriesData.bucket.length > 0) {
        caloriesData.bucket.forEach((bucket: any, index: number) => {
          const bucketStart = bucket.startTimeMillis;
          if (!bucketStart || isNaN(bucketStart)) {
            return;
          }
          let date: string;
          try {
            const bucketDate = new Date(bucketStart);
            if (isNaN(bucketDate.getTime())) {
              return;
            }
            date = bucketDate.toISOString().split('T')[0];
          } catch (dateError: any) {
            return;
          }
          let dayCalories = 0;
          // Check multiple possible data structures
          if (bucket.dataset && bucket.dataset.length > 0) {
            bucket.dataset.forEach((dataset: any) => {
              if (dataset.point && dataset.point.length > 0) {
                dataset.point.forEach((point: any) => {
                  if (point.value && point.value.length > 0) {
                    const calorieValue = point.value[0]?.fpVal || point.value[0]?.value || 0;
                    dayCalories += calorieValue;
                  }
                });
              }
            });
          }
          
          const existingDay = dailyData.find(d => d.date === date);
          if (existingDay) {
            existingDay.calories = Math.round(dayCalories);
          } else {
            dailyData.push({ date, calories: Math.round(dayCalories) });
          }
        });
      }

      if (distanceData?.bucket && distanceData.bucket.length > 0) {
        distanceData.bucket.forEach((bucket: any) => {
          const bucketStart = bucket.startTimeMillis;
          if (!bucketStart || isNaN(bucketStart)) return;
          let date: string;
          try {
            date = new Date(bucketStart).toISOString().split('T')[0];
          } catch {
            return;
          }
          let dayMeters = 0;
          if (bucket.dataset && bucket.dataset[0]?.point) {
            bucket.dataset[0].point.forEach((point: any) => {
              dayMeters += point.value?.[0]?.fpVal || 0;
            });
          }
          const existingDay = dailyData.find(d => d.date === date);
          if (existingDay) {
            existingDay.distanceMeters = Math.round(dayMeters);
            existingDay.distanceKm = Math.round(dayMeters) / 1000;
          } else {
            dailyData.push({ date, distanceMeters: Math.round(dayMeters), distanceKm: Math.round(dayMeters) / 1000 });
          }
        });
      }

      // Parse move minutes per day
      if (moveMinutesData?.bucket && moveMinutesData.bucket.length > 0) {
        moveMinutesData.bucket.forEach((bucket: any) => {
          const bucketStart = bucket.startTimeMillis;
          if (!bucketStart || isNaN(bucketStart)) return;
          let date: string;
          try {
            date = new Date(bucketStart).toISOString().split('T')[0];
          } catch {
            return;
          }
          let dayMove = 0;
          if (bucket.dataset && bucket.dataset[0]?.point) {
            bucket.dataset[0].point.forEach((point: any) => {
              dayMove += point.value?.[0]?.intVal ?? point.value?.[0]?.fpVal ?? 0;
            });
          }
          const existingDay = dailyData.find(d => d.date === date);
          if (existingDay) {
            existingDay.moveMinutes = Math.round(dayMove);
          } else {
            dailyData.push({ date, moveMinutes: Math.round(dayMove) });
          }
        });
      }

      // Parse heart points per day
      if (heartPointsData?.bucket && heartPointsData.bucket.length > 0) {
        heartPointsData.bucket.forEach((bucket: any) => {
          const bucketStart = bucket.startTimeMillis;
          if (!bucketStart || isNaN(bucketStart)) return;
          let date: string;
          try {
            date = new Date(bucketStart).toISOString().split('T')[0];
          } catch {
            return;
          }
          let dayHeart = 0;
          if (bucket.dataset && bucket.dataset[0]?.point) {
            bucket.dataset[0].point.forEach((point: any) => {
              dayHeart += point.value?.[0]?.fpVal ?? point.value?.[0]?.intVal ?? 0;
            });
          }
          const existingDay = dailyData.find(d => d.date === date);
          if (existingDay) {
            existingDay.heartPoints = Math.round(dayHeart);
          } else {
            dailyData.push({ date, heartPoints: Math.round(dayHeart) });
          }
        });
      }

      // Parse workouts data
      if (activitiesData?.session) {
        activitiesData.session.forEach((session: any) => {
          const sessionStart = session.startTimeMillis;
          if (!sessionStart || isNaN(sessionStart)) {
            return;
          }
          let date: string;
          try {
            const sessionDate = new Date(sessionStart);
            if (isNaN(sessionDate.getTime())) {
              return;
            }
            date = sessionDate.toISOString().split('T')[0];
          } catch (dateError: any) {
            return;
          }
          const existingDay = dailyData.find(d => d.date === date);
          const workoutEntry = {
            name: getActivityTypeName(session.activityType),
            duration: session.activeTimeMillis ? Math.floor(session.activeTimeMillis / 60000) : 0,
            startTime: session.startTimeMillis ? new Date(session.startTimeMillis).toISOString() : undefined,
            endTime: session.endTimeMillis ? new Date(session.endTimeMillis).toISOString() : undefined,
            activityType: session.activityType,
          };
          if (existingDay) {
            if (!existingDay.workouts) existingDay.workouts = [];
            existingDay.workouts.push(workoutEntry);
          } else {
            dailyData.push({
              date,
              workouts: [workoutEntry],
            });
          }
        });
      }

      // Add weight to most recent day if available
      if (weight) {
        const mostRecentDay = dailyData[dailyData.length - 1];
        if (mostRecentDay) {
          mostRecentDay.weight = weight;
        }
      }

      // If no data was found, create entries for all days in the range with 0 values
      // This helps users see which days were checked
      if (dailyData.length === 0) {
        const startDateObj = new Date(startDateStr);
        const endDateObj = new Date(endDateStr);
        const currentDate = new Date(startDateObj);
        
        while (currentDate <= endDateObj) {
          const dateStr = currentDate.toISOString().split('T')[0];
          dailyData.push({
            date: dateStr,
            steps: 0,
            calories: 0,
          });
          currentDate.setDate(currentDate.getDate() + 1);
        }
      }

      return sendSuccess(res, {
        dailyData: dailyData.sort((a, b) => a.date.localeCompare(b.date)),
        dateRange: {
          start: startDateStr,
          end: endDateStr,
        },
      });
    }

    // Single day response (existing behavior)
    return sendSuccess(res, {
      steps: Math.round(steps),
      calories: Math.round(calories),
      weight,
      workouts,
      date: startDateStr,
      distanceMeters: Math.round(distanceMeters),
      distanceKm: Math.round(distanceMeters) / 1000,
      moveMinutes: Math.round(moveMinutes),
      heartPoints: Math.round(heartPoints),
    });
  } catch (error: any) {
    let errorMessage = 'Unknown error';
    if (error?.message) {
      errorMessage = error.message;
    } else if (error?.error?.message) {
      errorMessage = error.error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    } else if (error?.toString) {
      errorMessage = error.toString();
    }
    
    const statusCode = error?.status || error?.statusCode || 500;
    return sendError(res, 'FETCH_ERROR', `Failed to fetch fitness data: ${errorMessage}`, statusCode);
  }
});

export default router;

