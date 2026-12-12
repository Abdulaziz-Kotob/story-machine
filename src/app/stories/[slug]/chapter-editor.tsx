"use client";

import { useLayoutEffect, useRef } from "react";

// The text side of a chapter (the right-hand page of a spread). The text is sized
// to fill the page without a scroll bar.
export default function ChapterText({ text }: { text: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const el = textRef.current;
    if (!box || !el) return;
    const fit = () => {
      let lo = 8;
      let hi = 44;
      for (let i = 0; i < 14; i++) {
        const mid = (lo + hi) / 2;
        el.style.fontSize = `${mid}px`;
        if (box.scrollHeight <= box.clientHeight) lo = mid;
        else hi = mid;
      }
      el.style.fontSize = `${lo}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [text]);

  return (
    <div className="book-txt">
      <div ref={boxRef} className="book-txt-body">
        <p ref={textRef} className="book-txt-p">
          {text}
        </p>
      </div>
    </div>
  );
}
