// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router navigation kosam
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// 1.2 Contexts and media helpers kosam
import { useAuth } from "../../context/AuthContext";
import { usePosts } from "../../context/PostContext";
import { fileToDataUrl } from "../../services/mediaService";
import { validateMediaFile } from "../../utils/validation";

// 1.3 Styling kosam
import "./CreateStory.css";


// ==========================================
// 2. CREATE STORY PAGE
// ==========================================

// 2.1 Image, video, or text story creation with background color & preview
function CreateStory() {
    // 2.1.1 Contexts and navigation
    const { currentUser } = useAuth();
    const { addStory } = usePosts();
    const navigate = useNavigate();

    // 2.1.2 Story builder state
    const [storyType, setStoryType] = useState("text");
    const [text, setText] = useState("");
    const [bgColor, setBgColor] = useState("#E11D48");
    const [mediaUrl, setMediaUrl] = useState("");
    const [error, setError] = useState("");

    const BG_COLORS = ["#E11D48", "#4F46E5", "#059669", "#D97706", "#18181B"];

    // 2.1.3 File upload handler
    async function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }
        const check = validateMediaFile(file);
        if (!check.valid) {
            setError(check.error);
            return;
        }
        setError("");
        const dataUrl = await fileToDataUrl(file);
        setMediaUrl(dataUrl);
        setStoryType(file.type.startsWith("video/") ? "video" : "image");
    }

    // 2.1.4 Publish story handler
    function handlePublish(e) {
        e.preventDefault();
        if (storyType === "text" && !text.trim()) {
            setError("Please write some text for your story.");
            return;
        }
        if (storyType !== "text" && !mediaUrl) {
            setError("Please upload an image or video.");
            return;
        }

        addStory({
            userId: currentUser.id,
            type: storyType,
            text: text.trim(),
            bgColor,
            media: mediaUrl
        });
        navigate("/");
    }

    // 2.1.5 CreateStory JSX
    return (
        <div className="page-container create-story-page">
            <h1>Create Story</h1>

            <div className="create-story-grid">
                <form onSubmit={handlePublish} className="card-surface create-story-form">
                    <div className="story-type-tabs">
                        <button
                            type="button"
                            className={`btn-secondary ${storyType === "text" ? "active-tab" : ""}`}
                            onClick={() => setStoryType("text")}
                        >
                            Text Story
                        </button>
                        <label className="btn-secondary upload-story-label">
                            Upload Image / Video
                            <input
                                type="file"
                                accept="image/*,video/*"
                                onChange={handleFileChange}
                                hidden
                            />
                        </label>
                    </div>

                    {error && <p className="story-form-error">{error}</p>}

                    {storyType === "text" && (
                        <>
                            <textarea
                                rows={4}
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder="Share a quick thought for 24 hours..."
                                aria-label="Story text"
                            />

                            <div className="bg-picker-row">
                                <span>Background:</span>
                                {BG_COLORS.map((color) => (
                                    <button
                                        key={color}
                                        type="button"
                                        className={`bg-swatch ${bgColor === color ? "selected" : ""}`}
                                        style={{ backgroundColor: color }}
                                        onClick={() => setBgColor(color)}
                                        aria-label={`Select color ${color}`}
                                    />
                                ))}
                            </div>
                        </>
                    )}

                    <button type="submit" className="btn-primary">
                        Publish Story
                    </button>
                </form>

                {/* Live Preview */}
                <div
                    className="story-preview-box"
                    style={{
                        backgroundColor: storyType === "text" ? bgColor : "#000000"
                    }}
                >
                    {storyType === "text" ? (
                        <p>{text || "Your story preview appears here"}</p>
                    ) : mediaUrl ? (
                        storyType === "video" ? (
                            <video src={mediaUrl} controls muted className="story-preview-media" />
                        ) : (
                            <img src={mediaUrl} alt="Story preview" className="story-preview-media" />
                        )
                    ) : (
                        <p>Upload media to preview</p>
                    )}
                </div>
            </div>
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default CreateStory;
