'use client';

import { useEffect, useState, useRef, useCallback } from 'react';

// ===== TYPES =====
interface GitHubUser {
  login: string;
  name: string;
  avatar_url: string;
  bio: string | null;
  location: string | null;
  company: string | null;
  blog: string | null;
  twitter_username: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  created_at: string;
}

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  updated_at: string;
  created_at: string;
  size: number;
  open_issues_count: number;
  has_pages: boolean;
  fork: boolean;
}

interface GitHubData {
  user: GitHubUser;
  repos: GitHubRepo[];
  stats: {
    totalRepos: number;
    totalStars: number;
    totalForks: number;
    topLanguages: [string, number][];
  };
}

// ===== HELPERS =====
const LANG_COLORS: Record<string, string> = {
  Python: '#3572A5',
  'Jupyter Notebook': '#DA5B0B',
  JavaScript: '#F7DF1E',
  TypeScript: '#3178C6',
  SQL: '#e38c00',
  HTML: '#e34c26',
  CSS: '#563d7c',
  R: '#198CE7',
  Scala: '#c22d40',
  Java: '#b07219',
  Go: '#00ADD8',
};

function getLangColor(lang: string | null) {
  if (!lang) return '#6e7681';
  return LANG_COLORS[lang] || '#6e7681';
}

function getProjectIcon(repo: GitHubRepo): string {
  const name = repo.name.toLowerCase();
  const lang = (repo.language || '').toLowerCase();
  const desc = (repo.description || '').toLowerCase();

  if (name.includes('weather') || desc.includes('weather')) return '🌦️';
  if (name.includes('warehouse') || desc.includes('warehouse')) return '🏭';
  if (name.includes('dashboard') || name.includes('dash')) return '📊';
  if (name.includes('storm') || name.includes('datastorm')) return '⚡';
  if (name.includes('bootcamp') || name.includes('boot')) return '🎯';
  if (name.includes('customer') || desc.includes('customer')) return '👥';
  if (name.includes('explore') || name.includes('analytics')) return '🔍';
  if (lang === 'jupyter notebook') return '📓';
  if (lang === 'python') return '🐍';
  if (lang === 'sql') return '🗄️';
  return '🚀';
}

function categorizeRepo(repo: GitHubRepo): string[] {
  const name = repo.name.toLowerCase();
  const desc = (repo.description || '').toLowerCase();
  const lang = (repo.language || '').toLowerCase();
  const tags: string[] = [];

  if (
    name.includes('ml') ||
    name.includes('predict') ||
    name.includes('model') ||
    desc.includes('machine learning') ||
    desc.includes('predict') ||
    desc.includes('classification')
  ) {
    tags.push('Machine Learning');
  }
  if (
    name.includes('data-engineering') ||
    name.includes('warehouse') ||
    name.includes('etl') ||
    name.includes('pipeline') ||
    desc.includes('data warehouse') ||
    desc.includes('etl') ||
    lang.includes('sql')
  ) {
    tags.push('Data Engineering');
  }
  if (
    name.includes('dash') ||
    name.includes('analytics') ||
    name.includes('explore') ||
    name.includes('storm') ||
    desc.includes('analytics') ||
    desc.includes('dashboard')
  ) {
    tags.push('Data Science');
  }
  if (tags.length === 0) tags.push('Data Science');
  return tags;
}

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  if (diff < 31536000) return `${Math.floor(diff / 2592000)}mo ago`;
  return `${Math.floor(diff / 31536000)}y ago`;
}

