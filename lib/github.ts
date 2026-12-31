import { cacheLife } from "next/cache";

export type Repo = {
  name: string;
  description: string | null;
  url: string;
  stars: number;
  language: string | null;
};

export type ActivityItem = {
  id: string;
  text: string;
  repo: string;
  repoUrl: string;
  date: string;
};

/** `level` is GitHub's own 0 to 4 intensity for the day, when GitHub provided it. */
export type Day = { date: string; count: number; level?: number };

export type GithubData = {
  login: string;
  url: string;
  publicRepos: number;
  followers: number;
  repos: Repo[];
  activity: ActivityItem[];
  days: Day[];
  total: number;
  /** "calendar" is the full contribution calendar, "events" is recent public events only (the fallback). */
  source: "calendar" | "events";
};

type ApiUser = { login: string; html_url: string; public_repos: number; followers: number };
type ApiRepo = {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  fork: boolean;
};
type ApiEvent = {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload: {
    action?: string;
    size?: number;
    ref?: string | null;
    ref_type?: string;
    commits?: unknown[];
  };
};
type ApiCalendar = {
  data?: {
    user?: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
        };
      };
    } | null;
  };
};

const API = "https://api.github.com";
const EVENT_DAYS = 91;

function headers(): Record<string, string> {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-site",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: headers() });
  if (!res.ok) throw new Error(`GitHub responded ${res.status} for ${path}`);
  return (await res.json()) as T;
}

function describe(event: ApiEvent): string | null {
  const p = event.payload;
  switch (event.type) {
    case "PushEvent": {
      const n = p.size ?? p.commits?.length;
      return n ? `Pushed ${n} commit${n === 1 ? "" : "s"} to` : "Pushed to";
    }
    case "CreateEvent":
      return p.ref_type === "repository" ? "Created" : `Created ${p.ref_type} ${p.ref ?? ""} in`;
    case "PullRequestEvent":
      return `${capitalize(p.action ?? "updated")} a pull request in`;
    case "IssuesEvent":
      return `${capitalize(p.action ?? "updated")} an issue in`;
    case "IssueCommentEvent":
      return "Commented in";
    case "PullRequestReviewEvent":
      return "Reviewed a pull request in";
    case "ReleaseEvent":
      return "Published a release in";
    case "ForkEvent":
      return "Forked";
    case "WatchEvent":
      return "Starred";
    default:
      return null;
  }
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Recent days counted from public events. Used when no token is configured. */
function daysFromEvents(events: ApiEvent[]): Day[] {
  const counts = new Map<string, number>();
  for (const e of events) {
    const key = e.created_at.slice(0, 10);
    const weight = e.type === "PushEvent" ? Math.max(1, e.payload.size ?? 1) : 1;
    counts.set(key, (counts.get(key) ?? 0) + weight);
  }
  const now = new Date();
  const days: Day[] = [];
  for (let i = EVENT_DAYS - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const date = d.toISOString().slice(0, 10);
    days.push({ date, count: counts.get(date) ?? 0 });
  }
  return days;
}

/**
 * The contribution calendar as shown on the public profile page: the same days,
 * counts and levels a visitor sees there. Used when no token is configured.
 */
async function calendarFromProfile(login: string): Promise<{ days: Day[]; total: number } | null> {
  const res = await fetch(`https://github.com/users/${encodeURIComponent(login)}/contributions`, {
    headers: { "User-Agent": "portfolio-site", "X-Requested-With": "XMLHttpRequest" },
  });
  if (!res.ok) return null;
  const html = await res.text();

  // Each day's count lives in a tooltip that points at the day's cell by id.
  const counts = new Map<string, number>();
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    counts.set(id, Number(/^\s*([\d,]+) contribution/.exec(text)?.[1].replace(/,/g, "") ?? 0));
  }

  const days: Day[] = [];
  for (const [cell] of html.matchAll(/<td[^>]*\bdata-date="\d{4}-\d{2}-\d{2}"[^>]*>/g)) {
    const date = /\bdata-date="([^"]+)"/.exec(cell)![1];
    const id = /\bid="([^"]+)"/.exec(cell)?.[1];
    const level = Number(/\bdata-level="(\d)"/.exec(cell)?.[1] ?? 0);
    days.push({ date, level, count: (id && counts.get(id)) || 0 });
  }
  if (days.length === 0) return null;

  days.sort((a, b) => a.date.localeCompare(b.date));
  return { days, total: days.reduce((sum, d) => sum + d.count, 0) };
}

/** The full contribution calendar: the GraphQL API with GITHUB_TOKEN, the public profile page without. */
async function calendar(login: string): Promise<{ days: Day[]; total: number } | null> {
  if (!process.env.GITHUB_TOKEN) return calendarFromProfile(login);
  const res = await fetch(`${API}/graphql`, {
    method: "POST",
    headers: { ...headers(), "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `query($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks { contributionDays { date contributionCount } }
            }
          }
        }
      }`,
      variables: { login },
    }),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as ApiCalendar;
  const cal = json.data?.user?.contributionsCollection.contributionCalendar;
  if (!cal) return null;
  return {
    total: cal.totalContributions,
    days: cal.weeks.flatMap((w) =>
      w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })),
    ),
  };
}

/**
 * Public GitHub profile data for the activity section, cached for about an hour.
 * Returns null when no username is set or GitHub cannot be reached.
 */
export async function getGithubData(username: string): Promise<GithubData | null> {
  "use cache";
  cacheLife("hours");

  if (!username) return null;

  try {
    const user = encodeURIComponent(username);
    const [profile, repos, events, cal] = await Promise.all([
      get<ApiUser>(`/users/${user}`),
      get<ApiRepo[]>(`/users/${user}/repos?type=owner&sort=pushed&per_page=100`),
      get<ApiEvent[]>(`/users/${user}/events/public?per_page=100`),
      calendar(username).catch(() => null),
    ]);

    const activity: ActivityItem[] = [];
    for (const e of events) {
      const text = describe(e);
      if (!text) continue;
      activity.push({
        id: e.id,
        text,
        repo: e.repo.name,
        repoUrl: `https://github.com/${e.repo.name}`,
        date: e.created_at,
      });
      if (activity.length === 6) break;
    }

    const days = cal?.days ?? daysFromEvents(events);

    return {
      login: profile.login,
      url: profile.html_url,
      publicRepos: profile.public_repos,
      followers: profile.followers,
      repos: repos
        .filter((r) => !r.fork)
        .map((r) => ({
          name: r.name,
          description: r.description,
          url: r.html_url,
          stars: r.stargazers_count,
          language: r.language,
        })),
      activity,
      days,
      total: cal?.total ?? days.reduce((sum, d) => sum + d.count, 0),
      source: cal ? "calendar" : "events",
    };
  } catch (error) {
    console.error("Could not load GitHub data:", error);
    return null;
  }
}
