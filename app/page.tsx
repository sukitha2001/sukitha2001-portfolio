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

// ===== FEATURED PROJECTS (hardcoded, always shown first) =====
const FEATURED_REPO_NAMES = [
  'sql-data-warehouse-project',
  '-Predicting-the-Weather-Patterns-for-Sri-Lankan-Resource-Management',
  'datastorm-v7',
];

const FEATURED_META: Record<string, { icon: string; accent: string; category: string; highlight: string }> = {
  'sql-data-warehouse-project': {
    icon: '🏭',
    accent: '#e38c00',
    category: 'Data Engineering',
    highlight: 'ETL · MySQL · Data Modeling',
  },
  '-Predicting-the-Weather-Patterns-for-Sri-Lankan-Resource-Management': {
    icon: '🌦️',
    accent: '#06b6d4',
    category: 'Machine Learning',
    highlight: 'Time Series · Forecasting · Python',
  },
  'datastorm-v7': {
    icon: '⚡',
    accent: '#8b5cf6',
    category: 'Data Science',
    highlight: 'Hackathon · Analytics · Visualization',
  },
};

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
    name.includes('ml') || name.includes('predict') || name.includes('model') ||
    desc.includes('machine learning') || desc.includes('predict') || desc.includes('classification')
  ) tags.push('Machine Learning');
  if (
    name.includes('data-engineering') || name.includes('warehouse') || name.includes('etl') ||
    name.includes('pipeline') || desc.includes('data warehouse') || desc.includes('etl') || lang.includes('sql')
  ) tags.push('Data Engineering');
  if (
    name.includes('dash') || name.includes('analytics') || name.includes('explore') || name.includes('storm') ||
    desc.includes('analytics') || desc.includes('dashboard')
  ) tags.push('Data Science');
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
  { icon: '🧠', title: 'Machine Learning', tags: ['Scikit-learn', 'TensorFlow', 'PyTorch', 'XGBoost', 'Random Forest', 'Neural Networks', 'NLP', 'Time Series'] },
  { icon: '📊', title: 'Data Science & Analytics', tags: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Plotly', 'Streamlit', 'EDA', 'Statistical Analysis'] },
  { icon: '⚙️', title: 'Data Engineering', tags: ['SQL', 'MySQL', 'PostgreSQL', 'ETL Pipelines', 'Data Warehousing', 'Apache Spark', 'Airflow', 'dbt'] },
  { icon: '☁️', title: 'Cloud & Tools', tags: ['Git', 'GitHub', 'Jupyter', 'VS Code', 'Docker', 'Linux', 'REST APIs', 'Vercel'] },
  { icon: '🐍', title: 'Programming', tags: ['Python', 'SQL', 'R', 'Bash', 'JavaScript', 'TypeScript', 'MATLAB'] },
  { icon: '🔬', title: 'Research & Projects', tags: ['Kaggle', 'Data Visualization', 'Feature Engineering', 'Model Evaluation', 'A/B Testing', 'Hackathons'] },
];

const SKILL_BARS = [
  { name: 'Python & Data Science', pct: 90 },
  { name: 'Machine Learning', pct: 82 },
  { name: 'SQL & Data Engineering', pct: 78 },
  { name: 'Data Visualization', pct: 85 },
  { name: 'Cloud & DevOps', pct: 65 },
];

// ===== SCROLL REVEAL HOOK =====
function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );
    const els = document.querySelectorAll('.reveal');
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

