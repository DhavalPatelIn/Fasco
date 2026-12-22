"use client";

import { Fragment } from "react";
import { useNow } from "@/lib/use-now";

type Labels = [string, string, string, string];

const split = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
};

/** Shows nothing once the date has passed. `end` without a time zone is read as UTC. */
export function Countdown({ end, heading, labels, compact }: { end: string; heading?: string; labels: Labels; compact?: boolean }) {
  const now = useNow();
  const iso = end.replace(" ", "T");
  const target = Date.parse(/(z|[+-]\d\d:?\d\d)$/i.test(iso) ? iso : `${iso}Z`);
  if (!Number.isFinite(target) || (now !== null && target <= now)) return null;
  const parts = now === null ? null : split(target - now);

  const digits = (index: number) => (parts ? String(parts[index]).padStart(2, "0") : "--");

  if (compact) {
    return (
      <div className="sale-countdown">
        <span className="sale-countdown__label">{heading}</span>
        <span role="timer" className="sale-countdown__time tabular-nums">
          {labels.map((label, index) => (
            <Fragment key={label}>
              {index > 0 && <span aria-hidden="true">:</span>}
              <span className="countdown__num">
                {digits(index)}
                <span className="sr-only"> {label}</span>
              </span>
            </Fragment>
          ))}
        </span>
      </div>
    );
  }
  return (
    <div className="countdown">
      {heading && <p className="countdown__title">{heading}</p>}
      <div role="timer" className="countdown__units">
        {labels.map((label, index) => (
          <div key={label} className="countdown__unit">
            <span className="countdown__num">{digits(index)}</span>
            <span className="countdown__label">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function DeliveryDates({ min, max }: { min: number; max: number }) {
  const now = useNow();
  if (now === null) return <span>{min} to {max} days</span>;
  const date = (days: number) => day.format(new Date(now + days * 86400000));
  return (
    <span>
      {date(min)} - {date(max)}
    </span>
  );
}
