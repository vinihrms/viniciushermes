/**
 * CONFIGURAÇÃO DE PROJETOS (GITHUB)
 * ---------------------------------
 * Controla como os repositórios públicos de github.com/vinihrms são puxados,
 * filtrados e destacados automaticamente na página /projetos e na primeira página.
 */

export interface FallbackGitHubRepo {
	name: string;
	description: string | null;
	html_url: string;
	homepage: string | null;
	language: string | null;
	stargazers_count: number;
	pushed_at: string;
	fork: boolean;
	archived: boolean;
	topics?: string[];
}

export const githubProjectsConfig = {
	username: 'vinihrms',
	excludeForks: true,
	excludeArchived: true,
	/** Nomes exatos de repositórios ocultados do site */
	excludeRepos: [
		'backend-biorehab',
		'frontend-biorehab',
		'viniciushermes',
		'testes-rotas-biorehab',
		'vinihrms',
		'entendendo-algoritmos',
		'beecrowd',
		'goapi',
		'somador_subtrator_8bits',
		'Pratica-01-Introducao-ao-VHDL',
		'food-delivery',
		'aula--web-23-e-29---02',
		'mini-blog---evo-blog',
	],
	/** Repositórios destacados em cards no topo de /projetos e priorizados na Primeira Página */
	featuredRepos: ['UnioBox', 'NEANDER-SD'],
	/** Títulos formatados opcionais */
	customTitles: {
		'NEANDER-SD': 'NEANDER · Sistemas Digitais',
		'PET-Site': 'PET Computação — Site Oficial',
		ALG: 'Algoritmos (Unioeste)',
		site_divulgacao_curso_informatica_CCM: 'Site de Divulgação · Curso de Informática CCM',
	} as Record<string, string>,
	/** Descrições personalizadas em PT e EN */
	customDescriptions: {
		UnioBox: {
			pt: 'Transformando TV Boxes apreendidas em computadores educacionais prontos para uso em escolas através da descaracterização.',
			en: 'Repurposing seized TV Boxes into educational computers ready for schools through de-characterization and reimaging.',
		},
		'NEANDER-SD': {
			pt: 'Implementação em VHDL do computador teórico NEANDER, desenvolvida na disciplina de Sistemas Digitais (1º ano de Ciência da Computação — Unioeste, 2026).',
			en: 'VHDL implementation of the NEANDER theoretical computer developed for Digital Systems (1st year of Computer Science — Unioeste, 2026).',
		},
		'Linguagem-de-Montagem': {
			pt: 'Exercícios e trabalhos da matéria Linguagem de Montagem do 2º ano de Ciência da Computação na Unioeste (2026).',
			en: 'Exercises and assignments for Assembly Language in the 2nd year of Computer Science at Unioeste (2026).',
		},
		'Estrutura-de-Dados': {
			pt: 'Exercícios e trabalhos da matéria Estrutura de Dados do 2º ano de Ciência da Computação na Unioeste (2026).',
			en: 'Exercises and assignments for Data Structures in the 2nd year of Computer Science at Unioeste (2026).',
		},
		'Calculo-Numerico-Computacional': {
			pt: 'Exercícios e trabalhos da matéria Cálculo Numérico Computacional do 2º ano de Ciência da Computação na Unioeste (2026).',
			en: 'Exercises and assignments for Computational Numerical Analysis in the 2nd year of Computer Science at Unioeste (2026).',
		},
		ALG: {
			pt: 'Exercícios e trabalhos da matéria Algoritmos do 1º ano de Ciência da Computação na Unioeste (2025).',
			en: 'Exercises and assignments for Algorithms in the 1st year of Computer Science at Unioeste (2025).',
		},
		'pergunte-ao-trinca-ferro': {
			pt: 'Aplicação web interativa desenvolvida em Vue para a 4ª avaliação de Tecnologias para Desenvolvimento de Sistemas (2º ano de Ciência da Computação — Unioeste, 2026).',
			en: 'Interactive web application built in Vue for the 4th assessment of Systems Development Technologies (2nd year of Computer Science — Unioeste, 2026).',
		},
		shakesGPT: {
			pt: 'Experimento de geração de texto em Python inspirado em Shakespeare.',
			en: 'Shakespeare-inspired text generation experiment in Python.',
		},
		'PET-Site': {
			pt: 'Website oficial do PET Computação — Unioeste, construído com Vite, React (TypeScript) e Bootstrap. Em coautoria com os autores principais Gabriel Costa e Thiago Dupim.',
			en: 'Official website of PET Computação — Unioeste, built with Vite, React (TypeScript), and Bootstrap. Co-authored with lead authors Gabriel Costa and Thiago Dupim.',
		},
	} as Record<string, { pt: string; en: string }>,
};

/**
 * Snapshot local de fallback caso o build seja executado sem conexão de rede
 * ou atinja limite temporário da API pública do GitHub.
 */
