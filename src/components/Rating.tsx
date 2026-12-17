"use client";

import { useState } from "react";
import { RATINGS } from "@/lib/cookLogs/cookLogForm";

type InputProps = { defaultValue: number | null; error?: string };

/** 별점 고르기. 매기지 않아도 되고, 매긴 것을 다시 비울 수도 있다. */
export function RatingInput({ defaultValue, error }: InputProps) {
  const [rating, setRating] = useState(defaultValue);

  return (
    <fieldset>
      <legend className="font-medium">
        별점 <span className="text-sm font-normal text-muted">선택</span>
      </legend>
      <div className="-ml-2 flex h-12 items-center">
        {RATINGS.map((value) => (
          <label
            key={value}
            className="grid size-11 cursor-pointer place-items-center rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-leaf"
          >
            <input
              type="radio"
              name="rating"
              value={value}
              checked={rating === value}
              onChange={() => setRating(value)}
              className="sr-only"
            />
            <Star isFilled={rating !== null && value <= rating} className="size-7" />
            <span className="sr-only">{value}점</span>
          </label>
        ))}
        {rating !== null && (
          <button
            type="button"
            onClick={() => setRating(null)}
            aria-label="별점 비우기"
            className="ml-1 h-10 rounded-lg px-2.5 text-sm whitespace-nowrap text-muted hover:bg-ice hover:text-ink"
          >
            비우기
          </button>
        )}
      </div>
      <p role="alert" className="text-sm text-soon empty:hidden">
        {error}
      </p>
    </fieldset>
  );
}

export function RatingStars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`별점 5점 중 ${rating}점`} className="flex">
      {RATINGS.map((value) => (
        <Star key={value} isFilled={value <= rating} className="size-4.5" />
      ))}
    </span>
  );
}

function Star({ isFilled, className }: { isFilled: boolean; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`stroke-[1.5] ${isFilled ? "fill-leaf stroke-leaf" : "fill-none stroke-muted"} ${className}`}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8Z" />
    </svg>
  );
}
