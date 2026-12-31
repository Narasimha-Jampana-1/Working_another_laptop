import { useState } from "react";

function SearchBar({ onSearch, onShowAll }) {

    const [searchId, setSearchId] = useState("");

    function handleSearch(event) {
        event.preventDefault();
        onSearch(searchId);
    }

    return (
        <section className="panel">

            <h2>Search Student</h2>

            <form
                className="search-bar"
                onSubmit={handleSearch}
            >
                <input
                    type="number"
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    placeholder="Enter Student ID"
                    min="1"
                    required
                />

                <button className="primary-btn" type="submit">
                    Search
                </button>

                <button
                    className="secondary-btn"
                    type="button"
                    onClick={() => {
                        setSearchId("");
                        onShowAll();
                    }}
                >
                    Show All
                </button>

            </form>
        </section>
    );
}

export default SearchBar;