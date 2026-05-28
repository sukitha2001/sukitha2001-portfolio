import { NextResponse } from 'next/server';

const GITHUB_USERNAME = 'sukitha2001';
const GITHUB_API = 'https://api.github.com';

function buildHeaders(withToken = true): Record<string, string> {
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'portfolio-app',
  };
  if (withToken && process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchGitHub(endpoint: string): Promise<unknown> {
  // Try with token first (if available), fall back to unauthenticated
  for (const useToken of [true, false]) {
    const res = await fetch(`${GITHUB_API}${endpoint}`, {
      headers: buildHeaders(useToken),
      next: { revalidate: 3600 },
    });
    if (res.ok) return res.json();
    if (res.status === 401 && useToken) continue; // try without token
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }
  throw new Error('GitHub API request failed');
}

export async function GET() {
  try {
    const [user, repos] = await Promise.all([
      fetchGitHub(`/users/${GITHUB_USERNAME}`),
      fetchGitHub(`/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30&type=owner`),
    ]);

    const u = user as Record<string, unknown>;
    const ownRepos = (repos as Array<Record<string, unknown>>)
      .filter((r) => !r.fork)
      .sort((a, b) => {
        const starsA = (a.stargazers_count as number) || 0;
        const starsB = (b.stargazers_count as number) || 0;
        if (starsB !== starsA) return starsB - starsA;
        return new Date(b.updated_at as string).getTime() - new Date(a.updated_at as string).getTime();
      });

    const langMap: Record<string, number> = {};
    for (const repo of ownRepos) {
      const lang = repo.language as string | null;
      if (lang) langMap[lang] = (langMap[lang] || 0) + 1;
    }

    const totalRepos = ownRepos.length;
    const totalStars = ownRepos.reduce((sum, r) => sum + ((r.stargazers_count as number) || 0), 0);
    const totalForks = ownRepos.reduce((sum, r) => sum + ((r.forks_count as number) || 0), 0);

    return NextResponse.json({
      user: {
        login: u.login,
        name: u.name || 'Sukitha Rathnayake',
        avatar_url: u.avatar_url,
        bio: u.bio,
        location: u.location,
        company: u.company,
        blog: u.blog,
        twitter_username: u.twitter_username,
        public_repos: u.public_repos,
        followers: u.followers,
        following: u.following,
        html_url: u.html_url,
        created_at: u.created_at,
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
        topLanguages: Object.entries(langMap).sort((a, b) => b[1] - a[1]).slice(0, 6),
      },
    });
  } catch (error) {
    console.error('GitHub API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch GitHub data' }, { status: 500 });
  }
}
