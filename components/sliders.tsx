"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

function Arrows({ className = "", onMove, atStart, atEnd }: { className?: string; onMove: (step: 1 | -1) => void; atStart?: boolean; atEnd?: boolean }) {
  return (
    <div className={`slider-arrows ${className}`}>
      <button type="button" className="slider-arrow slider-arrow--prev" onClick={() => onMove(-1)} disabled={atStart} aria-label="Previous" />
      <button type="button" className="slider-arrow slider-arrow--next" onClick={() => onMove(1)} disabled={atEnd} aria-label="Next" />
    </div>
  );
}

function Dots({ count, active, onSelect, className = "" }: { count: number; active: number; onSelect: (index: number) => void; className?: string }) {
  return (
    <div className={`slider-dots ${className}`}>
      {Array.from({ length: count }, (_, index) => (
        <button key={index} type="button" className={`slider-dot ${index === active ? "is-active" : ""}`} aria-label={`Slide ${index + 1} of ${count}`} aria-current={index === active} onClick={() => onSelect(index)} />
      ))}
    </div>
  );
}

/** Drag sideways with a finger or the mouse. */
function useSwipe(onMove: (step: 1 | -1) => void) {
  const start = useRef<number | null>(null);
  return {
    onPointerDown: (event: PointerEvent) => {
      start.current = event.clientX;
    },
    onPointerUp: (event: PointerEvent) => {
      const moved = start.current === null ? 0 : event.clientX - start.current;
      start.current = null;
      if (Math.abs(moved) > 40) onMove(moved < 0 ? 1 : -1);
    },
    onPointerCancel: () => {
      start.current = null;
    },
    onDragStart: (event: React.DragEvent) => event.preventDefault(),
  };
}

const MOVE_MS = 520;

/** Endless: three sets of the slides stand in a row, and after each move the view returns to the middle set unseen. */
export function DealSlider({ slides, label }: { slides: ReactNode[]; label: string }) {
  const count = slides.length;
  const [state, setState] = useState({ position: count, jumping: false });
  const { position, jumping } = state;
  const active = position % count;
  const move = (step: number) =>
    setState((now) => {
      const next = now.position + step;
      return next < 1 || next > count * 3 - 2 ? now : { position: next, jumping: false };
    });
  const swipe = useSwipe(move);

  useEffect(() => {
    if (position >= count && position < count * 2) return;
    const timer = setTimeout(() => setState({ position: (position % count) + count, jumping: true }), MOVE_MS);
    return () => clearTimeout(timer);
  }, [position, count]);

  return (
    <div className="deal__slider" role="group" aria-roledescription="carousel" aria-label={label}>
      <div className="deal-viewport" {...swipe}>
        <div className={`deal-track ${jumping ? "is-jumping" : ""}`} style={{ "--pos": position }}>
          {[0, 1, 2].flatMap((set) =>
            slides.map((slide, index) => {
              const place = set * count + index;
              return (
                <div key={place} className={`deal-slide ${place === position ? "is-active" : ""}`} aria-hidden={place !== position}>
                  {slide}
                </div>
              );
            }),
          )}
        </div>
      </div>
      {count > 1 && (
        <div className="slider-controls deal__controls">
          <Arrows onMove={move} />
          <Dots count={count} active={active} onSelect={(index) => move(index - active)} />
        </div>
      )}
    </div>
  );
}

export function TestimonialSlider({ cards }: { cards: ReactNode[] }) {
  const [active, setActive] = useState(cards.length > 2 ? 1 : 0);
  const move = (step: number) => setActive((now) => Math.min(cards.length - 1, Math.max(0, now + step)));
  const swipe = useSwipe(move);
  return (
    <div className="testimonials" role="group" aria-roledescription="carousel" aria-label="Testimonials">
      <div className="testimonials__stage" {...swipe}>
        {cards.map((card, index) => (
          <div key={index} data-active={index === active} data-far={Math.abs(index - active) > 1} aria-hidden={index !== active} style={{ "--offset": index - active }}>
            {card}
          </div>
        ))}
      </div>
      {cards.length > 1 && <Arrows className="testimonials__arrows" onMove={move} atStart={active === 0} atEnd={active === cards.length - 1} />}
    </div>
  );
}

export function FeaturedSlider({ slides }: { slides: ReactNode[] }) {
  const [active, setActive] = useState(0);
  return (
    <>
      {slides.map((slide, index) => (
        <div key={index} hidden={index !== active}>
          {slide}
        </div>
      ))}
      {slides.length > 1 && <Dots className="featured-product__dots" count={slides.length} active={active} onSelect={setActive} />}
    </>
  );
}
