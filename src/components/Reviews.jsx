import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Star, Trash2 } from "lucide-react";
import Stars from "./Stars";
import { useAuth } from "../context/AuthContext";
import { sampleReviews } from "../data/sampleReviews";
import { MAX_REVIEW_LENGTH } from "../lib/reviews";

// Reviews for one product: real ones from signed-in users first,
// then the labelled samples. `reviews`, `onSave` and `onRemove` come from useReviews.
export default function Reviews({ slug, reviews, onSave, onRemove }) {
  const { user } = useAuth();
  const samples = sampleReviews[slug] ?? [];

  const own = user ? reviews.find((r) => r.id === user.uid) : null;
  const others = reviews.filter((r) => r !== own);

  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // signed-in users see the form until they have a review, and again while editing it
  const showForm = user && (!own || editing);

  const startEdit = () => {
    setRating(own.rating);
    setText(own.text);
    setError("");
    setConfirmingDelete(false);
    setEditing(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (rating < 1) {
      setError("Please choose a star rating.");
      return;
    }
    if (!trimmed) {
      setError("Please write a few words about the product.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await onSave(user, { rating, text: trimmed });
      setEditing(false);
      setRating(0);
      setText("");
    } catch {
      setError("We couldn’t save your review. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setError("");
    setBusy(true);
    try {
      await onRemove(user);
      setConfirmingDelete(false);
    } catch {
      setError("We couldn’t delete your review. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="reviews" className="mt-20 border-t border-line pt-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="font-display text-2xl text-ink">Reviews</h2>
        <RatingSummary reviews={reviews} />
      </div>

      {/* WRITE A REVIEW */}
      <div className="mt-6">
        {!user ? (
          <div className="rounded-lg border border-line bg-white p-5 text-sm text-muted">
            <Link
              to="/login"
              state={{ from: `/product/${slug}` }}
              className="font-medium text-ink underline"
            >
              Sign in
            </Link>{" "}
            to write a review.
          </div>
        ) : showForm ? (
          <form onSubmit={handleSubmit} className="rounded-lg border border-line bg-white p-5">
            <p className="font-medium text-ink">{own ? "Edit your review" : "Write a review"}</p>

            <div className="mt-3 flex items-center gap-1" role="group" aria-label="Your rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setRating(n);
                    setError("");
                  }}
                  aria-label={`${n} star${n === 1 ? "" : "s"}`}
                  aria-pressed={rating === n}
                  className="rounded p-1 transition hover:scale-110"
                >
                  <Star
                    size={24}
                    strokeWidth={1.5}
                    className={n <= rating ? "fill-accent text-accent" : "text-muted"}
                  />
                </button>
              ))}
            </div>

            <label htmlFor="review-text" className="sr-only">
              Your review
            </label>
            <textarea
              id="review-text"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setError("");
              }}
              maxLength={MAX_REVIEW_LENGTH}
              rows={3}
              placeholder="What do you think of this product?"
              className="mt-3 w-full rounded-md border border-line bg-white px-4 py-3 text-sm text-ink outline-none placeholder:text-muted focus:border-ink"
            />
            <p className="mt-1 text-right text-xs text-muted">
              {text.length}/{MAX_REVIEW_LENGTH}
            </p>

            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

            <div className="mt-3 flex gap-3">
              <button
                type="submit"
                disabled={busy}
                className="rounded-md bg-ink px-6 py-2.5 text-sm font-medium text-cream transition hover:opacity-90 disabled:opacity-50"
              >
                {busy ? "Saving…" : own ? "Save changes" : "Post review"}
              </button>
              {own && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setRating(0);
                    setText("");
                    setError("");
                  }}
                  className="rounded-md border border-line px-6 py-2.5 text-sm font-medium text-ink transition hover:bg-sand/50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        ) : null}
      </div>

      {/* LIST */}
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {own && !editing && (
          <ReviewCard review={own} tag="Your review">
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium">
              <button
                type="button"
                onClick={startEdit}
                className="inline-flex items-center gap-1 text-ink hover:underline"
              >
                <Pencil size={13} /> Edit
              </button>
              {confirmingDelete ? (
                <>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={busy}
                    className="text-red-600 hover:underline disabled:opacity-50"
                  >
                    {busy ? "Deleting…" : "Yes, delete it"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="text-muted hover:text-ink"
                  >
                    Keep it
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center gap-1 text-muted hover:text-ink"
                >
                  <Trash2 size={13} /> Delete
                </button>
              )}
            </div>
            {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
          </ReviewCard>
        )}

        {others.map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}

        {samples.map((r) => (
          <ReviewCard key={r.id} review={r} tag="Sample" />
        ))}
      </div>

      {samples.length > 0 && (
        <p className="mt-6 text-xs text-muted">
          Reviews marked “Sample” are placeholders written for this demo. They are not counted in
          the rating.
        </p>
      )}
    </section>
  );
}

// average of the real reviews only
export function RatingSummary({ reviews }) {
  if (reviews.length === 0) {
    return <p className="text-sm text-muted">No ratings yet</p>;
  }
  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  return (
    <div className="flex items-center gap-3">
      <Stars value={avg} />
      <span className="text-sm text-muted">
        {avg.toFixed(1)} ({reviews.length} review{reviews.length === 1 ? "" : "s"})
      </span>
    </div>
  );
}

function ReviewCard({ review, tag, children }) {
  return (
    <div className="min-w-0 rounded-lg border border-line bg-sand/40 p-5">
      <div className="flex items-center justify-between gap-3">
        <Stars value={review.rating} size={14} />
        {tag && (
          <span className="rounded-full border border-line bg-cream px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted">
            {tag}
          </span>
        )}
      </div>
      {/* overflow-wrap:anywhere stops one very long word from stretching the page */}
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink [overflow-wrap:anywhere]">
        “{review.text}”
      </p>
      <p className="mt-3 text-xs tracking-wide text-muted">— {review.name}</p>
      {children}
    </div>
  );
}
