"use client";

import { useEffect, useState } from "react";

export function TypingEffect({ texts }: { texts: string[] }) {
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(texts[0]?.length ?? 0);
  const [reverse, setReverse] = useState(false);

  useEffect(() => {
    const currentText = texts[index % texts.length] || "";

    if (subIndex >= currentText.length && !reverse) {
      const pauseTimeout = setTimeout(() => setReverse(true), 2000);
      return () => clearTimeout(pauseTimeout);
    }

    if (subIndex === 0 && reverse) {
      const switchTimeout = setTimeout(() => {
        setReverse(false);
        setIndex((prev) => (prev + 1) % texts.length);
      }, 100);
      return () => clearTimeout(switchTimeout);
    }

    const timeout = setTimeout(
      () => {
        setSubIndex((prev) => prev + (reverse ? -1 : 1));
      },
      reverse ? 50 : 100,
    );

    return () => clearTimeout(timeout);
  }, [subIndex, index, reverse, texts]);

  const displayed = (texts[index % texts.length] || "").substring(0, subIndex);

  return (
    <span className="inline-block min-h-[1.25em] whitespace-nowrap">
      {displayed}
      <span
        aria-hidden="true"
        className="inline-block w-[3px] h-[0.9em] bg-primary ml-1 align-middle animate-pulse"
      />
    </span>
  );
}
