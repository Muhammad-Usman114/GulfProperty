"use client";

/** Favourite toggle for the property detail page (Day 3). */

import { useSaved } from "@/components/SavedProvider";

export default function SaveButton({ propertyId }: { propertyId: number }) {
  const { isSaved, toggle } = useSaved();
  const saved = isSaved(propertyId);

  return (
    <button
      type="button"
      onClick={() => toggle(propertyId)}
      className={saved ? "btn" : "btn btn-outline"}
      style={{ width: "100%", textAlign: "center" }}
      aria-pressed={saved}
    >
      {saved ? "♥ Saved" : "♡ Save this property"}
    </button>
  );
}
