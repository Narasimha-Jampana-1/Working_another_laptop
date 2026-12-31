// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks and Router navigation kosam
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// 1.2 Icons kosam
import { Upload, X, ArrowLeft, ArrowRight } from "lucide-react";

// 1.3 Contexts, services, and validators kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { saveMediaToDB, fileToDataUrl } from "../../services/mediaService";
import { loadFromStorage, saveToStorage } from "../../services/storageService";
import { validateMediaFile } from "../../utils/validation";
import { extractHashtags, generateId } from "../../utils/helpers";

// 1.4 Styling kosam
import "./CreatePost.css";


// ==========================================
// 2. FILTER PRESETS
// ==========================================

// 2.1 Basic CSS image filters
const FILTERS = [
    { name: "Original", css: "none" },
    { name: "Crisp", css: "contrast(1.18) saturate(1.2)" },
    { name: "Noir", css: "grayscale(1) contrast(1.15)" },
    { name: "Warm", css: "sepia(0.32) saturate(1.25)" },
    { name: "Fade", css: "brightness(1.06) contrast(0.9)" }
];


// ==========================================
// 3. CREATE POST PAGE
// ==========================================

// 3.1 Drag-and-drop multi-media post composer with IndexedDB & drafts
function CreatePost() {
    // 3.1.1 Contexts and navigation
    const { users, currentUser } = useAuth();
    const { addPost, showToast } = usePosts();
    const navigate = useNavigate();

    // 3.1.2 Load saved draft if available
    const savedDraft = loadFromStorage("snr_post_draft", null);

    const [mediaItems, setMediaItems] = useState([]);
    const [caption, setCaption] = useState(savedDraft?.caption || "");
    const [location, setLocation] = useState(savedDraft?.location || "");
    const [audience, setAudience] = useState(savedDraft?.audience || "Public");
    const [taggedUser, setTaggedUser] = useState("");
    const [commentsDisabled, setCommentsDisabled] = useState(false);
    const [selectedFilter, setSelectedFilter] = useState("none");
    const [aspectRatio, setAspectRatio] = useState("1 / 1");
    const [error, setError] = useState("");
    const [publishing, setPublishing] = useState(false);

    // 3.1.3 Cleanup object URLs on unmount
    useEffect(() => {
        return () => {
            mediaItems.forEach((item) => {
                if (item.previewUrl?.startsWith("blob:")) {
                    URL.revokeObjectURL(item.previewUrl);
                }
            });
        };
    }, [mediaItems]);

    // 3.1.4 Process selected files
    async function processFiles(fileList) {
        setError("");
        const files = Array.from(fileList || []);
        const nextItems = [];

        for (const file of files) {
            const check = validateMediaFile(file);
            if (!check.valid) {
                setError(check.error);
                continue;
            }
            const dataUrl = await fileToDataUrl(file);
            nextItems.push({
                id: generateId("media"),
                file,
                previewUrl: dataUrl,
                isVideo: file.type.startsWith("video/")
            });
        }

        if (nextItems.length > 0) {
            setMediaItems((prev) => [...prev, ...nextItems].slice(0, 6));
        }
    }

    // 3.1.5 Reorder & remove media helpers
    function removeMedia(id) {
        setMediaItems((prev) => prev.filter((m) => m.id !== id));
    }

    function moveMedia(idx, dir) {
        setMediaItems((prev) => {
            const next = [...prev];
            const target = idx + dir;
            if (target < 0 || target >= next.length) {
                return prev;
            }
            [next[idx], next[target]] = [next[target], next[idx]];
            return next;
        });
    }

    // 3.1.6 Save draft to LocalStorage
    function handleSaveDraft() {
        saveToStorage("snr_post_draft", { caption, location, audience });
        showToast("Draft saved locally!", "info");
    }

    // 3.1.7 Publish post
    async function handlePublish(e) {
        e.preventDefault();
        setError("");

        if (mediaItems.length === 0) {
            setError("Please upload at least one image or video.");
            return;
        }

        setPublishing(true);
        try {
            // 3.1.7.1 Store raw blobs in IndexedDB for media persistence
            for (const item of mediaItems) {
                await saveMediaToDB(item.id, item.file);
            }

            const finalCaption = taggedUser
                ? `${caption.trim()} @${taggedUser}`.trim()
                : caption.trim();

            const created = addPost({
                userId: currentUser.id,
                category: currentUser.category || "Lifestyle",
                images: mediaItems.map((m) => m.previewUrl),
                caption: finalCaption,
                hashtags: extractHashtags(finalCaption),
                location: location.trim(),
                audience,
                commentsDisabled,
                filterCss: selectedFilter
            });

            saveToStorage("snr_post_draft", null);
            navigate(`/post/${created.id}`);
        } catch (err) {
            setError(err?.message || "Failed to save media in browser storage.");
        } finally {
            setPublishing(false);
        }
    }

    // 3.1.8 CreatePost JSX
    return (
        <div className="page-container create-post-page">
            <h1>Create New Post</h1>

            <div className="create-post-grid">
                {/* Media Dropzone & Preview */}
                <section className="card-surface create-media-panel">
                    <div
                        className="dropzone-box"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                            e.preventDefault();
                            processFiles(e.dataTransfer.files);
                        }}
                    >
                        <Upload size={28} />
                        <p>Drag & drop images/videos here, or select files (max 6)</p>
                        <label className="btn-primary upload-trigger">
                            Choose Files
                            <input
                                type="file"
                                accept="image/*,video/*"
                                multiple
                                onChange={(e) => processFiles(e.target.files)}
                                hidden
                            />
                        </label>
                    </div>

                    {mediaItems.length > 0 && (
                        <>
                            <div className="active-crop-preview" style={{ aspectRatio }}>
                                <img
                                    src={mediaItems[0].previewUrl}
                                    alt="Preview"
                                    style={{ filter: selectedFilter }}
                                />
                            </div>

                            {/* Aspect Ratio / Crop Toggle */}
                            <div className="crop-row">
                                <span>Crop:</span>
                                {["1 / 1", "4 / 5", "16 / 9"].map((ratio) => (
                                    <button
                                        key={ratio}
                                        type="button"
                                        className={`btn-secondary ${aspectRatio === ratio ? "active-chip" : ""}`}
                                        onClick={() => setAspectRatio(ratio)}
                                    >
                                        {ratio.replace(/\s/g, "")}
                                    </button>
                                ))}
                            </div>

                            {/* CSS Filters */}
                            <div className="filters-row">
                                {FILTERS.map((f) => (
                                    <button
                                        key={f.name}
                                        type="button"
                                        className={`filter-pill ${selectedFilter === f.css ? "active-chip" : ""}`}
                                        onClick={() => setSelectedFilter(f.css)}
                                    >
                                        {f.name}
                                    </button>
                                ))}
                            </div>

                            {/* Thumbnails Reorder & Remove */}
                            <div className="media-thumbs-row">
                                {mediaItems.map((item, idx) => (
                                    <div key={item.id} className="media-thumb-item">
                                        <img src={item.previewUrl} alt={`Slide ${idx + 1}`} />
                                        <div className="media-thumb-actions">
                                            <button type="button" onClick={() => moveMedia(idx, -1)} aria-label="Move left">
                                                <ArrowLeft size={12} />
                                            </button>
                                            <button type="button" onClick={() => moveMedia(idx, 1)} aria-label="Move right">
                                                <ArrowRight size={12} />
                                            </button>
                                            <button type="button" onClick={() => removeMedia(item.id)} aria-label="Remove">
                                                <X size={12} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </section>

                {/* Post Metadata Form */}
                <form onSubmit={handlePublish} className="card-surface create-meta-form">
                    {error && (
                        <div className="create-error" role="alert">
                            {error}
                        </div>
                    )}

                    <div className="meta-field">
                        <div className="meta-label-row">
                            <label htmlFor="post-caption">Caption & #Hashtags</label>
                            <span className="char-count">{caption.length}/500</span>
                        </div>
                        <textarea
                            id="post-caption"
                            rows={4}
                            maxLength={500}
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                            placeholder="Write a caption... #photography #snrsocial"
                        />
                    </div>

                    <div className="meta-field">
                        <label htmlFor="post-location">Location (Optional)</label>
                        <input
                            id="post-location"
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="e.g. Hyderabad, India"
                        />
                    </div>

                    <div className="meta-field">
                        <label htmlFor="post-tag">Tag Demo User</label>
                        <select
                            id="post-tag"
                            value={taggedUser}
                            onChange={(e) => setTaggedUser(e.target.value)}
                        >
                            <option value="">None</option>
                            {users.slice(1, 15).map((u) => (
                                <option key={u.id} value={u.username}>
                                    @{u.username}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="meta-field">
                        <label htmlFor="post-audience">Audience</label>
                        <select
                            id="post-audience"
                            value={audience}
                            onChange={(e) => setAudience(e.target.value)}
                        >
                            <option value="Public">Public</option>
                            <option value="Followers">Followers Only</option>
                        </select>
                    </div>

                    <label className="disable-comments-row">
                        <input
                            type="checkbox"
                            checked={commentsDisabled}
                            onChange={(e) => setCommentsDisabled(e.target.checked)}
                        />
                        <span>Turn off commenting</span>
                    </label>

                    <div className="create-actions-row">
                        <button type="button" className="btn-secondary" onClick={handleSaveDraft}>
                            Save Draft
                        </button>
                        <button type="submit" className="btn-primary" disabled={publishing}>
                            {publishing ? "Publishing..." : "Share Post"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}


// ==========================================
// 4. EXPORT COMPONENT
// ==========================================

// 4.1 AppRoutes lo use cheyadaniki
export default CreatePost;
