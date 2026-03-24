# Vercel Production Deployment

## Quick Deploy

1. **Connect to Vercel** (if not already):
   ```bash
   vercel link
   ```

2. **Set environment variables** in Vercel Dashboard → Project → Settings → Environment Variables:

   | Variable | Production Value |
   |----------|------------------|
   | `DATABASE_URL` | Your production PostgreSQL URL (Neon, Vercel Postgres, etc.) |
   | `JWT_ACCESS_SECRET` | Strong random string (32+ chars) |
   | `JWT_REFRESH_SECRET` | Strong random string (32+ chars) |
   | `JWT_ACCESS_EXPIRY` | `15m` |
   | `JWT_REFRESH_EXPIRY` | `7d` |
   | `CORS_ORIGIN` | `https://your-project.vercel.app` or leave empty |
   | `VITE_API_URL` | **Leave empty** (same-origin deployment) |
   | `GOOGLE_CLIENT_ID` | Your Google OAuth client ID |
   | `GOOGLE_CLIENT_SECRET` | Your Google OAuth secret |
   | `GOOGLE_REDIRECT_URI` | `https://your-project.vercel.app/api/admin/fitness/google/callback` |

3. **Deploy**:
   ```bash
   vercel --prod
   ```

4. **Run migrations** (first time or after schema changes):
   ```bash
   DATABASE_URL="your-prod-url" npm run db:migrate:prod
   ```

5. **Seed (optional)**:
   ```bash
   DATABASE_URL="your-prod-url" npm run db:seed
   ```

## Notes

- **VITE_API_URL**: When frontend and API deploy together on the same Vercel project, leave empty. The app uses relative URLs (`/api/...`).
- **Google OAuth**: Add `https://your-project.vercel.app/api/admin/fitness/google/callback` to Authorized redirect URIs in Google Cloud Console.
- **Database**: Use a managed PostgreSQL (Neon, Supabase, Vercel Postgres) with SSL.