// ===== ANIMATED COUNTER =====
function AnimatedCounter({ value, duration = 1500 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const start = Date.now();
        const tick = () => {
          const elapsed = Date.now() - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setCount(Math.floor(eased * value));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [value, duration]);

  return <span ref={ref}>{count}</span>;
}

// ===== TYPING EFFECT =====
function TypingEffect({ words }: { words: string[] }) {
  const [text, setText] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIdx];
    const delay = deleting ? 50 : charIdx === current.length ? 2000 : 80;
    const timer = setTimeout(() => {
      if (!deleting && charIdx < current.length) {
        setText(current.slice(0, charIdx + 1));
        setCharIdx(charIdx + 1);
      } else if (!deleting && charIdx === current.length) {
        setDeleting(true);
      } else if (deleting && charIdx > 0) {
        setText(current.slice(0, charIdx - 1));
        setCharIdx(charIdx - 1);
      } else {
        setDeleting(false);
        setWordIdx((wordIdx + 1) % words.length);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [text, charIdx, deleting, wordIdx, words]);

  return (
    <span className="typing-word">
      {text}
      <span className="typing-cursor">|</span>
    </span>
  );
}

// ===== PARTICLE CANVAS =====
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particles: Array<{ x: number; y: number; vx: number; vy: number; size: number; opacity: number; color: string }> = [];
    const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981'];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.opacity * 255).toString(16).padStart(2, '0');
        ctx.fill();

        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(99,102,241,${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />;
}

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
              className={activeSection === link.href.slice(1) ? 'nav-active' : ''}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
      <a href="#contact" className="nav-cta-btn" id="nav-hire-btn">Hire Me</a>
      <button
        className="nav-mobile-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle mobile menu"
        aria-expanded={menuOpen}
      >
        <span className={`hamburger${menuOpen ? ' open' : ''}`} />
      </button>
    </nav>
  );
}

function HeroSection({ user }: { user: GitHubUser | null }) {
  return (
    <section id="hero">
      <ParticleCanvas />
      <div className="container">
        <div className="hero-inner">
          <div className="hero-text">
            <div className="hero-badge reveal">
              <span className="status-dot" />
              Open to Internships · 2026
            </div>

            <h1 className="hero-name reveal reveal-delay-1">
              <span className="hero-greeting">Hi, I&apos;m</span>
              <br />
              <span className="gradient-text animated-gradient">
                {user?.name || 'Sukitha Rathnayake'}
              </span>
            </h1>

            <div className="hero-role reveal reveal-delay-2">
              <TypingEffect words={['Data Scientist', 'ML Engineer', 'Data Engineer', 'Analytics Enthusiast']} />
            </div>

            <p className="hero-description reveal reveal-delay-3">
              Passionate about turning raw data into actionable insights. I build ML models,
              design scalable data pipelines, and create dashboards that tell compelling stories.
              Looking for internships in <span className="highlight-text">Data Science</span>,{' '}
              <span className="highlight-text">Machine Learning</span> &amp;{' '}
              <span className="highlight-text">Data Engineering</span>.
            </p>

            <div className="hero-actions reveal reveal-delay-4">
              <a href="#projects" className="btn-primary magnetic" id="hero-view-projects">
                <span>View Projects</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
              <a href="#contact" className="btn-secondary magnetic" id="hero-contact">
                Get in Touch
              </a>
            </div>

            <div className="hero-social-links reveal reveal-delay-5">
              <a href="https://github.com/sukitha2001" target="_blank" rel="noopener noreferrer"
                className="social-link" aria-label="GitHub" id="hero-github-link">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
              <a href="https://www.linkedin.com/in/sukitha-rathnayake/" target="_blank" rel="noopener noreferrer"
                className="social-link" aria-label="LinkedIn" id="hero-linkedin-link">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
              <a href="mailto:sukitharathnayake@gmail.com" className="social-link" aria-label="Email" id="hero-email-link">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </a>
            </div>
          </div>

          <div className="hero-visual reveal reveal-delay-2">
            {/* Static avatar with decorative rings */}
            <div className="hero-avatar-wrapper">
              <div className="avatar-glow-ring ring-1" />
              <div className="avatar-glow-ring ring-2" />
              <div className="hero-avatar-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={user?.avatar_url || 'https://avatars.githubusercontent.com/u/124388084?v=4'}
                  alt={user?.name || 'Sukitha Rathnayake'}
                  loading="eager"
                  className="hero-avatar-img"
                />
              </div>
              {/* Floating badge decorations */}
              <div className="float-badge float-badge-1">
                <span className="float-badge-icon">🐍</span>
                <span>Python</span>
              </div>
              <div className="float-badge float-badge-2">
                <span className="float-badge-icon">🧠</span>
                <span>ML</span>
              </div>
              <div className="float-badge float-badge-3">
                <span className="float-badge-icon">⚡</span>
                <span>Data</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="scroll-indicator" aria-hidden="true">
          <div className="scroll-dot" />
          <span>Scroll to explore</span>
        </div>
      </div>
    </section>
  );
}

function AboutSection({ user }: { user: GitHubUser | null }) {
  useScrollReveal();
  return (
    <section id="about">
      <div className="container">
        <div className="about-grid">
          <div className="about-text">
            <div className="section-badge reveal"><span className="dot" />About Me</div>
            <h2 className="section-title reveal reveal-delay-1">
              Turning Data into <span>Decisions</span>
            </h2>
            <div className="section-divider reveal reveal-delay-1" />
            <p className="reveal reveal-delay-2">
              I&apos;m <strong style={{ color: 'var(--text-primary)' }}>Sukitha Rathnayake</strong>, a passionate
              data enthusiast from Sri Lanka with a strong foundation in machine learning, data engineering, and
              statistical analysis. I thrive at the intersection of mathematics, programming, and storytelling.
            </p>
            <p className="reveal reveal-delay-3">
              From predicting Sri Lankan weather patterns to building data warehouses with MySQL,
              I love tackling real-world challenges with data-driven solutions. I&apos;ve competed in
              hackathons like DataStorm v7 and DataExplore 2.0, sharpening skills under pressure.
            </p>
            <p className="reveal reveal-delay-4">
              Actively seeking internships in <strong style={{ color: 'var(--accent-cyan)' }}>Data Science</strong>,{' '}
              <strong style={{ color: 'var(--accent-purple)' }}>Machine Learning</strong>, and{' '}
              <strong style={{ color: 'var(--accent-emerald)' }}>Data Engineering</strong>.
            </p>
            <div className="about-highlights reveal reveal-delay-5">
              {[
                { icon: '📍', text: user?.location || 'Sri Lanka' },
                { icon: '🎓', text: 'Computer Science / Data Science Student' },
                { icon: '🏆', text: 'DataStorm v7 · DataExplore 2.0 Hackathon' },
                { icon: '🔍', text: 'Open to remote & on-site internship opportunities' },
              ].map((item, i) => (
                <div className="highlight-item" key={i}>
                  <span className="highlight-icon">{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>
          </div>

          <div className="about-skills-preview">
            <div className="section-badge reveal"><span className="dot" />Proficiency</div>
            <h3 className="section-title reveal reveal-delay-1" style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>
              Core <span>Skills</span>
            </h3>
            {SKILL_BARS.map((bar, i) => (
              <div className={`skill-bar-item reveal reveal-delay-${i + 1}`} key={i}>
                <div className="skill-bar-header">
                  <span className="skill-bar-name">{bar.name}</span>
                  <span className="skill-bar-percent">{bar.pct}%</span>
                </div>
                <div className="skill-bar-track">
                  <div
                    className="skill-bar-fill"
                    style={{ '--bar-width': `${bar.pct}%` } as React.CSSProperties}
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
        <div className="section-badge reveal"><span className="dot" />Tech Stack</div>
        <h2 className="section-title reveal reveal-delay-1">What I <span>Work With</span></h2>
        <p className="section-subtitle reveal reveal-delay-2">
          A curated stack of tools and technologies across data science, ML, and engineering.
        </p>
        <div className="skills-categories">
          {SKILLS.map((cat, i) => (
            <div className={`skill-category reveal reveal-delay-${(i % 3) + 1}`} key={i}>
              <div className="skill-category-glow" />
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

function FeaturedProjectCard({ repo, meta }: {
  repo: GitHubRepo;
  meta: { icon: string; accent: string; category: string; highlight: string };
}) {
  const prettyName = repo.name
    .replace(/^-/, '')
    .replace(/-/g, ' ')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="featured-card"
      id={`featured-${repo.name}`}
      aria-label={`View ${repo.name} on GitHub`}
      style={{ '--card-accent': meta.accent } as React.CSSProperties}
    >
      <div className="featured-card-glow" />
      <div className="featured-card-content">
        <div className="featured-card-top">
          <div className="featured-icon" style={{ background: meta.accent + '22', borderColor: meta.accent + '44' }}>
            {meta.icon}
          </div>
          <div className="featured-badges">
            <span className="featured-category" style={{ color: meta.accent, borderColor: meta.accent + '44', background: meta.accent + '11' }}>
              ★ Featured · {meta.category}
            </span>
          </div>
        </div>

        <h3 className="featured-name">{prettyName}</h3>
        <p className="featured-description">
          {repo.description || `A ${repo.language || 'data'} project — ${meta.category}.`}
        </p>

        <div className="featured-highlight">{meta.highlight}</div>

        <div className="featured-meta">
          {repo.language && (
            <span className="featured-meta-item">
              <span className="lang-dot" style={{ background: getLangColor(repo.language) }} />
              {repo.language}
            </span>
          )}
          <span className="featured-meta-item">⭐ {repo.stargazers_count}</span>
          <span className="featured-meta-item">🔀 {repo.forks_count}</span>
          <span className="featured-meta-item">🕐 {timeAgo(repo.updated_at)}</span>
        </div>

        <div className="featured-cta">
          View on GitHub
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M7 17L17 7M17 7H7M17 7v10" />
          </svg>
        </div>
      </div>
    </a>
  );
}

function ProjectCard({ repo }: { repo: GitHubRepo }) {
  const prettyName = repo.name.replace(/-/g, ' ').replace(/_/g, ' ');
  return (
    <a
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
              <span className="project-link-icon" onClick={(e) => { e.preventDefault(); window.open(repo.homepage!, '_blank'); }}>
                🔗
              </span>
            )}
            <span className="project-link-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
              </svg>
            </span>
          </div>
        </div>
        <h3 className="project-name">{prettyName}</h3>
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
          <div className="project-meta-item">⭐ {repo.stargazers_count}</div>
          <div className="project-meta-item">🕐 {timeAgo(repo.updated_at)}</div>
        </div>
        <div className="project-topics">
          {(repo.topics?.length ? repo.topics.slice(0, 3) : categorizeRepo(repo)).map((t) => (
            <span key={t} className="topic-tag">{t.toLowerCase()}</span>
          ))}
        </div>
      </div>
    </a>
  );
}

function ProjectsSection({ repos, loading }: { repos: GitHubRepo[]; loading: boolean }) {
  const [filter, setFilter] = useState('All');
  const filters = ['All', 'Machine Learning', 'Data Engineering', 'Data Science'];

  const featuredRepos = FEATURED_REPO_NAMES
    .map((name) => repos.find((r) => r.name === name))
    .filter(Boolean) as GitHubRepo[];

  const otherRepos = repos
    .filter((r) => !FEATURED_REPO_NAMES.includes(r.name))
    .filter((r) => filter === 'All' || categorizeRepo(r).includes(filter));

  return (
    <section id="projects">
      <div className="container">
        <div className="section-badge reveal"><span className="dot" />GitHub Live</div>
        <h2 className="section-title reveal reveal-delay-1">Featured <span>Projects</span></h2>
        <p className="section-subtitle reveal reveal-delay-2">
          Live from GitHub — auto-updated whenever I push new code.
        </p>

        {/* Featured Cards */}
        {loading ? (
          <div className="projects-loading reveal">
            <div className="loading-spinner" />
            <p>Loading projects from GitHub...</p>
          </div>
        ) : (
          <>
            <div className="featured-grid reveal reveal-delay-2">
              {featuredRepos.map((repo) => (
                <FeaturedProjectCard
                  key={repo.id}
                  repo={repo}
                  meta={FEATURED_META[repo.name] || { icon: '🚀', accent: '#6366f1', category: 'Project', highlight: '' }}
                />
              ))}
            </div>

            {/* More Projects */}
            {otherRepos.length > 0 && (
              <>
                <div className="more-projects-header reveal">
                  <h3 className="more-projects-title">More Projects</h3>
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
                </div>
                <div className="projects-grid">
                  {otherRepos.map((repo) => (
                    <ProjectCard key={repo.id} repo={repo} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function ActivitySection({ user, stats }: { user: GitHubUser | null; stats: GitHubData['stats'] | null }) {
  return (
    <section id="activity">
      <div className="container">
        <div className="section-badge reveal"><span className="dot" />GitHub Activity</div>
        <h2 className="section-title reveal reveal-delay-1">My Coding <span>Journey</span></h2>
        <p className="section-subtitle reveal reveal-delay-2">
          Contribution history and live activity metrics from GitHub.
        </p>

        <div className="activity-stats-row reveal reveal-delay-2">
          {[
            { icon: '📦', label: 'Repositories', value: stats?.totalRepos ?? 0, suffix: '' },
            { icon: '⭐', label: 'Stars Received', value: stats?.totalStars ?? 0, suffix: '' },
            { icon: '🔀', label: 'Repository Forks', value: stats?.totalForks ?? 0, suffix: '' },
            { icon: '👥', label: 'Followers', value: user?.followers ?? 0, suffix: '' },
          ].map((s, i) => (
            <div className="activity-stat" key={i}>
              <span className="activity-stat-icon">{s.icon}</span>
              <span className="activity-stat-value">
                <AnimatedCounter value={s.value} />
                {s.suffix}
              </span>
              <span className="activity-stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="github-contribution-grid reveal reveal-delay-3">
          <p className="contribution-label">GitHub Contribution Graph</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://ghchart.rshah.org/6366f1/${user?.login || 'sukitha2001'}`}
            alt="GitHub Contribution Chart"
            loading="lazy"
          />
        </div>

        {(stats?.topLanguages?.length ?? 0) > 0 && (
          <div className="top-languages reveal reveal-delay-4">
            <h3 className="top-lang-title">Top Languages</h3>
            <div className="lang-chips">
              {(stats?.topLanguages || []).map(([lang, count]) => (
                <div className="lang-chip" key={lang}>
                  <span className="lang-dot" style={{ background: getLangColor(lang) }} />
                  {lang}
                  <span className="lang-count">({count})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function ContactSection() {
  const [formState, setFormState] = useState({ name: '', email: '', subject: '', message: '' });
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
        <div className="section-badge reveal"><span className="dot" />Get In Touch</div>
        <h2 className="section-title reveal reveal-delay-1">Let&apos;s <span>Connect</span></h2>
        <p className="section-subtitle reveal reveal-delay-2">
          Looking for a data science or ML intern? I&apos;d love to hear from you.
        </p>

        <div className="contact-grid">
          <div className="contact-info reveal reveal-delay-2">
            <h3>Ready to collaborate?</h3>
            <p>Whether you have an internship opportunity, a data challenge, or just want to connect — my inbox is always open. I respond within 24 hours.</p>
            <div className="contact-links">
              {[
                { href: 'https://github.com/sukitha2001', label: 'GitHub', value: 'github.com/sukitha2001', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" /></svg>, color: '#6366f1', id: 'contact-github' },
                { href: 'https://www.linkedin.com/in/sukitha-rathnayake/', label: 'LinkedIn', value: 'sukitha-rathnayake', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="#0077B5"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>, color: '#0077B5', id: 'contact-linkedin' },
                { href: 'mailto:sukitharathnayake@gmail.com', label: 'Email', value: 'sukitharathnayake@gmail.com', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EA4335" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>, color: '#EA4335', id: 'contact-email' },
              ].map((link) => (
                <a key={link.id} href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined} className="contact-link" id={link.id}>
                  <div className="contact-link-icon" style={{ background: link.color + '18' }}>{link.icon}</div>
                  <div className="contact-link-text">
                    <span className="contact-link-label">{link.label}</span>
                    <span className="contact-link-value">{link.value}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="contact-form reveal reveal-delay-3" role="form" aria-label="Contact Form">
            <h3 className="form-title">Send a Message</h3>
            <p className="form-subtitle">Fill out the form and I&apos;ll respond within 24 hours.</p>

            {status === 'success' ? (
              <div className="form-success">
                <div className="success-icon-wrap">✅</div>
                <h4>Message Sent!</h4>
                <p>Thanks for reaching out. I&apos;ll get back to you soon.</p>
                <button className="btn-secondary" onClick={() => setStatus('idle')} style={{ marginTop: '1.5rem' }}>
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="contact-name">Name *</label>
                    <input type="text" id="contact-name" name="name" className="form-control" placeholder="Your name" value={formState.name} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-email">Email *</label>
                    <input type="email" id="contact-email" name="email" className="form-control" placeholder="your@email.com" value={formState.email} onChange={handleChange} required />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="contact-subject">Subject</label>
                  <select id="contact-subject" name="subject" className="form-control" value={formState.subject} onChange={handleChange}>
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
                  <textarea id="contact-message" name="message" className="form-control" placeholder="Tell me about the opportunity..." value={formState.message} onChange={handleChange} required rows={5} />
                </div>
                {status === 'error' && <div className="form-alert error">{errorMsg}</div>}
                <button type="submit" className="form-submit" disabled={status === 'sending'} id="contact-submit">
                  {status === 'sending' ? (
                    <><div className="loading-spinner" style={{ width: 20, height: 20, borderWidth: 2, margin: 0 }} /> Sending...</>
                  ) : 'Send Message →'}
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
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    fetch('/api/github')
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const setupObserver = useCallback(() => {
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0 }
    );
    document.querySelectorAll('section[id]').forEach((s) => observerRef.current!.observe(s));
  }, []);

  useEffect(() => {
    setupObserver();
    return () => observerRef.current?.disconnect();
  }, [setupObserver]);

  // Scroll reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
      }),
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [data]);

  return (
    <>
      <div className="bg-orbs" aria-hidden="true">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
        <div className="bg-orb bg-orb-4" />
      </div>

      <Navbar activeSection={activeSection} />

      <main className="content" role="main">
        <HeroSection user={data?.user ?? null} />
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
            <a href="https://github.com/sukitha2001" target="_blank" rel="noopener noreferrer">Sukitha Rathnayake</a>
            {' · '}
            <a href="https://nextjs.org" target="_blank" rel="noopener noreferrer">Next.js</a>
            {' · '}
            <a href="https://vercel.com" target="_blank" rel="noopener noreferrer">Vercel</a>
          </p>
        </div>
      </footer>
    </>
  );
}
