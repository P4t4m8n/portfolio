import { WorldSwitcher } from "../components/world-switcher";
import { WorldView } from "../components/world-view";
import { getGithubData } from "../lib/github";
import { site } from "../lib/site";

export default async function Home() {
  const github = await getGithubData(site.githubUsername);

  return (
    <WorldSwitcher
      js={<WorldView world="js" github={github} />}
      cs={<WorldView world="cs" github={github} />}
    />
  );
}
