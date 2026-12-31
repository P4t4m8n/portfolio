import type { GithubData } from "../lib/github";
import { worlds, type World } from "../lib/site";

const dayFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

function weekday(date: string) {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function GithubActivity({ data, world }: { data: GithubData | null; world: World }) {
  if (!data) {
    return (
      <div className="card reveal p-6 font-mono text-sm">
        GitHub activity appears here once <strong>githubUsername</strong> is set in lib/site.ts.
      </div>
    );
  }

  const max = Math.max(1, ...data.days.map((d) => d.count));
  const languages = worlds[world].languages;
  const worldRepos = data.repos.filter((r) => r.language && languages.includes(r.language));
  const repos = (worldRepos.length > 0 ? worldRepos : data.repos).slice(0, 4);

  const stats = [
    { label: "Public repos", value: data.publicRepos },
    { label: "Followers", value: data.followers },
    {
      label: data.source === "calendar" ? "Contributions this year" : "Recent public events",
      value: data.total,
    },
  ];

  return (
    <div className="grid gap-6">
      <dl className="grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card reveal p-4 sm:p-5">
            <dd className="text-xl font-black sm:text-4xl">{s.value.toLocaleString("en")}</dd>
            <dt className="mt-1 font-mono text-xs text-muted">{s.label}</dt>
          </div>
        ))}
      </dl>

      <div className="card reveal p-5">
        <div className="mb-4 flex items-baseline justify-between gap-4 font-mono text-xs text-muted">
          <span>
            {data.source === "calendar" ? "Contributions, last 12 months" : "Public activity, last 13 weeks"}
          </span>
          <a href={data.url} target="_blank" rel="noopener noreferrer" className="link">
            @{data.login} ↗
          </a>
        </div>
        <div className="overflow-x-auto pb-1">
          <ol className="heatmap" data-size={data.source === "events" ? "large" : undefined} aria-label="Activity per day">
            {data.days.map((d, i) => (
              <li
                key={d.date}
                className="heat"
                data-level={d.count === 0 ? 0 : Math.ceil((d.count / max) * 4)}
                style={i === 0 ? { gridRowStart: weekday(d.date) + 1 } : undefined}
                title={`${d.count} on ${dayFormat.format(new Date(`${d.date}T00:00:00Z`))}`}
              />
            ))}
          </ol>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card reveal p-5">
          <h3 className="mb-4 font-mono text-xs text-muted">Latest activity</h3>
          {data.activity.length === 0 ? (
            <p className="text-sm text-muted">No recent public activity.</p>
          ) : (
            <ul className="grid gap-3 text-sm">
              {data.activity.map((a) => (
                <li key={a.id} className="flex items-baseline justify-between gap-4">
                  <span className="min-w-0 break-words">
                    {a.text}{" "}
                    <a href={a.repoUrl} target="_blank" rel="noopener noreferrer" className="link">
                      {a.repo}
                    </a>
                  </span>
                  <time dateTime={a.date} className="shrink-0 font-mono text-xs text-muted">
                    {dayFormat.format(new Date(a.date))}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card reveal p-5">
          <h3 className="mb-4 font-mono text-xs text-muted">
            {worldRepos.length > 0 ? `${worlds[world].name} repositories` : "Repositories"}
          </h3>
          {repos.length === 0 ? (
            <p className="text-sm text-muted">No public repositories yet.</p>
          ) : (
            <ul className="grid gap-3 text-sm">
              {repos.map((r) => (
                <li key={r.name}>
                  <div className="flex items-baseline justify-between gap-4">
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="link font-bold">
                      {r.name}
                    </a>
                    <span className="shrink-0 font-mono text-xs text-muted">
                      {r.language ?? "Other"} · ★ {r.stars}
                    </span>
                  </div>
                  {r.description && <p className="mt-1 text-muted">{r.description}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
