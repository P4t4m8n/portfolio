import { useSyncExternalStore } from "react";
import type { World } from "../lib/site";

/**
 * The open world is stored in the URL hash, so a link such as /#csharp
 * opens the site directly in that world.
 */
const HASH: Record<World, string> = { js: "#js", cs: "#csharp" };

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function read(): World | null {
  const hash = window.location.hash;
  if (hash === HASH.js) return "js";
  if (hash === HASH.cs) return "cs";
  return null;
}

/** The open world, or null while the split screen is showing. */
export function useWorld(): World | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function setWorld(world: World | null) {
  const { pathname, search } = window.location;
  window.history.replaceState(null, "", pathname + search + (world ? HASH[world] : ""));
  window.dispatchEvent(new Event("hashchange"));
}
