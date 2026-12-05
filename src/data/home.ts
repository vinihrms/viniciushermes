/**
 * CURADORIA DA PRIMEIRA PÁGINA ( / e /en )
 * ----------------------------------------
 * A capa monta automaticamente os destaques mais recentes de Edições, Now,
 * Livros, Galeria e Projetos (GitHub). Ajuste os limites abaixo conforme preferir.
 */

export const homeConfig = {
	/** Slug opcional para fixar uma edição específica como manchete principal */
	pinnedPostSlug: undefined as string | undefined,
	/** Quantidade máxima de itens em cada lista da primeira página */
	maxRecentPosts: 5,
	maxRecentBooks: 5,
	maxProjects: 5,
	maxGalleryItems: 4,
};
