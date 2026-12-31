// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 Icons kosam
import { Search, X } from "lucide-react";

// 1.2 Styling kosam
import "./SearchBar.css";


// ==========================================
// 2. SEARCH BAR COMPONENT
// ==========================================

// 2.1 Reusable controlled search input with clear button
function SearchBar({
    value,
    onChange,
    onClear,
    placeholder = "Search users, hashtags, or posts...",
    ariaLabel = "Search"
}) {
    // 2.1.1 Search bar wrapper
    return (
        <div className="searchbar-box">
            <Search size={18} className="searchbar-icon" />
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                aria-label={ariaLabel}
                className="searchbar-input"
            />
            {value && (
                <button
                    type="button"
                    className="searchbar-clear"
                    onClick={onClear}
                    aria-label="Clear search"
                >
                    <X size={16} />
                </button>
            )}
        </div>
    );
}


// ==========================================
// 3. EXPORT COMPONENT
// ==========================================

// 3.1 Search and Messages pages lo use cheyadaniki
export default SearchBar;
