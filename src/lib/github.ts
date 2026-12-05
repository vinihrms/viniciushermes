import {
	fallbackGitHubRepos,
	githubProjectsConfig,
	type FallbackGitHubRepo,
} from '../data/projects';
import type { Locale } from '../i18n/ui';

export interface GitHubProjectItem {
	name: string;
	displayName: string;
	description: string;
	repoUrl: string;
	demoUrl?: string;
	language?: string;
	stars: number;
	updatedAt: Date;
	featured: boolean;
}

let cachedRawRepos: Promise<FallbackGitHubRepo[]> | null = null;

function formatRepoDisplayName(name: string): string {
	return name.replace(/[-_]+/g, ' ');
}

async function fetchRawRepos(): Promise<FallbackGitHubRepo[]> {
	const { username } = githubProjectsConfig;
	const endpoint = `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=50&sort=pushed`;

	const headers: Record<string, string> = {
		Accept: 'application/vnd.github+json',
		'User-Agent': 'viniciushermes-editorial-site',
	};

	const token = import.meta.env.GITHUB_TOKEN ?? process.env.GITHUB_TOKEN;
	if (token) {
		headers.Authorization = `Bearer ${token}`;
	}

	try {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), 5000);
		const response = await fetch(endpoint, { headers, signal: controller.signal });
		clearTimeout(timeout);

		if (!response.ok) {
			return fallbackGitHubRepos;
		}

		const data = (await response.json()) as unknown;
		if (!Array.isArray(data)) {
			return fallbackGitHubRepos;
		}

		return data as FallbackGitHubRepo[];
	} catch {
		return fallbackGitHubRepos;
	}
}

export async function getGitHubProjects(locale: Locale): Promise<GitHubProjectItem[]> {
	if (!cachedRawRepos) {
		cachedRawRepos = fetchRawRepos();
	}

	const rawRepos = await cachedRawRepos;
	const excluded = new Set(githubProjectsConfig.excludeRepos.map((r) => r.toLowerCase()));
	const featuredOrder = new Map(
		githubProjectsConfig.featuredRepos.map((name, index) => [name.toLowerCase(), index])
	);

	const filtered = rawRepos.filter((repo) => {
		if (!repo || !repo.name) return false;
		if (githubProjectsConfig.excludeForks && repo.fork) return false;
		if (githubProjectsConfig.excludeArchived && repo.archived) return false;
		if (excluded.has(repo.name.toLowerCase())) return false;
		return true;
	});

	const mapped: GitHubProjectItem[] = filtered.map((repo) => {
		const custom = githubProjectsConfig.customDescriptions[repo.name];
		const customDesc = custom ? (locale === 'pt-br' ? custom.pt : custom.en) : undefined;
		const fallbackDesc =
			locale === 'pt-br'
				? repo.language
					? `Repositório em ${repo.language}`
					: 'Repositório público no GitHub'
				: repo.language
					? `Repository in ${repo.language}`
					: 'Public repository on GitHub';

		const cleanHomepage =
			repo.homepage && repo.homepage.trim().startsWith('http')
				? repo.homepage.trim()
				: undefined;

		return {
			name: repo.name,
			displayName:
				githubProjectsConfig.customTitles[repo.name] ?? formatRepoDisplayName(repo.name),
			description: customDesc ?? repo.description?.trim() ?? fallbackDesc,
			repoUrl: repo.html_url,
			demoUrl: cleanHomepage,
			language: repo.language ?? undefined,
			stars: repo.stargazers_count ?? 0,
			updatedAt: new Date(repo.pushed_at),
			featured: featuredOrder.has(repo.name.toLowerCase()),
		};
	});

	return mapped.sort((a, b) => {
		const aFeat = featuredOrder.get(a.name.toLowerCase());
		const bFeat = featuredOrder.get(b.name.toLowerCase());
		if (aFeat !== undefined && bFeat !== undefined) return aFeat - bFeat;
		if (aFeat !== undefined) return -1;
		if (bFeat !== undefined) return 1;
		return b.updatedAt.getTime() - a.updatedAt.getTime();
	});
}
