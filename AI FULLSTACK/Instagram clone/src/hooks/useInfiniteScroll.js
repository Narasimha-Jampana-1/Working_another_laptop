// ==========================================
// 1. IMPORTS
// ==========================================

// 1.1 React hooks kosam
import { useEffect, useRef } from "react";


// ==========================================
// 2. USE INFINITE SCROLL HOOK
// ==========================================

// 2.1 Sentinel element viewport lo ki vachinappudu onLoadMore trigger chestundi
export function useInfiniteScroll(onLoadMore, hasMore) {
    // 2.1.1 Bottom sentinel element reference
    const sentinelRef = useRef(null);

    // 2.1.2 IntersectionObserver setup
    useEffect(() => {
        // 2.1.2.1 More items lekapothe observe cheyadu
        if (!hasMore || !sentinelRef.current) {
            return undefined;
        }

        // 2.1.2.2 Observer instance create chestundi
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    onLoadMore();
                }
            },
            { rootMargin: "200px" }
        );

        observer.observe(sentinelRef.current);

        // 2.1.2.3 Unmount lo observer disconnect chestundi
        return () => observer.disconnect();
    }, [onLoadMore, hasMore]);

    // 2.1.3 Sentinel ref return chestundi
    return sentinelRef;
}
