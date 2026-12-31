"use client";

import type { MouseEvent } from "react";
import type { World } from "../lib/site";
import { setWorld } from "./world-state";

const SECTIONS = [
  { id: "about", label: "About" },
  { id: "apps", label: "Apps" },
  { id: "github", label: "GitHub" },
  { id: "contact", label: "Contact" },
];

function scrollToSection(event: MouseEvent<HTMLButtonElement>, id: string) {
  event.currentTarget
    .closest(".panel")
    ?.querySelector(`[data-section="${id}"]`)
    ?.scrollIntoView({ behavior: "smooth" });
}

export function WorldNav({ world, name }: { world: World; name: string }) {
  return (
    <header className="nav">
      <button
        type="button"
        className="font-mono text-sm font-bold"
        onClick={() => setWorld(null)}
        aria-label="Back to the split screen"
      >
        {world === "js" ? `<${name} />` : `${name}.cs`}
      </button>

      <nav className="hidden gap-6 md:flex" aria-label="Sections">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className="nav-link"
            onClick={(e) => scrollToSection(e, s.id)}
          >
            {s.label}
          </button>
        ))}
      </nav>

      <div className="toggle" role="group" aria-label="Switch world">
        <button type="button" aria-pressed={world === "js"} onClick={() => setWorld("js")}>
          JS
        </button>
        <button type="button" aria-pressed={world === "cs"} onClick={() => setWorld("cs")}>
          C#
        </button>
      </div>
    </header>
  );
}
