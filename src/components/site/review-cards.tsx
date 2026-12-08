"use client";

import { useEffect, useState } from "react";
import { Star } from "@/components/icons";
import { Reveal } from "@/components/reveal";

type Review = {
  quote: string;
  name: string;
  source: string;
};

function randomReviews(reviews: Review[]) {
  return [...reviews].sort(() => Math.random() - 0.5).slice(0, 3);
}

export function ReviewCards({ reviews }: { reviews: Review[] }) {
  const [displayedReviews, setDisplayedReviews] = useState(() => reviews.slice(0, 3));

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDisplayedReviews(randomReviews(reviews));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [reviews]);

  return (
    <>
      {displayedReviews.map((review, index) => (
        <Reveal key={review.name} delay={index * 80}>
          <figure className="flex h-full flex-col rounded-2xl border border-line bg-cream p-6">
            <div className="flex gap-0.5 text-flame">
              {Array.from({ length: 5 }).map((_, star) => (
                <Star key={star} className="size-3.5" />
              ))}
            </div>
            <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed">
              “{review.quote}”
            </blockquote>
            <figcaption className="mt-5 flex items-center justify-between border-t border-line pt-4">
              <span className="text-xs font-extrabold uppercase tracking-[0.1em]">
                {review.name}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-muted">
                {review.source}
              </span>
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </>
  );
}
