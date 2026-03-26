"use client";

import type { RatingValue } from "@/types/movie";

const RATING_STEPS: RatingValue[] = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

function getStarFill(value: number, starIndex: number) {
  const starStart = starIndex;
  const remaining = value - starStart;

  if (remaining >= 1) {
    return 100;
  }

  if (remaining >= 0.5) {
    return 50;
  }

  return 0;
}

export function StarRating({
  value,
  onChange,
  disabled = false,
  title,
}: {
  value: RatingValue | null;
  onChange: (value: RatingValue) => void;
  disabled?: boolean;
  title: string;
}) {
  const displayValue = value ?? 0;

  return (
    <div className={disabled ? "star-rating star-rating--disabled" : "star-rating"} aria-label={`${title} 평점`}>
      <div className="star-rating__visual" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((starIndex) => (
          <span key={starIndex} className="star-rating__slot">
            <span className="star-rating__star star-rating__star--base">★</span>
            <span
              className="star-rating__star star-rating__star--fill"
              style={{ width: `${getStarFill(displayValue, starIndex)}%` }}
            >
              ★
            </span>
          </span>
        ))}
      </div>
      <div className="star-rating__actions">
        {RATING_STEPS.map((step) => (
          <button
            key={step}
            type="button"
            className="star-rating__action"
            onClick={() => onChange(step)}
            disabled={disabled}
            aria-label={`${step}점`}
          />
        ))}
      </div>
      <span className="star-rating__value">{value ? `${value.toFixed(1)}점` : "미평가"}</span>
    </div>
  );
}
