export const siteConfig = {
	name: 'Vinícius Hermes',
	email: 'vinicius.hermes@unioeste.br',
	/**
	 * Modo "Jornal em Impressão":
	 * - `true`: redireciona todas as páginas para /em-impressao
	 * - `false`: libera o site normalmente
	 * Dica: mesmo com `true`, acesse `/?preview=1` para navegar pelo site completo.
	 */
	maintenanceMode: false,
	maintenancePath: '/em-impressao',
	links: {
		github: 'https://github.com/vinihrms',
		linkedin: 'https://www.linkedin.com/in/vinicius-hermes-795227260/',
		email: 'mailto:vinicius.hermes@unioeste.br',
	},
} as const;
