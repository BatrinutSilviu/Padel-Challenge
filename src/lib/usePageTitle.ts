import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_TITLE = document.title; // index.html's

/** For the pages search engines may show: the browser tab's title (the site's own without one, e.g. while loading) and
 *  the page's one address, without ?tab= and the like. Both go back when the page is left. */
export function usePageTitle(title?: string) {
    const { pathname } = useLocation();
    useEffect(() => {
        document.title = title ? `${title} · Act!ve Padel` : SITE_TITLE;
        return () => { document.title = SITE_TITLE; };
    }, [title]);
    useEffect(() => {
        const link = document.createElement("link");
        link.rel = "canonical";
        link.href = window.location.origin + pathname;
        document.head.append(link);
        return () => link.remove();
    }, [pathname]);
}
