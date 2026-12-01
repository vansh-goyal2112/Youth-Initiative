import { findWorkshopImageByTitle, resolveWorkshopImage } from "./workshopImageAssignment.mjs";

// Returns a real assigned image or null. Missing images are represented by
// a branded, accessible placeholder instead of an unrelated campus photo.
export function getWorkshopImage(workshop = {}) {
  if (!workshop || typeof workshop !== "object") return null;
  if (!workshop.image && workshop.imageStatus === "needs_image") return null;
  // Keep explicit staff uploads first. A catalogue illustration can load
  // successfully, so waiting for an image error cannot recover the real photo.
  if (workshop.imageStatus !== "custom" && !workshop.image?.startsWith?.("/api/media/artwork/")) {
    const curated = findWorkshopImageByTitle(workshop.title);
    if (curated) return curated.url;
  }
  return resolveWorkshopImage(workshop);
}
