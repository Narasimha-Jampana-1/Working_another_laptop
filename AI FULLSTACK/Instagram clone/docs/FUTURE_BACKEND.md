# Future Backend Integration (`FUTURE_BACKEND.md`)

To upgrade SNR Social to a full-stack application with **FastAPI + PostgreSQL**:

1. **Authentication**: Replace `AuthContext.login` / `register` with `POST /api/auth/login` and `POST /api/auth/register` returning JWT (HttpOnly cookies or Bearer tokens).
2. **Media Uploads**: Replace `mediaService.saveMediaToDB` with multipart `POST /api/media/upload` to S3/Cloudflare R2, storing returned CDN URLs in PostgreSQL.
3. **Posts & Comments**: Replace `PostContext` reducer LocalStorage sync with `GET /api/posts?cursor=...`, `POST /api/posts`, `POST /api/posts/{id}/like`, and `POST /api/posts/{id}/comments`.
4. **Direct Messages & Notifications**: Replace `MessageContext` with WebSockets (`/ws/chat/{conv_id}`) for real-time delivery and typing indicators.
