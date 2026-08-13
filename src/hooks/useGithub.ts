import { useState, useEffect } from 'react';

export interface GithubRepo {
  name: string;
  description: string;
  language: string;
  updated_at: string;
  html_url: string;
  private: boolean;
  stargazers_count: number;
}

export const DEVICON_MAPPING: Record<string, string> = {
  'TypeScript': 'devicon-typescript-plain colored',
  'JavaScript': 'devicon-javascript-plain colored',
  'Python': 'devicon-python-plain colored',
  'Jupyter Notebook': 'devicon-jupyter-plain colored',
  'HTML': 'devicon-html5-plain colored',
  'CSS': 'devicon-css3-plain colored',
  'C': 'devicon-c-plain colored',
  'C++': 'devicon-cplusplus-plain colored',
  'Java': 'devicon-java-plain colored',
  'PHP': 'devicon-php-plain colored',
  'Go': 'devicon-go-plain colored',
  'Ruby': 'devicon-ruby-plain colored',
  'Shell': 'devicon-bash-plain colored',
  'Rust': 'devicon-rust-plain colored',
  'Vue': 'devicon-vuejs-plain colored',
  'SCSS': 'devicon-sass-original colored',
  'Dart': 'devicon-dart-plain colored',
  'Kotlin': 'devicon-kotlin-plain colored',
  'Swift': 'devicon-swift-plain colored',
  'C#': 'devicon-csharp-plain colored',
  'Objective-C': 'devicon-objectivec-plain colored',
};

// Global cache to prevent multiple components from fetching independently
let globalReposCache: GithubRepo[] | null = null;
let globalLangsCache: string[] | null = null;

export function useGithub() {
  const [repos, setRepos] = useState<GithubRepo[]>(globalReposCache || []);
  const [topLanguages, setTopLanguages] = useState<string[]>(globalLangsCache || []);
  const [loading, setLoading] = useState(!globalReposCache);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (globalReposCache) {
      return;
    }

    async function fetchGithub() {
      try {
        setLoading(true);
        const res = await fetch('/api/github');
        if (!res.ok) {
          throw new Error('Failed to fetch github data');
        }
        const data: GithubRepo[] = await res.json();
        
        globalReposCache = data;
        setRepos(data);

        // Calculate top languages
        const langCounts: Record<string, number> = {};
        data.forEach(repo => {
          if (repo.language) {
            langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
          }
        });

        const sortedLangs = Object.entries(langCounts)
          .sort((a, b) => b[1] - a[1])
          .map(([lang]) => lang);
        
        globalLangsCache = sortedLangs;
        setTopLanguages(sortedLangs);

      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchGithub();
  }, []);

  return { repos, topLanguages, loading, error };
}
