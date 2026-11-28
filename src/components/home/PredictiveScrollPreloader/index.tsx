"use client";

import { useEffect } from "react";

interface PredictiveScrollPreloaderProps {
  sections: {
    id: number;
    images: string[];
  }[];
}

export default function PredictiveScrollPreloader({
  sections,
}: PredictiveScrollPreloaderProps) {
  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;

    // Immediately preload above-the-fold images for section 0 & 1
    if (sections[0]?.images) {
      sections[0].images.slice(0, 4).forEach((src) => {
        if (src) {
          const img = new window.Image();
          img.src = src;
        }
      });
    }

    const observers: IntersectionObserver[] = [];

    // Set up a 600px lookahead predictive observer for each section
    sections.forEach((currSection, idx) => {
      const nextSection = sections[idx + 1];
      if (!nextSection || !nextSection.images.length) return;

      const targetEl = document.getElementById(`category-section-${currSection.id}`);
      if (!targetEl) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              // Silently stream next section's images ahead of user's scroll
              nextSection.images.forEach((src) => {
                if (src) {
                  const img = new window.Image();
                  img.src = src;
                }
              });
              observer.disconnect();
            }
          });
        },
        { rootMargin: "600px 0px" } // 600px Lookahead Margin
      );

      observer.observe(targetEl);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, [sections]);

  return null;
}
