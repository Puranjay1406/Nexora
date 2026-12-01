import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase";

export const MAX_REVIEW_LENGTH = 500;

// One review per user per product, stored at products/{slug}/reviews/{uid}.
// Using the user's id as the document id is what makes it "one each":
// posting again overwrites the same document.
const reviewsRef = (slug) => collection(db, "products", slug, "reviews");
const reviewRef = (slug, uid) => doc(db, "products", slug, "reviews", uid);

// read a product's reviews, newest first
export async function fetchReviews(slug) {
  const snap = await getDocs(query(reviewsRef(slug), orderBy("updatedAt", "desc"), limit(50)));
  return snap.docs.map((d) => {
    const data = d.data();
    return { id: d.id, name: data.name, rating: data.rating, text: data.text };
  });
}

// create or replace the signed-in user's review
export async function saveReview(slug, uid, { name, rating, text }) {
  await setDoc(reviewRef(slug, uid), { name, rating, text, updatedAt: serverTimestamp() });
}

// remove the signed-in user's review
export async function deleteReview(slug, uid) {
  await deleteDoc(reviewRef(slug, uid));
}
