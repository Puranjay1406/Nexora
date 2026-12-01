import { useEffect, useState } from "react";
import { deleteReview, fetchReviews, saveReview } from "./reviews";

// The name shown on a review: first name plus last initial ("Aarav M.").
export function reviewerName(user) {
  const parts = (user.displayName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Anonymous";
  const lastInitial = parts.length > 1 ? ` ${parts[parts.length - 1][0].toUpperCase()}.` : "";
  return (parts[0] + lastInitial).slice(0, 60);
}

// Loads the real (Firestore) reviews for one product, and lets the
// signed-in user save or remove their own. Pass null to load nothing.
export function useReviews(slug) {
  // remember which product the loaded list belongs to, so a list from the
  // previous product is never shown while the next one is loading
  const [state, setState] = useState({ slug: null, reviews: [] });

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    fetchReviews(slug)
      .then((reviews) => {
        if (!cancelled) setState({ slug, reviews });
      })
      .catch(() => {
        // if reviews can't be read, the page still works: it shows the samples only
        if (!cancelled) setState({ slug, reviews: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const reviews = state.slug === slug ? state.reviews : [];

  const save = async (user, { rating, text }) => {
    const review = { name: reviewerName(user), rating, text };
    await saveReview(slug, user.uid, review);
    // put the saved review first, replacing any earlier one by the same user
    setState({
      slug,
      reviews: [{ id: user.uid, ...review }, ...reviews.filter((r) => r.id !== user.uid)],
    });
  };

  const remove = async (user) => {
    await deleteReview(slug, user.uid);
    setState({ slug, reviews: reviews.filter((r) => r.id !== user.uid) });
  };

  return { reviews, save, remove };
}
