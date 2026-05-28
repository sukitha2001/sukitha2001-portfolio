import { NextResponse } from 'next/server';

const GITHUB_USERNAME = 'sukitha2001';
const GITHUB_API = 'https://api.github.com';

const headers: Record<string, string> = {
  'Accept': 'application/vnd.github.v3+json',
  'User-Agent': 'portfolio-app',
};

if (process.env.GITHUB_TOKEN) {
  headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
}

async function fetchGitHub(endpoint: string) {
  const res = await fetch(`${GITHUB_API}${endpoint}`, {
    headers,
    next: { revalidate: 3600 }, // cache for 1 hour
  });
  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export async function GET() {
  try {
    const [user, repos] = await Promise.all([
      fetchGitHub(`/users/${GITHUB_USERNAME}`),
      fetchGitHub(`/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30&type=owner`),
    ]);

    // Filter out forks, sort by stars then updated
    const ownRepos = (repos as Array<Record<string, unknown>>)
      .filter((r) => !r.fork)
      .sort((a, b) => {
        const starsA = (a.stargazers_count as number) || 0;
        const starsB = (b.stargazers_count as number) || 0;
        if (starsB !== starsA) return starsB - starsA;
        return new Date(b.updated_at as string).getTime() - new Date(a.updated_at as string).getTime();
      });

    // Compute language stats
    const langMap: Record<string, number> = {};
    for (const repo of ownRepos) {
      const lang = repo.language as string | null;
      if (lang) {
        langMap[lang] = (langMap[lang] || 0) + 1;
      }
    }

    const totalRepos = ownRepos.length;
    const totalStars = ownRepos.reduce((sum, r) => sum + ((r.stargazers_count as number) || 0), 0);
    const totalForks = ownRepos.reduce((sum, r) => sum + ((r.forks_count as number) || 0), 0);

    return NextResponse.json({
      user: {
        login: user.login,
        name: user.name || 'Sukitha Rathnayake',
        avatar_url: user.avatar_url,
        bio: user.bio,
        location: user.location,
        company: user.company,
        blog: user.blog,
        twitter_username: user.twitter_username,
        public_repos: user.public_repos,
        followers: user.followers,
        following: user.following,
        html_url: user.html_url,
        created_at: user.created_at,
      },
      repos: ownRepos.map((r) => ({
        id: r.id,
        name: r.name,
        full_name: r.full_name,
        description: r.description,
        html_url: r.html_url,
        homepage: r.homepage,
        language: r.language,
        stargazers_count: r.stargazers_count,
        forks_count: r.forks_count,
        topics: r.topics,
        updated_at: r.updated_at,
        created_at: r.created_at,
        size: r.size,
        open_issues_count: r.open_issues_count,
        has_pages: r.has_pages,
        fork: r.fork,
      })),
      stats: {
        totalRepos,
        totalStars,
        totalForks,
        topLanguages: Object.entries(langMap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6),
      },
    });
  } catch (error) {
    console.error('GitHub API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch GitHub data' },
      { status: 500 }
    );
  }
}
