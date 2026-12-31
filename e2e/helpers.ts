import { expect, type Locator, type Page } from "@playwright/test";
import { apps, worlds, type App, type World } from "../lib/site";

const HASH: Record<World, string> = { js: "#js", cs: "#csharp" };

/** The apps a world shows, in the order they appear on the page. */
export function appsIn(world: World): App[] {
  return apps.filter((app) => app.worlds.includes(world));
}

/** The screenshots an app shows in a world. */
export function shotsIn(app: App, world: World) {
  return (app.screenshots ?? []).filter((shot) => !shot.worlds || shot.worlds.includes(world));
}

/** The first app in a world whose carousel has at least `min` screenshots. */
export function appWithGallery(world: World, min = 2): App {
  const app = appsIn(world).find((a) => shotsIn(a, world).length >= min);
  if (!app) throw new Error(`No app with ${min}+ screenshots in the ${world} world`);
  return app;
}

/** Opens the site directly in a world and returns that world's panel. */
export async function openWorld(page: Page, world: World): Promise<Locator> {
  await page.goto(`/${HASH[world]}`);
  await expect(page.locator(".stage")).toHaveAttribute("data-world", world);
  const panel = page.locator(`.panel-${world}`);
  await expect(panel).toContainClass("is-active");
  return panel;
}

/** The card of one app inside a world's panel. */
export function appCard(panel: Locator, name: string): Locator {
  return panel.locator("article").filter({
    has: panel.page().getByRole("heading", { level: 3, name, exact: true }),
  });
}

export { apps, worlds, HASH };
