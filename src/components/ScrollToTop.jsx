import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Start every newly opened page at the top.
// Back/forward (POP) is left alone so the browser can restore where you were.
export default function ScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "POP") return;
    // "instant" overrides the smooth scrolling set on <html> in index.css
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, navigationType]);

  return null;
}
