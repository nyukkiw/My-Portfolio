"use client";

import { useState } from "react";
import type { PublicComment } from "@/lib/comments";

type Labels = {
  anonymous: string;
  label: string;
  pause: string;
  play: string;
};

function Row({
  items,
  reverse,
  paused,
  format,
  anonymous,
}: {
  items: PublicComment[];
  reverse?: boolean;
  paused: boolean;
  format: (iso: string) => string;
  anonymous: string;
}) {
  // Grup kedua hanya salinan agar loop mulus; disembunyikan dari screen reader.
  const group = (dup: boolean) => (
    <ul
      aria-hidden={dup || undefined}
      className={`flex shrink-0 gap-4 pr-4 ${dup ? "marquee-dup" : ""}`}
    >
      {items.map((item) => (
        <li
          key={item.id}
          className="w-72 shrink-0 border border-border bg-card p-4"
        >
          <div className="flex items-baseline justify-between gap-3">
            <span className="truncate font-semibold">
              {item.name || anonymous}
            </span>
            <time
              dateTime={item.createdAt}
              className="shrink-0 font-mono text-xs text-muted-foreground"
            >
              {format(item.createdAt)}
            </time>
          </div>
          <p className="mt-2 line-clamp-4 whitespace-pre-line break-words text-sm text-muted-foreground">
            {item.message}
          </p>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="marquee" data-paused={paused}>
      <div className={`marquee-track ${reverse ? "marquee-reverse" : ""}`}>
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}

// Dua baris komentar yang bergeser pelan ke arah berlawanan. Berhenti saat di-hover atau lewat tombol jeda.
export function CommentMarquee({
  items,
  format,
  labels,
}: {
  items: PublicComment[];
  format: (iso: string) => string;
  labels: Labels;
}) {
  const [paused, setPaused] = useState(false);
  const top = items.filter((_, i) => i % 2 === 0);
  const bottom = items.filter((_, i) => i % 2 === 1);

  return (
    <div role="region" aria-label={labels.label} className="mt-4 space-y-4">
      <Row
        items={top}
        paused={paused}
        format={format}
        anonymous={labels.anonymous}
      />
      <Row
        items={bottom}
        reverse
        paused={paused}
        format={format}
        anonymous={labels.anonymous}
      />
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        aria-pressed={paused}
        className="font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground hover:text-foreground"
      >
        {paused ? labels.play : labels.pause}
      </button>
    </div>
  );
}
