/**
 * All the content of the site lives here.
 * Edit this file to change your name, links, skills and apps.
 */

export type World = "js" | "cs";

export const site = {
  name: "Eran",
  role: "Fullstack Developer",
  /** Your GitHub username. The GitHub section stays empty until this is set. */
  githubUsername: "",
  /** Optional contact links. Leave a value empty to hide its button. */
  email: "",
  linkedin: "",
};

export type SkillGroup = { group: string; items: string[] };

export type WorldContent = {
  name: string;
  glyph: string;
  kicker: string;
  headline: string;
  enter: string;
  about: string;
  skills: SkillGroup[];
  snippetTitle: string;
  snippet: string;
  /** GitHub repository languages that belong to this world. */
  languages: string[];
};

export const worlds: Record<World, WorldContent> = {
  js: {
    name: "JavaScript",
    glyph: "JS",
    kicker: "// world 01: the playful side",
    headline: "I build fast, friendly products with",
    enter: "Enter the JS world",
    about:
      "On the JavaScript side I work across the whole stack: React and Next.js in the browser, Node.js on the server, and TypeScript holding it all together. I like interfaces that feel quick and clear, and code that the next developer can read.",
    skills: [
      { group: "Languages", items: ["JavaScript", "TypeScript", "HTML", "CSS"] },
      { group: "Frontend", items: ["React", "Next.js", "Tailwind CSS"] },
      { group: "Backend", items: ["Node.js", "Express", "REST APIs"] },
    ],
    snippetTitle: "eran.ts",
    snippet: `const eran = {
  role: "Fullstack Developer",
  stack: ["TypeScript", "React", "Next.js", "Node.js"],
  ships: () => "fast, friendly products",
};

export default eran;`,
    languages: ["JavaScript", "TypeScript", "HTML", "CSS", "Vue", "Svelte"],
  },
  cs: {
    name: "C#",
    glyph: "C#",
    kicker: "/// world 02: the structured side",
    headline: "I build solid, well-typed backends with",
    enter: "Enter the C# world",
    about:
      "On the C# side I build the parts that have to be right: APIs, business logic and data access on .NET. I care about clear architecture, strong typing and services that stay easy to change as they grow.",
    skills: [
      { group: "Platform", items: ["C#", ".NET", "LINQ"] },
      { group: "Backend", items: ["ASP.NET Core", "Web API", "Entity Framework Core"] },
      { group: "Data", items: ["SQL Server", "REST APIs"] },
    ],
    snippetTitle: "Developer.cs",
    snippet: `public sealed record Developer(
    string Name = "Eran",
    string Role = "Fullstack Developer")
{
    public string[] Stack =>
        ["C#", ".NET", "ASP.NET Core", "EF Core"];
}`,
    languages: ["C#", "F#", "ASP.NET"],
  },
};

export type App = {
  name: string;
  /** One text for every world, or a separate one per world (frontend vs backend). */
  description: string | Record<World, string>;
  /** One tag list for every world, or a separate one per world (frontend vs backend stack). */
  tags: string[] | Record<World, string[]>;
  /** Which world(s) the app is shown in. */
  worlds: World[];
  liveUrl?: string;
  repoUrl?: string;
  /** Screenshot path inside /public, for example "/apps/my-app.png". */
  image?: string;
  /**
   * Screenshots shown as a carousel instead of the single image.
   * A screenshot with `worlds` is shown only in those worlds.
   */
  screenshots?: { src: string; label: string; worlds?: World[] }[];
};

/** Placeholder apps. Replace them with your real ones. */
export const apps: App[] = [
  {
    name: "Budget Buddy",
    description:
      "A personal finance app: track income and spending by category, set monthly and per-category budgets, follow savings goals and investments, and keep a wishlist. Transactions can be imported from a bank spreadsheet, and the dashboard charts where the money goes.",
    tags: ["Next.js", "React", "TypeScript", "MUI", "Prisma", "PostgreSQL"],
    worlds: ["js"],
    liveUrl: "https://www.budget-buddy.dev/",
    repoUrl: "https://github.com/P4t4m8n/budget-buddy",
    screenshots: [
      { src: "/apps/budget-buddy/dashboard.png", label: "Dashboard" },
      { src: "/apps/budget-buddy/dashboard-2.png", label: "Dashboard charts" },
      { src: "/apps/budget-buddy/transactions.png", label: "Transactions" },
      { src: "/apps/budget-buddy/budget.png", label: "Budget" },
      { src: "/apps/budget-buddy/savings.png", label: "Savings and investments" },
      { src: "/apps/budget-buddy/wishlist.png", label: "Wishlist" },
      { src: "/apps/budget-buddy/categories.png", label: "Categories" },
    ],
  },
  {
    name: "Bite Buddy",
    description:
      "A mobile-first nutrition tracker in Hebrew, laid out right to left. Search a product database or scan a barcode with the camera, log what you eat by meal, build reusable meals, and follow daily goals and weekly calorie and macro charts.",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Prisma", "PostgreSQL", "Better Auth"],
    worlds: ["js"],
    liveUrl: "https://bite-buddy-seven.vercel.app/",
    repoUrl: "https://github.com/P4t4m8n/bite-buddy",
    screenshots: [
      { src: "/apps/bite-buddy/today.png", label: "Daily diary and goals" },
      { src: "/apps/bite-buddy/stats.png", label: "Weekly summary" },
      { src: "/apps/bite-buddy/stats-2.png", label: "Macro charts" },
      { src: "/apps/bite-buddy/food.png", label: "Product details" },
      { src: "/apps/bite-buddy/search.png", label: "Product search" },
      { src: "/apps/bite-buddy/meals.png", label: "Saved meals" },
    ],
  },
  {
    name: "Secura",
    description: {
      js: "The Angular frontend of a password manager. Every entry is encrypted in the browser with a key derived from your master password, so the server only ever sees ciphertext. Includes a password generator, a safety dashboard that scores your vault, and a recovery key.",
      cs: "The ASP.NET Core API behind a password manager. It handles cookie-based JWT auth, master-password setup and recovery, and encrypted entry storage in PostgreSQL through Dapper. It only ever stores ciphertext, and is covered by unit and integration tests.",
    },
    tags: {
      js: ["Angular", "TypeScript", "RxJS", "Web Crypto API"],
      cs: ["C#", "ASP.NET Core", "Dapper", "PostgreSQL", "JWT", "Swagger"],
    },
    worlds: ["js", "cs"],
    liveUrl: "https://password-manager-five-sepia.vercel.app/",
    repoUrl: "https://github.com/P4t4m8n/password-manager",
    screenshots: [
      { src: "/apps/secura/swagger.png", label: "API: auth and master password", worlds: ["cs"] },
      { src: "/apps/secura/swagger-2.png", label: "API: entries, user and settings", worlds: ["cs"] },
      { src: "/apps/secura/entries-dark.png", label: "Entries, dark theme", worlds: ["js"] },
      { src: "/apps/secura/safety.png", label: "Safety dashboard", worlds: ["js"] },
      { src: "/apps/secura/generator.png", label: "Password generator", worlds: ["js"] },
      { src: "/apps/secura/entry-details.png", label: "Entry details", worlds: ["js"] },
      { src: "/apps/secura/entries.png", label: "Entries, light theme", worlds: ["js"] },
      { src: "/apps/secura/signin.png", label: "Sign-in", worlds: ["js"] },
    ],
  },
  {
    name: "Your C# app",
    description:
      "Placeholder. Add a screenshot, a live link and a repository link in lib/site.ts.",
    tags: ["C#", ".NET", "Entity Framework Core"],
    worlds: ["cs"],
  },
];