// ===== SKILL DATA =====
const SKILLS = [
  {
    icon: '🧠',
    title: 'Machine Learning',
    tags: ['Scikit-learn', 'TensorFlow', 'PyTorch', 'XGBoost', 'Random Forest', 'Neural Networks', 'NLP', 'Time Series'],
  },
  {
    icon: '📊',
    title: 'Data Science & Analytics',
    tags: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Plotly', 'Streamlit', 'EDA', 'Statistical Analysis'],
  },
  {
    icon: '⚙️',
    title: 'Data Engineering',
    tags: ['SQL', 'MySQL', 'PostgreSQL', 'ETL Pipelines', 'Data Warehousing', 'Apache Spark', 'Airflow', 'dbt'],
  },
  {
    icon: '☁️',
    title: 'Cloud & Tools',
    tags: ['Git', 'GitHub', 'Jupyter', 'VS Code', 'Docker', 'Linux', 'REST APIs', 'Vercel'],
  },
  {
    icon: '🐍',
    title: 'Programming',
    tags: ['Python', 'SQL', 'R', 'Bash', 'JavaScript', 'TypeScript', 'MATLAB'],
  },
  {
    icon: '🔬',
    title: 'Research & Projects',
    tags: ['Kaggle', 'Data Visualization', 'Feature Engineering', 'Model Evaluation', 'A/B Testing', 'Hackathons'],
  },
];

const SKILL_BARS = [
  { name: 'Python & Data Science', pct: 90 },
  { name: 'Machine Learning', pct: 82 },
  { name: 'SQL & Data Engineering', pct: 78 },
  { name: 'Data Visualization', pct: 85 },
  { name: 'Cloud & DevOps', pct: 65 },
];

// ===== COMPONENTS =====

