// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React state and Router links kosam
import { useState } from "react";
import { Link } from "react-router-dom";

// 1.2 Icons and Post context kosam
import { FolderPlus, Trash2, Edit2 } from "lucide-react";
import { usePosts } from "../../context/PostContext";

// 1.3 Styling kosam
import "./Collections.css";


// ==========================================
// 2. COLLECTIONS PAGE
// ==========================================

// 2.1 Create, rename, delete collections and organize saved posts
function Collections() {
    // 2.1.1 Context values and local form states
    const {
        posts,
        collections,
        createCollection,
        renameCollection,
        deleteCollection,
        togglePostInCollection
    } = usePosts();

    const [newName, setNewName] = useState("");
    const [activeColId, setActiveColId] = useState(collections[0]?.id || "");
    const [editingName, setEditingName] = useState("");

    const activeCol = collections.find((c) => c.id === activeColId) || collections[0];
    const colPosts = posts.filter((p) => activeCol?.postIds.includes(p.id));

    // 2.1.2 Create collection handler
    function handleCreate(e) {
        e.preventDefault();
        if (!newName.trim()) {
            return;
        }
        const created = createCollection(newName);
        setActiveColId(created.id);
        setNewName("");
    }

    // 2.1.3 Collections JSX
    return (
        <div className="page-container collections-page">
            <h1>Collections</h1>

            <form onSubmit={handleCreate} className="card-surface col-create-form">
                <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="New collection name..."
                    aria-label="New collection name"
                />
                <button type="submit" className="btn-primary">
                    <FolderPlus size={16} /> Create
                </button>
            </form>

            <div className="col-tabs-row">
                {collections.map((c) => (
                    <button
                        key={c.id}
                        type="button"
                        className={`explore-cat-pill ${activeCol?.id === c.id ? "active" : ""}`}
                        onClick={() => setActiveColId(c.id)}
                    >
                        {c.name} ({c.postIds.length})
                    </button>
                ))}
            </div>

            {activeCol ? (
                <section className="card-surface col-detail-card">
                    <div className="col-detail-header">
                        <h2>{activeCol.name}</h2>
                        <div className="col-detail-actions">
                            <input
                                type="text"
                                placeholder="Rename..."
                                value={editingName}
                                onChange={(e) => setEditingName(e.target.value)}
                                aria-label="Rename collection"
                            />
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => {
                                    if (editingName.trim()) {
                                        renameCollection(activeCol.id, editingName);
                                        setEditingName("");
                                    }
                                }}
                            >
                                <Edit2 size={14} /> Rename
                            </button>
                            <button
                                type="button"
                                className="btn-secondary col-delete-btn"
                                onClick={() => deleteCollection(activeCol.id)}
                            >
                                <Trash2 size={14} /> Delete
                            </button>
                        </div>
                    </div>

                    {colPosts.length === 0 ? (
                        <p className="empty-state">
                            This collection is empty. Open any post to add it here.
                        </p>
                    ) : (
                        <div className="saved-grid">
                            {colPosts.map((p) => (
                                <div key={p.id} className="saved-tile">
                                    <Link to={`/post/${p.id}`}>
                                        <img src={p.images[0]} alt={p.caption} />
                                    </Link>
                                    <button
                                        type="button"
                                        className="saved-remove-btn"
                                        onClick={() => togglePostInCollection(activeCol.id, p.id)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            ) : (
                <div className="card-surface empty-state">Create a collection above to organize posts.</div>
            )}
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 AppRoutes lo use cheyadaniki
export default Collections;
