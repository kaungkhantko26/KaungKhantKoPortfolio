import { useEffect, useState } from 'react';
import { githubSnapshot, type GitHubSnapshot, type Repo } from '../data/github';

const API = `https://api.github.com/users/${githubSnapshot.login}/repos?per_page=100&sort=pushed`;
const HIDE_LANGUAGES = new Set(['PLpgSQL']);

/** Hand-picked projects shown on the developer route, newest first. */
const FEATURED: { repo: string; title: string; blurb: string; homepage?: string }[] = [
  {
    repo: 'SafeMind',
    title: 'SafeMind',
    blurb: 'A cybersecurity MVP focused on practical, everyday online safety for people who are not security experts.',
  },
  {
    repo: 'Augorithm',
    title: 'Augorithm',
    blurb: 'Visual pseudocode editor, flowchart generator, and algorithm runner that helps students see how code executes.',
  },
  {
    repo: 'MacLinker',
    title: 'MacLinker',
    blurb: 'One keyboard and mouse across your Macs: an open-source alternative to Universal Control over Wi-Fi, Ethernet or USB-C.',
  },
];

/**
 * Smaller builds worth a look. This is an allowlist on purpose: new, test and
 * half-finished repos never show up here unless they are added by hand.
 * Projects with their own case study (Austonian Hub, Pyan Thone) stay out.
 */
const MORE: { repo: string; title: string; blurb: string }[] = [
  { repo: 'nothing-phone', title: 'Nothing Phone toolkit', blurb: 'Diagnostic and repair command-line toolkit for Nothing and CMF phones, over ADB.' },
  { repo: 'Ktool', title: 'Ktool', blurb: 'Ethical security toolkit for learning reconnaissance and analysis in a controlled lab.' },
  { repo: 'climate-risk-prototype', title: 'Climate Risk', blurb: 'Prototype for modeling and visualizing climate-related risk data.' },
  { repo: 'Bee', title: 'Bee', blurb: 'Home service booking that connects customers with service providers.' },
  { repo: 'BizMap', title: 'BizMap', blurb: "Map of van routes and township locations for Yangon's sales teams." },
  { repo: 'hexora', title: 'Hexora', blurb: 'Lightweight lyrics site for finding, organizing and reading songs in one place.' },
];

export type FeaturedRepo = {
  name: string;
  title: string;
  description: string;
  language: string;
  stars: number;
  url: string;
  homepage: string;
};

/**
 * The committed snapshot in src/data/github.ts renders immediately; a live call
 * to the public GitHub API then refreshes the counts on mount. The API allows 60
 * unauthenticated requests per hour per IP — plenty for a portfolio — and any
 * failure just keeps the snapshot. The featured list is curated (FEATURED above);
 * GitHub only supplies its live stars / language / links.
 */
export function useGitHub() {
  const [data, setData] = useState<GitHubSnapshot>(githubSnapshot);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(API, { headers: { Accept: 'application/vnd.github+json' } })
      .then(res => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((raw: unknown) => {
        if (!active || !Array.isArray(raw)) return;
        const own = raw.filter(r => r && !r.fork);
        const repos: Repo[] = own
          .map(r => ({
            name: r.name,
            description: (r.description ?? '').trim(),
            language: r.language ?? '',
            stars: r.stargazers_count ?? 0,
            url: r.html_url,
            homepage: (r.homepage ?? '').trim(),
            pushedAt: r.pushed_at ?? '',
          }))
          .sort((a, b) => b.stars - a.stars || b.pushedAt.localeCompare(a.pushedAt));
        const languages = [...new Set(repos.map(r => r.language).filter(l => l && !HIDE_LANGUAGES.has(l)))].sort();
        setData({
          ...githubSnapshot,
          publicRepos: own.length,
          languages,
          deployedCount: repos.filter(r => r.homepage).length,
          fetchedAt: new Date().toISOString(),
          repos,
        });
        setLive(true);
      })
      .catch(() => {
        /* keep the committed snapshot */
      });
    return () => {
      active = false;
    };
  }, []);

  const resolve = (f: { repo: string; title: string; blurb: string; homepage?: string }): FeaturedRepo => {
    const r = data.repos.find(x => x.name.toLowerCase() === f.repo.toLowerCase());
    return {
      name: f.repo,
      title: f.title,
      description: f.blurb,
      language: r?.language ?? '',
      stars: r?.stars ?? 0,
      url: r?.url ?? `${data.profileUrl}/${f.repo}`,
      homepage: f.homepage ?? r?.homepage ?? '',
    };
  };

  return { ...data, featured: FEATURED.map(resolve), more: MORE.map(resolve), live };
}
