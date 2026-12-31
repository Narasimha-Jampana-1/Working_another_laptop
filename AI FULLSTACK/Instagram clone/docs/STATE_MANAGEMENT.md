# State Management (`STATE_MANAGEMENT.md`)

- **ThemeContext (`snr_theme`)**: Owns `theme` (`light`/`dark`) and `toggleTheme()`.
- **AuthContext (`snr_users`, `snr_session_user_id`, `snr_blocked_users`, `snr_muted_users`, `snr_preferences`, `snr_activity_log`)**: Owns simulated authentication, profile updates, follow/unfollow, block/mute, and demo reset.
- **PostContext (`useReducer` + `useState`)**: Owns `posts`, `comments`, `stories`, `videos`, `savedPostIds`, `collections`, `hiddenPostIds`, `notifications`, `recentSearches`, and `toast`.
- **MessageContext (`snr_conversations`, `snr_message_drafts`)**: Owns conversations, per-conversation drafts, message CRUD, reactions, and pin/mute/archive flags.
- **IndexedDB (`snr_social_media_db`)**: Stores uploaded media blobs from `CreatePost`.