function Navbar({ activeSection }: { activeSection: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const navLinks = [
    { href: '#about', label: 'About' },
    { href: '#skills', label: 'Skills' },
    { href: '#projects', label: 'Projects' },
    { href: '#activity', label: 'Activity' },
    { href: '#contact', label: 'Contact' },
  ];

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`} role="navigation" aria-label="Main navigation">
      <div className="nav-logo">SR.</div>
      <ul className={`nav-links${menuOpen ? ' open' : ''}`}>
        {navLinks.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className={activeSection === link.href.slice(1) ? 'nav-cta' : ''}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
      <button
        className="nav-mobile-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle mobile menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? '✕' : '☰'}
      </button>
    </nav>
  );
}

function HeroSection({ user, stats }: { user: GitHubUser | null; stats: GitHubData['stats'] | null }) {
  const joinYear = user?.created_at ? new Date(user.created_at).getFullYear() : 2023;
  const yearsOnGitHub = new Date().getFullYear() - joinYear;

  return (
    <section id="hero">
      <div className="container">
        <div className="hero-inner">
          <div className="hero-text">
            <div className="hero-badge">
              <span className="status-dot" />
              Available for Internships
            </div>
            <h1 className="hero-name">
              Hi, I&apos;m{' '}
              <span className="gradient-text">{user?.name || 'Sukitha'}</span>
            </h1>
            <p className="hero-role">
              <strong>Data Science</strong> · Machine Learning · Data Engineering
            </p>
            <p className="hero-description">
              Passionate about turning raw data into actionable insights. I build ML models,
              design data pipelines, and create interactive dashboards that tell compelling stories.
              Actively seeking internship opportunities in Data Science, ML, and Data Engineering.
            </p>
            <div className="hero-actions">
              <a href="#projects" className="btn-primary" id="hero-view-projects">
                View My Projects →
              </a>
              <a href="#contact" className="btn-secondary" id="hero-contact">
                Get in Touch
              </a>
            </div>
            <div className="hero-social-links">
              <a
                href="https://github.com/sukitha2001"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link tooltip"
                data-tip="GitHub"
                aria-label="GitHub Profile"
                id="hero-github-link"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/in/sukitha-rathnayake/"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link tooltip"
                data-tip="LinkedIn"
                aria-label="LinkedIn Profile"
                id="hero-linkedin-link"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
              <a
                href="mailto:sukitharathnayake@gmail.com"
                className="social-link tooltip"
                data-tip="Email"
                aria-label="Send Email"
                id="hero-email-link"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-avatar-wrapper">
              <div className="hero-avatar-ring">
                <div className="hero-avatar-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={user?.avatar_url || 'https://avatars.githubusercontent.com/u/124388084?v=4'}
                    alt={user?.name || 'Sukitha Rathnayake'}
                    loading="eager"
                  />
                </div>
              </div>
              <div className="hero-stats-floating">
                <div className="hero-stat-chip">
                  <span className="stat-value">{stats?.totalRepos ?? '...'}</span>
                  <span className="stat-label">Repos</span>
                </div>
                <div className="hero-stat-chip">
                  <span className="stat-value">{user?.followers ?? '...'}</span>
                  <span className="stat-label">Followers</span>
                </div>
                <div className="hero-stat-chip">
                  <span className="stat-value">{yearsOnGitHub}+</span>
                  <span className="stat-label">Years</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatsSection({ user, stats }: { user: GitHubUser | null; stats: GitHubData['stats'] | null }) {
  const statItems = [
    { icon: '📦', value: stats?.totalRepos ?? '—', label: 'Repositories' },
    { icon: '⭐', value: stats?.totalStars ?? '—', label: 'Stars Earned' },
    { icon: '🔀', value: stats?.totalForks ?? '—', label: 'Total Forks' },
    { icon: '👥', value: user?.followers ?? '—', label: 'GitHub Followers' },
  ];

  return (
    <section id="stats">
      <div className="container">
        <div className="stats-grid">
          {statItems.map((s, i) => (
            <div className="stat-card" key={i}>
              <span className="stat-icon">{s.icon}</span>
              <span className="stat-number">{s.value}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutSection({ user }: { user: GitHubUser | null }) {
  return (
    <section id="about">
      <div className="container">
        <div className="about-grid">
          <div className="about-text">
            <div className="section-badge"><span className="dot" />About Me</div>
            <h2 className="section-title">
              Turning Data into <span>Decisions</span>
            </h2>
            <div className="section-divider" />
            <p>
              I&apos;m <strong style={{ color: 'var(--text-primary)' }}>Sukitha Rathnayake</strong>, a passionate
              data enthusiast from Sri Lanka with a strong foundation in machine learning, data engineering, and
              statistical analysis. I thrive at the intersection of mathematics, programming, and storytelling.
            </p>
            <p>
              From predicting Sri Lankan weather patterns to building data warehouses with MySQL,
              I love tackling real-world challenges with data-driven solutions. I&apos;ve participated in
              hackathons like DataStorm and DataExplore, sharpening my skills under competitive conditions.
            </p>
            <p>
              I&apos;m actively seeking internships in <strong style={{ color: 'var(--accent-cyan)' }}>Data Science</strong>,{' '}
              <strong style={{ color: 'var(--accent-purple)' }}>Machine Learning</strong>, and{' '}
              <strong style={{ color: 'var(--accent-emerald)' }}>Data Engineering</strong> to bring my skills to
              real-world products and grow with a talented team.
            </p>
            <div className="about-highlights">
              <div className="highlight-item">
                <span className="highlight-icon">📍</span>
                {user?.location || 'Sri Lanka'}
              </div>
              <div className="highlight-item">
                <span className="highlight-icon">🎓</span>
                Computer Science / Data Science Student
              </div>
              <div className="highlight-item">
                <span className="highlight-icon">🏆</span>
                DataStorm v7 Participant · DataExplore 2.0 Hackathon
              </div>
              <div className="highlight-item">
                <span className="highlight-icon">🔍</span>
                Open to remote &amp; in-person internship opportunities
              </div>
            </div>
          </div>

          <div className="about-skills-preview">
            <div className="section-badge"><span className="dot" />Proficiency</div>
            <h3 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>
              Core <span>Skills</span>
            </h3>
            {SKILL_BARS.map((bar, i) => (
              <div className="skill-bar-item" key={i}>
                <div className="skill-bar-header">
                  <span className="skill-bar-name">{bar.name}</span>
                  <span className="skill-bar-percent">{bar.pct}%</span>
                </div>
                <div className="skill-bar-track">
                  <div
                    className="skill-bar-fill"
                    style={{ width: `${bar.pct}%` }}
                    role="progressbar"
                    aria-valuenow={bar.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SkillsSection() {
  return (
    <section id="skills">
      <div className="container">
        <div className="section-badge"><span className="dot" />Tech Stack</div>
        <h2 className="section-title">
          What I <span>Work With</span>
        </h2>
        <p className="section-subtitle">
          A curated stack of tools and technologies I&apos;ve used across data science, ML, and engineering projects.
        </p>
        <div className="skills-categories">
          {SKILLS.map((cat, i) => (
            <div className="skill-category" key={i}>
              <span className="skill-category-icon">{cat.icon}</span>
              <h3 className="skill-category-title">{cat.title}</h3>
              <div className="skill-tags">
                {cat.tags.map((tag) => (
                  <span className="skill-tag" key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectsSection({ repos, loading }: { repos: GitHubRepo[]; loading: boolean }) {
  const [filter, setFilter] = useState('All');
  const filters = ['All', 'Machine Learning', 'Data Engineering', 'Data Science'];

  const filtered = repos.filter((repo) => {
    if (filter === 'All') return true;
    return categorizeRepo(repo).includes(filter);
  });

  return (
    <section id="projects">
      <div className="container">
        <div className="section-badge"><span className="dot" />GitHub Live</div>
        <h2 className="section-title">
          Featured <span>Projects</span>
        </h2>
        <p className="section-subtitle">
          Live data from my GitHub — updated automatically whenever I push new code.
        </p>

        <div className="projects-filter" role="group" aria-label="Project category filter">
          {filters.map((f) => (
            <button
              key={f}
              className={`filter-btn${filter === f ? ' active' : ''}`}
              onClick={() => setFilter(f)}
              id={`filter-${f.toLowerCase().replace(/\s/g, '-')}`}
            >
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="projects-loading">
            <div className="loading-spinner" />
            <p>Loading projects from GitHub...</p>
          </div>
        ) : (
          <div className="projects-grid">
            {filtered.map((repo) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="project-card"
                id={`project-${repo.name}`}
                aria-label={`View ${repo.name} on GitHub`}
              >
                <div className="project-card-content">
                  <div className="project-card-header">
                    <div className="project-icon">{getProjectIcon(repo)}</div>
                    <div className="project-links">
                      {repo.homepage && (
                        <span
                          className="project-link-icon tooltip"
                          data-tip="Live Demo"
                          onClick={(e) => {
                            e.preventDefault();
                            window.open(repo.homepage!, '_blank');
                          }}
                        >
                          🔗
                        </span>
                      )}
                      <span className="project-link-icon tooltip" data-tip="GitHub">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                        </svg>
                      </span>
                    </div>
                  </div>
                  <h3 className="project-name">
                    {repo.name.replace(/-/g, ' ').replace(/_/g, ' ')}
                  </h3>
                  <p className="project-description">
                    {repo.description || `A ${repo.language || 'data'} project focused on ${categorizeRepo(repo).join(', ').toLowerCase()}.`}
                  </p>
                  <div className="project-meta">
                    {repo.language && (
                      <div className="project-meta-item">
                        <span className="lang-dot" style={{ background: getLangColor(repo.language) }} />
                        {repo.language}
                      </div>
                    )}
                    <div className="project-meta-item">
                      ⭐ {repo.stargazers_count}
                    </div>
                    <div className="project-meta-item">
                      🔀 {repo.forks_count}
                    </div>
                    <div className="project-meta-item">
                      🕐 {timeAgo(repo.updated_at)}
                    </div>
                  </div>
                  {repo.topics && repo.topics.length > 0 && (
                    <div className="project-topics">
                      {repo.topics.slice(0, 4).map((t) => (
                        <span key={t} className="topic-tag">{t}</span>
                      ))}
                    </div>
                  )}
                  {(!repo.topics || repo.topics.length === 0) && (
                    <div className="project-topics">
                      {categorizeRepo(repo).map((cat) => (
                        <span key={cat} className="topic-tag">{cat.toLowerCase()}</span>
                      ))}
                    </div>
                  )}
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ActivitySection({ user, stats }: { user: GitHubUser | null; stats: GitHubData['stats'] | null }) {
  return (
    <section id="activity">
      <div className="container">
        <div className="section-badge"><span className="dot" />GitHub Activity</div>
        <h2 className="section-title">
          My Coding <span>Journey</span>
        </h2>
        <p className="section-subtitle">
          Contribution history and activity metrics pulled live from GitHub.
        </p>

        <div className="activity-cards">
          <div className="activity-card">
            <span className="activity-card-icon">📦</span>
            <span className="activity-card-value">{stats?.totalRepos ?? '—'}</span>
            <div className="activity-card-label">Public Repositories</div>
          </div>
          <div className="activity-card">
            <span className="activity-card-icon">⭐</span>
            <span className="activity-card-value">{stats?.totalStars ?? '—'}</span>
            <div className="activity-card-label">Stars Received</div>
          </div>
          <div className="activity-card">
            <span className="activity-card-icon">🔀</span>
            <span className="activity-card-value">{stats?.totalForks ?? '—'}</span>
            <div className="activity-card-label">Repository Forks</div>
          </div>
        </div>

        <div className="github-contribution-grid" style={{ marginTop: '2rem' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
            GitHub Contribution Graph
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://ghchart.rshah.org/6366f1/${user?.login || 'sukitha2001'}`}
            alt="GitHub Contribution Chart"
            style={{ width: '100%', borderRadius: '8px' }}
            loading="lazy"
          />
        </div>

        <div style={{ marginTop: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
            Top Languages
          </h3>
          <div className="skill-tags" style={{ gap: '0.75rem' }}>
            {(stats?.topLanguages || []).map(([lang, count]) => (
              <div
                key={lang}
                className="skill-tag"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  fontSize: '0.85rem',
                  borderColor: getLangColor(lang) + '44',
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: getLangColor(lang),
                    display: 'inline-block',
                  }}
                />
                {lang}
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormState((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setStatus('success');
        setFormState({ name: '', email: '', subject: '', message: '' });
      } else {
        setStatus('error');
        setErrorMsg(data.error || 'Something went wrong.');
      }
    } catch {
      setStatus('error');
      setErrorMsg('Network error. Please try again.');
    }
  };

  return (
    <section id="contact">
      <div className="container">
        <div className="section-badge"><span className="dot" />Get In Touch</div>
        <h2 className="section-title">
          Let&apos;s <span>Connect</span>
        </h2>
        <p className="section-subtitle">
          Looking for a data science or ML intern? I&apos;d love to hear from you.
        </p>

        <div className="contact-grid">
          <div className="contact-info">
            <h3>Ready to collaborate?</h3>
            <p>
              Whether you have an internship opportunity, a data challenge to solve, or just want
              to connect — my inbox is always open. I respond within 24 hours.
            </p>
            <div className="contact-links">
              <a
                href="https://github.com/sukitha2001"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link"
                id="contact-github"
              >
                <div className="contact-link-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                  </svg>
                </div>
                <div className="contact-link-text">
                  <span className="contact-link-label">GitHub</span>
                  <span className="contact-link-value">github.com/sukitha2001</span>
                </div>
              </a>
              <a
                href="https://www.linkedin.com/in/sukitha-rathnayake/"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link"
                id="contact-linkedin"
              >
                <div className="contact-link-icon" style={{ background: 'rgba(0, 119, 181, 0.15)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#0077B5">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </div>
                <div className="contact-link-text">
                  <span className="contact-link-label">LinkedIn</span>
                  <span className="contact-link-value">sukitha-rathnayake</span>
                </div>
              </a>
              <a
                href="mailto:sukitharathnayake@gmail.com"
                className="contact-link"
                id="contact-email"
              >
                <div className="contact-link-icon" style={{ background: 'rgba(234, 67, 53, 0.1)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EA4335" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <div className="contact-link-text">
                  <span className="contact-link-label">Email</span>
                  <span className="contact-link-value">sukitharathnayake@gmail.com</span>
                </div>
              </a>
            </div>
          </div>

          <div className="contact-form" role="form" aria-label="Contact Form">
            <h3 className="form-title">Send a Message</h3>
            <p className="form-subtitle">Fill out the form and I&apos;ll get back to you soon.</p>

            {status === 'success' ? (
              <div className="form-success">
                <span className="success-icon">✅</span>
                <h4>Message Sent!</h4>
                <p>Thanks for reaching out. I&apos;ll respond within 24 hours.</p>
                <button className="btn-secondary" onClick={() => setStatus('idle')} style={{ marginTop: '1rem' }}>
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="contact-name">Name *</label>
                    <input
                      type="text"
                      id="contact-name"
                      name="name"
                      className="form-control"
                      placeholder="Your name"
                      value={formState.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-email">Email *</label>
                    <input
                      type="email"
                      id="contact-email"
                      name="email"
                      className="form-control"
                      placeholder="your@email.com"
                      value={formState.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="contact-subject">Subject</label>
                  <select
                    id="contact-subject"
                    name="subject"
                    className="form-control"
                    value={formState.subject}
                    onChange={handleChange}
                  >
                    <option value="">Select a topic...</option>
                    <option value="Internship Opportunity">Internship Opportunity</option>
                    <option value="Data Science Project">Data Science Project</option>
                    <option value="ML Collaboration">ML Collaboration</option>
                    <option value="Data Engineering Role">Data Engineering Role</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="contact-message">Message *</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    className="form-control"
                    placeholder="Tell me about the opportunity or project..."
                    value={formState.message}
                    onChange={handleChange}
                    required
                    rows={5}
                  />
                </div>

                {status === 'error' && (
                  <div className="form-alert error">{errorMsg}</div>
                )}

                <button
                  type="submit"
                  className="form-submit"
                  disabled={status === 'sending'}
                  id="contact-submit"
                >
                  {status === 'sending' ? (
                    <>
                      <div className="loading-spinner" style={{ width: 20, height: 20, borderWidth: 2, margin: 0 }} />
                      Sending...
                    </>
                  ) : (
                    <>Send Message →</>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ===== MAIN PAGE =====
export default function Home() {
  const [data, setData] = useState<GitHubData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('hero');

  // Fetch GitHub data
  useEffect(() => {
    fetch('/api/github')
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Intersection observer for active section
  const observerRef = useRef<IntersectionObserver | null>(null);

  const setupObserver = useCallback(() => {
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0 }
    );

    const sections = document.querySelectorAll('section[id]');
    sections.forEach((s) => observerRef.current!.observe(s));
  }, []);

  useEffect(() => {
    setupObserver();
    return () => observerRef.current?.disconnect();
  }, [setupObserver]);

  return (
    <>
      {/* Animated background */}
      <div className="bg-orbs" aria-hidden="true">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
      </div>

      <Navbar activeSection={activeSection} />

      <main className="content" role="main">
        <HeroSection user={data?.user ?? null} stats={data?.stats ?? null} />
        <StatsSection user={data?.user ?? null} stats={data?.stats ?? null} />
        <AboutSection user={data?.user ?? null} />
        <SkillsSection />
        <ProjectsSection repos={data?.repos ?? []} loading={loading} />
        <ActivitySection user={data?.user ?? null} stats={data?.stats ?? null} />
        <ContactSection />
      </main>

      <footer>
        <div className="container">
          <p>
            Built with ❤️ by{' '}
            <a href="https://github.com/sukitha2001" target="_blank" rel="noopener noreferrer">
              Sukitha Rathnayake
            </a>{' '}
            · Powered by{' '}
            <a href="https://nextjs.org" target="_blank" rel="noopener noreferrer">Next.js</a> &amp;{' '}
            <a href="https://vercel.com" target="_blank" rel="noopener noreferrer">Vercel</a> ·{' '}
            Data from{' '}
            <a href="https://github.com/sukitha2001" target="_blank" rel="noopener noreferrer">GitHub API</a>
          </p>
        </div>
      </footer>
    </>
  );
}
