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
  description: string;
  tags: string[];
  /** Which world(s) the app is shown in. */
  worlds: World[];
  liveUrl?: string;
  repoUrl?: string;
  /** Screenshot path inside /public, for example "/apps/my-app.png". */
  image?: string;
};

/** Placeholder apps. Replace them with your real ones. */
export const apps: App[] = [
  {
    name: "Your fullstack app",
    description:
      "Placeholder. Describe what the app does and what you built. An app that uses both stacks can appear in both worlds.",
    tags: ["Next.js", "ASP.NET Core", "SQL Server"],
    worlds: ["js", "cs"],
  },
  {
    name: "Your JavaScript app",
    description:
      "Placeholder. Add a screenshot, a live link and a repository link in lib/site.ts.",
    tags: ["React", "TypeScript", "Node.js"],
    worlds: ["js"],
  },
  {
    name: "Your C# app",
    description:
      "Placeholder. Add a screenshot, a live link and a repository link in lib/site.ts.",
    tags: ["C#", ".NET", "Entity Framework Core"],
    worlds: ["cs"],
  },
];
