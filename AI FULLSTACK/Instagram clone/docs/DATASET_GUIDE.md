# Dataset Guide (`DATASET_GUIDE.md`)

All JSON datasets live in `src/dataset/` and use fictional demo entities only.

| Dataset File | Exact Count | Key Fields & Relationships |
| :--- | :---: | :--- |
| `users.json` | 50 | `id`, `username`, `fullName`, `email`, `avatar`, `bio`, `verified`, `followers[]`, `following[]` |
| `posts.json` | 150 | `id`, `userId` -> `users.id`, `category`, `images[]`, `caption`, `hashtags[]`, `likes[]`, `createdAt` |
| `stories.json` | 30 | `id`, `userId` -> `users.id`, `type` (`image`/`text`), `media`, `bgColor`, `viewedBy[]`, `createdAt` (26 active, 4 >24h expired) |
| `videos.json` | 15 | `id`, `userId` -> `users.id`, `category`, `title`, `caption`, `durationSeconds`, `colors[]`, `likes[]` |
| `comments.json` | 300 | `id`, `postId` -> `posts.id`, `userId` -> `users.id`, `text`, `likes[]`, `parentId`, `createdAt` |
| `messages.json` | 20 | `id`, `isGroup`, `name`, `participants[]`, `pinned`, `muted`, `archived`, `messages[]` (15 individual, 5 group) |
| `notifications.json` | 100 | `id`, `type`, `actorId` -> `users.id`, `postId`, `conversationId`, `read`, `text`, `createdAt` |

**Note on Media**:
- **Images & Avatars**: Uses seeded online photography (`picsum.photos/seed/...`) for the 150 posts and 26 image stories, and portrait avatars (`i.pravatar.cc/200?img=...`) for the 50 users, with automatic `onError` fallbacks to the 80 local SVG assets in `public/images/`.
- **Short Videos**: Uses royalty-free public MP4 sample streams (`commondatastorage.googleapis.com/gtv-videos-bucket/sample/...` and MDN CC0 flower video) with `IntersectionObserver` auto-pause, `posterUrl` previews, and IndexedDB support for user-uploaded videos.
