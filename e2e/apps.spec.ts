import { expect, test } from "@playwright/test";
import { appCard, apps, appsIn, appWithGallery, openWorld, shotsIn } from "./helpers";

for (const world of ["js", "cs"] as const) {
  test.describe(`apps in the ${world} world`, () => {
    test("lists exactly this world's apps, in order", async ({ page }) => {
      const panel = await openWorld(page, world);

      await expect(panel.locator('[data-section="apps"] article h3')).toHaveText(
        appsIn(world).map((app) => app.name),
      );
    });

    test("each card shows this world's description, tags and links", async ({ page }) => {
      const panel = await openWorld(page, world);

      for (const app of appsIn(world)) {
        const card = appCard(panel, app.name);
        const description = typeof app.description === "string" ? app.description : app.description[world];
        const tags = Array.isArray(app.tags) ? app.tags : app.tags[world];

        await expect(card.getByText(description)).toBeVisible();
        await expect(card.locator(".chip")).toHaveText(tags);

        const live = card.getByRole("link", { name: /Live/ });
        const code = card.getByRole("link", { name: /Code/ });
        if (app.liveUrl) {
          await expect(live).toHaveAttribute("href", app.liveUrl);
          await expect(live).toHaveAttribute("target", "_blank");
        } else {
          await expect(live).toHaveCount(0);
        }
        if (app.repoUrl) {
          await expect(code).toHaveAttribute("href", app.repoUrl);
        } else {
          await expect(code).toHaveCount(0);
        }
      }
    });

    test("each carousel holds only this world's screenshots", async ({ page }) => {
      const panel = await openWorld(page, world);

      for (const app of appsIn(world)) {
        const shots = shotsIn(app, world);
        if (shots.length < 2) continue;
        const card = appCard(panel, app.name);

        await expect(card.locator(".gallery-thumbs button")).toHaveCount(shots.length);
        for (const shot of shots) {
          await expect(card.getByRole("button", { name: `Show ${shot.label}`, exact: true })).toHaveCount(1);
        }
      }
    });
  });
}

test("an app in both worlds shows a different side in each", async ({ page }) => {
  const shared = apps.find((app) => app.worlds.length === 2 && !Array.isArray(app.tags));
  test.skip(!shared, "No app with separate frontend and backend sides");
  const tags = shared!.tags as Record<"js" | "cs", string[]>;

  const js = await openWorld(page, "js");
  await expect(appCard(js, shared!.name).locator(".chip")).toHaveText(tags.js);

  const cs = await openWorld(page, "cs");
  await expect(appCard(cs, shared!.name).locator(".chip")).toHaveText(tags.cs);
});

test("every screenshot file exists", async ({ request }) => {
  const sources = [...new Set(apps.flatMap((app) => (app.screenshots ?? []).map((shot) => shot.src)))];
  expect(sources.length).toBeGreaterThan(0);

  for (const src of sources) {
    const response = await request.get(src);
    expect(response.status(), src).toBe(200);
    expect(response.headers()["content-type"], src).toContain("image/");
  }
});

test.describe("screenshot carousel", () => {
  const world = "js";
  const app = appWithGallery(world, 3);
  const shots = shotsIn(app, world);
  const caption = (i: number) => `${shots[i].label} · ${i + 1}/${shots.length}`;

  test("a thumbnail click changes the preview", async ({ page }) => {
    const card = appCard(await openWorld(page, world), app.name);
    const stage = card.locator(".gallery-stage");

    await expect(stage.locator(".gallery-caption")).toHaveText(caption(0));

    await card.getByRole("button", { name: `Show ${shots[2].label}`, exact: true }).click();

    await expect(stage.locator(".gallery-caption")).toHaveText(caption(2));
    await expect(stage.getByRole("img")).toHaveAttribute("alt", `${app.name}: ${shots[2].label}`);
    await expect(card.locator(".gallery-thumbs button.is-current")).toHaveAccessibleName(`Show ${shots[2].label}`);
  });

  test("the arrows step through the screenshots and wrap around", async ({ page }) => {
    const card = appCard(await openWorld(page, world), app.name);
    const stage = card.locator(".gallery-stage");
    const captionText = stage.locator(".gallery-caption");

    await stage.getByRole("button", { name: "Next screenshot" }).click();
    await expect(captionText).toHaveText(caption(1));

    await stage.getByRole("button", { name: "Previous screenshot" }).click();
    await expect(captionText).toHaveText(caption(0));

    await stage.getByRole("button", { name: "Previous screenshot" }).click();
    await expect(captionText).toHaveText(caption(shots.length - 1));
  });

  test("full screen opens a modal whose image fits the screen", async ({ page }) => {
    const card = appCard(await openWorld(page, world), app.name);
    const dialog = card.getByRole("dialog");

    await card.getByRole("button", { name: /Full screen/ }).click();
    await expect(dialog).toBeVisible();

    const image = dialog.getByRole("img");
    await expect(image).toHaveAttribute("alt", `${app.name}: ${shots[0].label}`);
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);

    const box = (await image.boundingBox())!;
    const viewport = page.viewportSize()!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1);
  });

  test("the modal follows the arrow keys and closes with Escape and the close button", async ({ page }) => {
    const card = appCard(await openWorld(page, world), app.name);
    const dialog = card.getByRole("dialog");

    await card.getByRole("button", { name: `Open ${shots[0].label} full screen` }).click();
    await expect(dialog).toBeVisible();

    await page.keyboard.press("ArrowRight");
    await expect(dialog.locator(".gallery-caption")).toHaveText(caption(1));
    await page.keyboard.press("ArrowLeft");
    await expect(dialog.locator(".gallery-caption")).toHaveText(caption(0));

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await card.getByRole("button", { name: /Full screen/ }).click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
  });
});