export const fallbackGitHubRepos: FallbackGitHubRepo[] = [
	{
		name: 'UnioBox',
		description: null,
		html_url: 'https://github.com/vinihrms/UnioBox',
		homepage: null,
		language: 'Shell',
		stargazers_count: 0,
		pushed_at: '2026-11-25T18:06:53Z',
		fork: false,
		archived: false,
	},
	{
		name: 'NEANDER-SD',
		description: null,
		html_url: 'https://github.com/vinihrms/NEANDER-SD',
		homepage: null,
		language: 'VHDL',
		stargazers_count: 0,
		pushed_at: '2026-03-28T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'Linguagem-de-Montagem',
		description: null,
		html_url: 'https://github.com/vinihrms/Linguagem-de-Montagem',
		homepage: null,
		language: 'Assembly',
		stargazers_count: 0,
		pushed_at: '2026-12-02T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'Conexoes-de-Circuito-Recozimento-Simulado',
		description:
			'Trabalho de estudo do problema de Conexões de Circuito (grafos), resolvido com Recozimento Simulado',
		html_url: 'https://github.com/vinihrms/Conexoes-de-Circuito-Recozimento-Simulado',
		homepage: null,
		language: 'Python',
		stargazers_count: 0,
		pushed_at: '2026-11-13T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'Designacao-Generalizada-Algoritmo-Genetico',
		description:
			'Trabalho de estudo do Problema da Designacao Generalizada, resolvido com Algoritmo Genético.',
		html_url: 'https://github.com/vinihrms/Designacao-Generalizada-Algoritmo-Genetico',
		homepage: null,
		language: 'Python',
		stargazers_count: 0,
		pushed_at: '2026-11-13T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'Mochila-Binaria-Algoritmo-Genetico',
		description:
			'Trabalho de estudo do Problema da Mochila Binária, resolvido com Algoritmo Genético.',
		html_url: 'https://github.com/vinihrms/Mochila-Binaria-Algoritmo-Genetico',
		homepage: null,
		language: 'Python',
		stargazers_count: 0,
		pushed_at: '2026-11-13T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'pergunte-ao-trinca-ferro',
		description: null,
		html_url: 'https://github.com/vinihrms/pergunte-ao-trinca-ferro',
		homepage: 'https://pergunte-ao-trinca-ferro.vercel.app',
		language: 'Vue',
		stargazers_count: 0,
		pushed_at: '2026-11-06T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'Estrutura-de-Dados',
		description: null,
		html_url: 'https://github.com/vinihrms/Estrutura-de-Dados',
		homepage: null,
		language: 'C++',
		stargazers_count: 0,
		pushed_at: '2026-10-31T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'shakesGPT',
		description: null,
		html_url: 'https://github.com/vinihrms/shakesGPT',
		homepage: null,
		language: 'Python',
		stargazers_count: 0,
		pushed_at: '2026-10-16T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'One-Max-Problem',
		description: null,
		html_url: 'https://github.com/vinihrms/One-Max-Problem',
		homepage: null,
		language: null,
		stargazers_count: 0,
		pushed_at: '2026-10-01T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'calculadora-flutter',
		description: 'Simples calculadora em Flutter e Dart para a 3a avaliação de TDS',
		html_url: 'https://github.com/vinihrms/calculadora-flutter',
		homepage: null,
		language: 'Dart',
		stargazers_count: 0,
		pushed_at: '2026-09-15T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'Conversor-de-Temperatura',
		description: null,
		html_url: 'https://github.com/vinihrms/Conversor-de-Temperatura',
		homepage: null,
		language: 'Java',
		stargazers_count: 0,
		pushed_at: '2026-09-09T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'Calculo-Numerico-Computacional',
		description: null,
		html_url: 'https://github.com/vinihrms/Calculo-Numerico-Computacional',
		homepage: null,
		language: 'Scilab',
		stargazers_count: 0,
		pushed_at: '2026-06-29T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'PET-Site',
		description:
			'Website oficial do PET Computação - Unioeste, construído com Vite + React (TS) e Bootstrap.',
		html_url: 'https://github.com/vinihrms/PET-Site',
		homepage: null,
		language: null,
		stargazers_count: 0,
		pushed_at: '2026-03-28T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'ALG',
		description: null,
		html_url: 'https://github.com/vinihrms/ALG',
		homepage: null,
		language: 'C',
		stargazers_count: 0,
		pushed_at: '2025-09-18T00:00:00Z',
		fork: false,
		archived: false,
	},
	{
		name: 'site_divulgacao_curso_informatica_CCM',
		description: null,
		html_url: 'https://github.com/vinihrms/site_divulgacao_curso_informatica_CCM',
		homepage: 'https://vinihrms.github.io/site_divulgacao_curso_informatica_CCM/index.html',
		language: 'HTML',
		stargazers_count: 0,
		pushed_at: '2024-06-21T00:00:00Z',
		fork: false,
		archived: false,
	},
];
