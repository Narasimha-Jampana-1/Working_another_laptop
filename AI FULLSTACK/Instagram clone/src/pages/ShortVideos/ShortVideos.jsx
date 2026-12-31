// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router links kosam
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

// 1.2 Lucide icons kosam
import {
    Heart,
    MessageCircle,
    Bookmark,
    Share2,
    Volume2,
    VolumeX,
    Play,
    Pause
} from "lucide-react";

// 1.3 Contexts and helpers kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { formatCount } from "../../utils/helpers";
import Modal from "../../components/Modal/Modal";

// 1.4 ShortVideos styling kosam
import "./ShortVideos.css";


// ==========================================
// 2. SINGLE REEL ITEM SUBCOMPONENT
// ==========================================

// 2.1 IntersectionObserver tho viewport lo unna real video matrame play chestundi
function ReelItem({ video, isActive, onOpenComments }) {
    // 2.1.1 Contexts, ref, and local playback state
    const { users, currentUser, toggleFollow } = useAuth();
    const { toggleLikeVideo, showToast } = usePosts();
    const videoRef = useRef(null);

    const [playing, setPlaying] = useState(true);
    const [muted, setMuted] = useState(true);
    const [saved, setSaved] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [progress, setProgress] = useState(0);
    const [videoError, setVideoError] = useState(false);

    const creator = users.find((u) => u.id === video.userId) || users[0];
    const isLiked = video.likes?.includes(currentUser?.id);
    const isFollowing = currentUser?.following?.includes(creator.id);

    // 2.1.2 Real HTML5 video play/pause sync with IntersectionObserver active state
    useEffect(() => {
        const el = videoRef.current;
        if (!el || videoError) {
            return;
        }
        if (isActive && playing) {
            el.play().catch(() => {
                // Autoplay blocked fallback
                setPlaying(false);
            });
        } else {
            el.pause();
        }
    }, [isActive, playing, videoError]);

    // 2.1.3 Fallback timer if video fails to load offline
    useEffect(() => {
        if (!videoError || !isActive || !playing) {
            return undefined;
        }
        const interval = window.setInterval(() => {
            setProgress((prev) => (prev >= 100 ? 0 : prev + 100 / (video.durationSeconds * 10)));
        }, 100);
        return () => window.clearInterval(interval);
    }, [videoError, isActive, playing, video.durationSeconds]);

    // 2.1.4 Real video time progress handler
    function handleTimeUpdate() {
        const el = videoRef.current;
        if (el && el.duration) {
            setProgress((el.currentTime / el.duration) * 100);
        }
    }

    // 2.1.5 Reel card JSX
    return (
        <div
            className="reel-slide"
            data-reel-id={video.id}
            style={{
                background: `linear-gradient(155deg, ${video.colors[0]}, ${video.colors[1]}, ${video.colors[2]})`
            }}
        >
            {/* Real HTML5 Video Layer */}
            {video.videoUrl && !videoError && (
                <video
                    ref={videoRef}
                    src={isActive ? video.videoUrl : undefined}
                    poster={video.posterUrl}
                    className="reel-video-player"
                    loop
                    muted={muted}
                    playsInline
                    preload="metadata"
                    onTimeUpdate={handleTimeUpdate}
                    onError={() => setVideoError(true)}
                />
            )}

            {/* Center Play/Pause Tap Target */}
            <button
                type="button"
                className="reel-tap-area"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause short video" : "Play short video"}
            >
                {(!playing || videoError || !video.videoUrl) && (
                    <div className="reel-visual-badge">
                        <span className="reel-cat-tag">{video.category}</span>
                        <h2>{video.title}</h2>
                        <span className="reel-status-pill">
                            {isActive && playing ? <Pause size={20} /> : <Play size={20} />}
                            {isActive && playing ? "Playing" : "Paused"}
                        </span>
                    </div>
                )}
            </button>

            {/* Right Vertical Action Rail */}
            <div className="reel-actions-rail">
                <button
                    type="button"
                    className={`reel-action-btn ${isLiked ? "liked" : ""}`}
                    onClick={() => toggleLikeVideo(video.id, currentUser?.id)}
                    aria-label="Like reel"
                >
                    <Heart size={24} fill={isLiked ? "currentColor" : "none"} />
                    <span>{formatCount(video.likesCount)}</span>
                </button>

                <button
                    type="button"
                    className="reel-action-btn"
                    onClick={() => onOpenComments(video)}
                    aria-label="Open comments"
                >
                    <MessageCircle size={24} />
                    <span>{video.commentsCount}</span>
                </button>

                <button
                    type="button"
                    className="reel-action-btn"
                    onClick={() => {
                        setSaved((s) => !s);
                        showToast(saved ? "Removed from saved" : "Reel saved!", "success");
                    }}
                    aria-label="Save reel"
                >
                    <Bookmark size={24} fill={saved ? "currentColor" : "none"} />
                    <span>Save</span>
                </button>

                <button
                    type="button"
                    className="reel-action-btn"
                    onClick={() => showToast("Reel link copied!", "info")}
                    aria-label="Share reel"
                >
                    <Share2 size={24} />
                    <span>Share</span>
                </button>

                <button
                    type="button"
                    className="reel-action-btn"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? "Unmute" : "Mute"}
                >
                    {muted ? <VolumeX size={22} /> : <Volume2 size={22} />}
                </button>
            </div>

            {/* Bottom Creator & Caption Overlay */}
            <div className="reel-bottom-info">
                <div className="reel-creator-row">
                    <Link to={`/user/${creator.username}`} className="reel-creator-link">
                        <img src={creator.avatar} alt={creator.username} />
                        <span>@{creator.username}</span>
                    </Link>
                    {creator.id !== currentUser?.id && (
                        <button
                            type="button"
                            className="reel-follow-btn"
                            onClick={() => toggleFollow(creator.id)}
                        >
                            {isFollowing ? "Following" : "Follow"}
                        </button>
                    )}
                </div>

                <p
                    className={`reel-caption ${expanded ? "expanded" : ""}`}
                    onClick={() => setExpanded((e) => !e)}
                >
                    {video.caption}
                </p>

                <div className="reel-progress-track">
                    <div className="reel-progress-bar" style={{ width: `${progress}%` }} />
                </div>
            </div>
        </div>
    );
}


