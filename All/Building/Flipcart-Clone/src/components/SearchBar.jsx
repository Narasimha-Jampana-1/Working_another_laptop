function SearchBar({ search, setSearch }) {

    return (
        <div className="search-bar">

            {/* 1. Search Input */}
            <input
                type="search"
                placeholder="Search for Products, Brands and More"
                aria-label="Search products"

                value={search}

                onChange={event => setSearch(event.target.value)}
            />

            {/* 2. Search Button */}
            <button type="button">
                Search
            </button>

        </div>
    );
}

export default SearchBar;