// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React lazy loading and Suspense kosam
import { lazy, Suspense } from "react";
import { Routes, Route, Outlet } from "react-router-dom";

// 1.2 Shell navigation and route protection components kosam
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import Sidebar from "../components/Sidebar/Sidebar";
import Navbar from "../components/Navbar/Navbar";
import BottomNavigation from "../components/BottomNavigation/BottomNavigation";
import Loader from "../components/Loader/Loader";


// ==========================================
// 2. LAZY LOADED PAGES (32 PAGES)
// ==========================================

// 2.1 Auth pages
const Login = lazy(() => import("../pages/Login/Login"));
const Register = lazy(() => import("../pages/Register/Register"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword/ForgotPassword"));

// 2.2 Core feed & stories pages
const Home = lazy(() => import("../pages/Home/Home"));
const StoriesViewer = lazy(() => import("../pages/StoriesViewer/StoriesViewer"));
const CreateStory = lazy(() => import("../pages/CreateStory/CreateStory"));

// 2.3 Discovery & media pages
const Explore = lazy(() => import("../pages/Explore/Explore"));
const Search = lazy(() => import("../pages/Search/Search"));
const ShortVideos = lazy(() => import("../pages/ShortVideos/ShortVideos"));
const CreatePost = lazy(() => import("../pages/CreatePost/CreatePost"));
const PostDetails = lazy(() => import("../pages/PostDetails/PostDetails"));
const Comments = lazy(() => import("../pages/Comments/Comments"));

// 2.4 Notifications & direct messages
const Notifications = lazy(() => import("../pages/Notifications/Notifications"));
const Messages = lazy(() => import("../pages/Messages/Messages"));
const IndividualChat = lazy(() => import("../pages/IndividualChat/IndividualChat"));
const GroupChat = lazy(() => import("../pages/GroupChat/GroupChat"));

// 2.5 Profile & social lists
const Profile = lazy(() => import("../pages/Profile/Profile"));
const UserProfile = lazy(() => import("../pages/UserProfile/UserProfile"));
const EditProfile = lazy(() => import("../pages/EditProfile/EditProfile"));
const Followers = lazy(() => import("../pages/Followers/Followers"));
const Following = lazy(() => import("../pages/Following/Following"));

// 2.6 Saved, collections & archives
const Saved = lazy(() => import("../pages/Saved/Saved"));
const Collections = lazy(() => import("../pages/Collections/Collections"));
const LikedPosts = lazy(() => import("../pages/LikedPosts/LikedPosts"));
const ArchivedPosts = lazy(() => import("../pages/ArchivedPosts/ArchivedPosts"));

// 2.7 Settings & system pages
const Settings = lazy(() => import("../pages/Settings/Settings"));
const PrivacySettings = lazy(() => import("../pages/PrivacySettings/PrivacySettings"));
const BlockedUsers = lazy(() => import("../pages/BlockedUsers/BlockedUsers"));
const ActivityHistory = lazy(() => import("../pages/ActivityHistory/ActivityHistory"));
const HelpSupport = lazy(() => import("../pages/HelpSupport/HelpSupport"));
const ErrorPage = lazy(() => import("../pages/ErrorPage/ErrorPage"));
const NotFound = lazy(() => import("../pages/NotFound/NotFound"));


// ==========================================
// 3. APP SHELL LAYOUT
// ==========================================

// 3.1 Authenticated pages ki Sidebar + Mobile Navbar + BottomNavigation wrapper
function AppShell() {
    // 3.1.1 Nested route Outlet render chestundi
    return (
        <ProtectedRoute>
            <div className="app-shell">
                <Sidebar />
                <Navbar />
                <main className="app-main">
                    <Outlet />
                </main>
                <BottomNavigation />
            </div>
        </ProtectedRoute>
    );
}


// ==========================================
// 4. APPLICATION ROUTES
// ==========================================

// 4.1 All 32 pages route mapping
function AppRoutes() {
    // 4.1.1 Suspense boundary tho routes wrap chestundi
    return (
        <Suspense fallback={<Loader label="Loading page..." />}>
            <Routes>
                {/* Public Demo Auth Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* Fullscreen Story Viewer */}
                <Route
                    path="/stories"
                    element={
                        <ProtectedRoute>
                            <StoriesViewer />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/stories/:userId"
                    element={
                        <ProtectedRoute>
                            <StoriesViewer />
                        </ProtectedRoute>
                    }
                />

                {/* Nested Protected Shell Routes */}
                <Route element={<AppShell />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/create-story" element={<CreateStory />} />
                    <Route path="/explore" element={<Explore />} />
                    <Route path="/search" element={<Search />} />
                    <Route path="/reels" element={<ShortVideos />} />
                    <Route path="/create" element={<CreatePost />} />
                    <Route path="/post/:postId" element={<PostDetails />} />
                    <Route path="/post/:postId/comments" element={<Comments />} />
                    <Route path="/notifications" element={<Notifications />} />
                    <Route path="/messages" element={<Messages />} />
                    <Route path="/messages/:conversationId" element={<IndividualChat />} />
                    <Route path="/messages/group/:conversationId" element={<GroupChat />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/user/:username" element={<UserProfile />} />
                    <Route path="/edit-profile" element={<EditProfile />} />
                    <Route path="/followers" element={<Followers />} />
                    <Route path="/followers/:username" element={<Followers />} />
                    <Route path="/following" element={<Following />} />
                    <Route path="/following/:username" element={<Following />} />
                    <Route path="/saved" element={<Saved />} />
                    <Route path="/collections" element={<Collections />} />
                    <Route path="/liked" element={<LikedPosts />} />
                    <Route path="/archived" element={<ArchivedPosts />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/settings/privacy" element={<PrivacySettings />} />
                    <Route path="/settings/blocked" element={<BlockedUsers />} />
                    <Route path="/activity" element={<ActivityHistory />} />
                    <Route path="/help" element={<HelpSupport />} />
                    <Route path="/error" element={<ErrorPage />} />
                </Route>

                {/* 404 Wildcard Route */}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
    );
}


// ==========================================
// 5. EXPORT COMPONENT
// ==========================================

// 5.1 App.jsx lo mount cheyadaniki
export default AppRoutes;