// ==========================================
// 3. SHORT VIDEOS PAGE COMPONENT
// ==========================================

// 3.1 Vertical scroll-snap short-video feed with IntersectionObserver & keyboard controls
function ShortVideos() {
    // 3.1.1 Contexts and refs
    const { currentUser } = useAuth();
    const { videos, addVideoComment } = usePosts();
    const [activeId, setActiveId] = useState(videos[0]?.id || "");
    const [commentReelId, setCommentReelId] = useState(null);
    const [quickComment, setQuickComment] = useState("");
    const containerRef = useRef(null);

    const commentReel = videos.find((v) => v.id === commentReelId) || null;

    // 3.1.2 IntersectionObserver to track visible reel
    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return undefined;
        }
        const slides = container.querySelectorAll("[data-reel-id]");
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveId(entry.target.getAttribute("data-reel-id"));
                    }
                });
            },
            { root: container, threshold: 0.65 }
        );

        slides.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [videos]);

    // 3.1.3 Keyboard navigation (ArrowDown / ArrowUp)
    useEffect(() => {
        function onKeyDown(e) {
            if (!containerRef.current) {
                return;
            }
            if (e.key === "ArrowDown") {
                containerRef.current.scrollBy({ top: 500, behavior: "smooth" });
            } else if (e.key === "ArrowUp") {
                containerRef.current.scrollBy({ top: -500, behavior: "smooth" });
            }
        }
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    // 3.1.4 ShortVideos UI render
    return (
        <div className="reels-page">
            <div ref={containerRef} className="reels-snap-container" aria-label="Short videos feed">
                {videos.map((video) => (
                    <ReelItem
                        key={video.id}
                        video={video}
                        isActive={activeId === video.id}
                        onOpenComments={(v) => setCommentReelId(v.id)}
                    />
                ))}
            </div>

            <Modal
                isOpen={Boolean(commentReel)}
                title={`Comments · ${commentReel?.title || ""}`}
                onClose={() => setCommentReelId(null)}
            >
                <div className="reel-comments-drawer">
                    <div className="reel-comments-list">
                        {(!commentReel?.comments || commentReel.comments.length === 0) ? (
                            <p className="reel-comment-item">No comments yet. Be the first!</p>
                        ) : (
                            commentReel.comments.map((c) => (
                                <p key={c.id} className="reel-comment-item">
                                    <strong>@{c.username}:</strong> {c.text}
                                </p>
                            ))
                        )}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!quickComment.trim() || !commentReel) {
                                return;
                            }
                            addVideoComment(commentReel.id, quickComment, currentUser?.username);
                            setQuickComment("");
                        }}
                        className="reel-comment-form"
                    >
                        <input
                            type="text"
                            placeholder="Add a comment..."
                            value={quickComment}
                            onChange={(e) => setQuickComment(e.target.value)}
                        />
                        <button type="submit" className="btn-primary">
                            Post
                        </button>
                    </form>
                </div>
            </Modal>
        </div>
    );
}


// ==========================================
// 4. EXPORT COMPONENT
// ==========================================

// 4.1 AppRoutes lo use cheyadaniki
export default ShortVideos;
