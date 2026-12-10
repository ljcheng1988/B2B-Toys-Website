"use client";

import { useEffect, useRef } from "react";

export function Typewriter({ words }: { words: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = words;
      return;
    }

    let index = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (!deleting) {
        index += 1;
        el.textContent = words.slice(0, index);
        if (index >= words.length) {
          deleting = true;
          timer = setTimeout(tick, 1600);
          return;
        }
        timer = setTimeout(tick, 85);
        return;
      }
      index -= 1;
      el.textContent = words.slice(0, Math.max(index, 0));
      if (index <= 0) {
        deleting = false;
        timer = setTimeout(tick, 420);
        return;
      }
      timer = setTimeout(tick, 45);
    };

    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [words]);

  return (
    <span className="slogan-motion">
      <span className="visually-hidden">{words}</span>
      <span className="slogan-ghost" aria-hidden="true">
        {words}
      </span>
      <span className="slogan-live" aria-hidden="true">
        <span className="slogan-text" ref={ref} />
        <span className="slogan-caret" />
      </span>
    </span>
  );
}
