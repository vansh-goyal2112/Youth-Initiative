"use client";

import { useState } from "react";
import Image from "next/image";
import { BookOpen } from "lucide-react";
import { findWorkshopImageByTitle } from "@/utils/workshopImageAssignment.mjs";
import { getWorkshopImage } from "@/utils/getWorkshopImage";
import { artworkIdFromPath } from "@/utils/mediaArtwork.mjs";
import styles from "./WorkshopArtwork.module.css";

// Workshop images may be local assets or URLs imported from SAIT.
// External images bypass the Next image optimizer so an unconfigured
// remote host cannot produce /_next/image 400 errors in Azure.
function imageSource(value) {
  if (typeof value !== "string" || !value.trim()) return null;

  const source = value.trim();
  if (source.startsWith("/") && !source.startsWith("//")) {
    return { src: source, unoptimized: Boolean(artworkIdFromPath(source)) };
  }

  try {
    const url = new URL(source.startsWith("//") ? `https:${source}` : source);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    // An HTTPS deployment cannot display HTTP images (mixed content).
    if (url.protocol === "http:") url.protocol = "https:";
    return { src: url.toString(), unoptimized: true };
  } catch {
    return null;
  }
}

// The same photo/placeholder is used on cards, details and the dashboard.
export default function WorkshopArtwork({
  workshop,
  sizes = "100vw",
  priority = false,
  className,
}) {
  const [failedSources, setFailedSources] = useState([]);
  const assigned = imageSource(getWorkshopImage(workshop));
  const curatedPhoto = assigned && imageSource(findWorkshopImageByTitle(workshop?.title)?.url);
  const source = [assigned, curatedPhoto].find(candidate => candidate && !failedSources.includes(candidate.src));

  if (source) {
    return (
      <Image
        key={source.src}
        src={source.src}
        alt={workshop?.title || "Youth experience"}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={source.unoptimized}
        className={className}
        onError={() => setFailedSources(previous => [...previous, source.src])}
      />
    );
  }

  return (
    <div
      className={styles.placeholder}
      role="img"
      aria-label={`Photo coming soon for ${workshop?.title || "this experience"}`}
    >
      <div className={styles.decoration} aria-hidden="true" />
      <div className={styles.icon} aria-hidden="true">
        <BookOpen size={32} strokeWidth={1.7} />
      </div>
      <span className={styles.eyebrow}>SAIT YOUTH INITIATIVES</span>
      <span className={styles.caption}>Experience photo coming soon</span>
    </div>
  );
}
