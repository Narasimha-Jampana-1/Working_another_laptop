# Routing Guide (`ROUTING_GUIDE.md`)

All routes are configured in `src/routes/AppRoutes.jsx` with `React.lazy` and `Suspense`.

- **Public Routes**: `/login`, `/register`, `/forgot-password`
- **Fullscreen Protected Routes**: `/stories`, `/stories/:userId`
- **Nested AppShell Protected Routes**:
  - `/` (`Home`), `/create-story` (`CreateStory`), `/explore` (`Explore`), `/search` (`Search`), `/reels` (`ShortVideos`), `/create` (`CreatePost`)
  - `/post/:postId` (`PostDetails`), `/post/:postId/comments` (`Comments`)
  - `/notifications` (`Notifications`), `/messages` (`Messages`), `/messages/:conversationId` (`IndividualChat`), `/messages/group/:conversationId` (`GroupChat`)
  - `/profile` (`Profile`), `/user/:username` (`UserProfile`), `/edit-profile` (`EditProfile`), `/followers/:username?` (`Followers`), `/following/:username?` (`Following`)
  - `/saved` (`Saved`), `/collections` (`Collections`), `/liked` (`LikedPosts`), `/archived` (`ArchivedPosts`)
  - `/settings` (`Settings`), `/settings/privacy` (`PrivacySettings`), `/settings/blocked` (`BlockedUsers`), `/activity` (`ActivityHistory`), `/help` (`HelpSupport`), `/error` (`ErrorPage`)
- **Wildcard**: `*` (`NotFound` 404)
