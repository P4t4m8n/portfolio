"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { World } from "../lib/site";
import { setWorld, useWorld } from "./world-state";

/** Must match the --swipe duration in globals.css. */
const SWIPE_MS = 950;

export function WorldSwitcher({ js, cs }: { js: ReactNode; cs: ReactNode }) {
  const world = useWorld();
  const [hover, setHover] = useState<World | null>(null);
  const jsRef = useRef<HTMLDivElement>(null);
  const csRef = useRef<HTMLDivElement>(null);

  // Once a panel has swiped out of view, put it back at its top.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (world !== "js") jsRef.current?.scrollTo(0, 0);
      if (world !== "cs") csRef.current?.scrollTo(0, 0);
    }, SWIPE_MS);
    return () => window.clearTimeout(timer);
  }, [world]);

  const panel = (id: World, ref: React.RefObject<HTMLDivElement | null>, content: ReactNode) => (
    <div
      ref={ref}
      className={`panel panel-${id} theme-${id}${world === id ? " is-active" : ""}`}
      inert={world !== null && world !== id}
      onClick={world === null ? () => setWorld(id) : undefined}
      onPointerEnter={() => setHover(id)}
      onPointerLeave={() => setHover(null)}
    >
      {content}
    </div>
  );

  return (
    <main
      className="stage"
      data-world={world ?? "split"}
      data-hover={world === null && hover ? hover : undefined}
    >
      {panel("cs", csRef, cs)}
      {panel("js", jsRef, js)}

      <div className="amp" aria-hidden="true">
        &amp;
      </div>

      <button
        type="button"
        className="edge edge-cs theme-cs"
        tabIndex={world === "js" ? 0 : -1}
        onClick={() => setWorld("cs")}
      >
        C# world →
      </button>
      <button
        type="button"
        className="edge edge-js theme-js"
        tabIndex={world === "cs" ? 0 : -1}
        onClick={() => setWorld("js")}
      >
        ← JS world
      </button>
    </main>
  );
}
