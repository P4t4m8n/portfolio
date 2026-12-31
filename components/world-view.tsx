import Image from "next/image";
import type { GithubData } from "../lib/github";
import { apps, site, worlds, type App, type World } from "../lib/site";
import { AppGallery } from "./app-gallery";
import { GithubActivity } from "./github-activity";
import { WorldNav } from "./world-nav";

function SectionHead({ world, index, title }: { world: World; index: string; title: string }) {
  return (
    <div className="reveal mb-10">
      <p className="font-mono text-sm text-muted">
        {world === "js" ? "//" : "///"} {index}
      </p>
      <h2 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">{title}</h2>
    </div>
  );
}

function AppCard({ app, world }: { app: App; world: World }) {
  // An app in both worlds can show a different side in each: frontend in JS, backend in C#.
  const shots = (app.screenshots ?? []).filter((shot) => !shot.worlds || shot.worlds.includes(world));
  const description = typeof app.description === "string" ? app.description : app.description[world];
  const tags = Array.isArray(app.tags) ? app.tags : app.tags[world];

  return (
    <article className="card reveal flex flex-col overflow-hidden">
      {shots.length > 0 ? (
        <AppGallery name={app.name} shots={shots.map(({ src, label }) => ({ src, label }))} />
      ) : (
        <div className="preview">
          {app.image ? (
            <Image
              src={app.image}
              alt={`Screenshot of ${app.name}`}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-top"
            />
          ) : (
            <span aria-hidden="true">{app.name.charAt(0)}</span>
          )}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="text-xl font-bold">{app.name}</h3>
        <p className="text-muted">{description}</p>
        <ul className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag} className="chip">
              {tag}
            </li>
          ))}
        </ul>
        {(app.liveUrl || app.repoUrl) && (
          <div className="mt-auto flex gap-5 pt-2 font-mono text-sm">
            {app.liveUrl && (
              <a href={app.liveUrl} target="_blank" rel="noopener noreferrer" className="link">
                Live ↗
              </a>
            )}
            {app.repoUrl && (
              <a href={app.repoUrl} target="_blank" rel="noopener noreferrer" className="link">
                Code ↗
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export function WorldView({ world, github }: { world: World; github: GithubData | null }) {
  const w = worlds[world];
  const worldApps = apps.filter((app) => app.worlds.includes(world));

  const contact = [
    site.email && { label: "Email", href: `mailto:${site.email}` },
    site.githubUsername && { label: "GitHub", href: `https://github.com/${site.githubUsername}` },
    site.linkedin && { label: "LinkedIn", href: site.linkedin },
  ].filter((link): link is { label: string; href: string } => Boolean(link));

  const teaser = (
    <div className="teaser">
      <p className="font-mono text-sm text-muted">{w.kicker}</p>
      <p className="mt-5 text-xs font-bold tracking-[0.2em] uppercase sm:text-sm">
        {site.name} · {site.role}
      </p>
      <h1 className="mt-3 text-3xl leading-[1.05] font-black tracking-tight sm:text-5xl xl:text-6xl">
        {w.headline} <span className="mark">{w.name}</span>
      </h1>
      <button type="button" className="btn split-only mt-7">
        {w.enter}
      </button>
    </div>
  );

  const detail = (
    <div className="detail" aria-hidden="true">
      <div className="code">
        <div className="code-bar">
          <i />
          <i />
          <i />
          <span>{w.snippetTitle}</span>
        </div>
        <pre>{w.snippet}</pre>
      </div>
    </div>
  );

  return (
    <>
      <WorldNav world={world} name={site.name} />

      <section className="hero">
        <span className="glyph" aria-hidden="true">
          {w.glyph}
        </span>
        {world === "js" ? (
          <>
            {teaser}
            {detail}
          </>
        ) : (
          <>
            {detail}
            {teaser}
          </>
        )}
      </section>

      <section data-section="about" className="section">
        <SectionHead world={world} index="01" title="About" />
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <p className="reveal text-lg leading-relaxed sm:text-xl">{w.about}</p>
          <div className="grid gap-4">
            {w.skills.map((group) => (
              <div key={group.group} className="card reveal p-5">
                <h3 className="mb-3 font-mono text-xs text-muted">{group.group}</h3>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li key={item} className="chip">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section data-section="apps" className="section">
        <SectionHead world={world} index="02" title="Apps" />
        <div className="grid gap-6 md:grid-cols-2">
          {worldApps.map((app) => (
            <AppCard key={app.name} app={app} world={world} />
          ))}
        </div>
      </section>

      <section data-section="github" className="section">
        <SectionHead world={world} index="03" title="GitHub activity" />
        <GithubActivity data={github} world={world} />
      </section>

      <section data-section="contact" className="section pb-32">
        <SectionHead world={world} index="04" title="Let's build something" />
        {contact.length > 0 ? (
          <div className="reveal flex flex-wrap gap-4">
            {contact.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="btn">
                {link.label}
              </a>
            ))}
            {site.cv && (
              <a href={site.cv} download className="btn">
                Download CV
              </a>
            )}
          </div>
        ) : (
          <p className="reveal font-mono text-sm text-muted">
            Contact buttons appear here once email, githubUsername or linkedin is set in lib/site.ts.
          </p>
        )}
      </section>
    </>
  );
}
