export interface RetrospectiveBook {
	title: string;
	author: string;
	yearRead: number;
	status: 'lido' | 'lendo';
	favorite: boolean;
	pages?: number;
	rating?: string;
	coverSrc: string;
}

export interface RetrospectiveStrings {
	posterKicker: string;
	posterFooterRight: string;
	titleYearRead: string;
	titleYearAll: string;
	titleYearReading: string;
	titleFavorites: string;
	titleReading: string;
	titleRead: string;
	titleAll: string;
	statusRead: string;
	statusReading: string;
	statBookSingular: string;
	statBookPlural: string;
	statPages: string;
	statFavSingular: string;
	statFavPlural: string;
}

export interface RetrospectiveOptions {
	books: RetrospectiveBook[];
	collectionFilter: string;
	statusFilter: string;
	locale: 'pt-br' | 'en';
	showTitles: boolean;
	siteHost: string;
	strings: RetrospectiveStrings;
}

export interface RetrospectiveResult {
	dataUrl: string;
	blob: Blob | null;
	filename: string;
}

// Formato fixo 9:16 (1080x1920 lógico em 2x = 2160x3840)
const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1920;
const SCALE = 2;
const OUTER_PAD_X = 60;
const OUTER_PAD_TOP = 64;
const OUTER_PAD_BOTTOM = 52;
const COLOR_BG = '#ffffff';
const COLOR_INK = '#0a0a0a';
const COLOR_INK_SECONDARY = '#3f3f3f';
const COLOR_MUTED = '#666666';
const COLOR_RULE = '#d4d4d4';

interface LayoutPlan {
	cols: number;
	rows: number;
	colGap: number;
	rowGap: number;
	cardWidth: number;
	framePadding: number;
	mediaWidth: number;
	mediaHeight: number;
	frameHeight: number;
	titleFontSize: number;
	titleLineHeight: number;
	authorFontSize: number;
	ratingFontSize: number;
	textBlockHeight: number;
	cardHeight: number;
	gridHeight: number;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
	return new Promise((resolve) => {
		if (!src) {
			resolve(null);
			return;
		}
		const img = new Image();
		img.decoding = 'async';
		img.onload = () => resolve(img);
		img.onerror = () => resolve(null);
		img.src = src;
	});
}

function drawTrackedText(
	ctx: CanvasRenderingContext2D,
	text: string,
	x: number,
	y: number,
	tracking: number,
	align: 'left' | 'center' | 'right' = 'left'
): void {
	const chars = Array.from(text);
	if (chars.length === 0) return;

	const widths = chars.map((ch) => ctx.measureText(ch).width);
	const totalWidth = widths.reduce((sum, w) => sum + w, 0) + tracking * Math.max(0, chars.length - 1);

	let cursorX = x;
	if (align === 'center') cursorX = x - totalWidth / 2;
	if (align === 'right') cursorX = x - totalWidth;

	const prevAlign = ctx.textAlign;
	ctx.textAlign = 'left';
	for (let i = 0; i < chars.length; i++) {
		ctx.fillText(chars[i], cursorX, y);
		cursorX += widths[i] + tracking;
	}
	ctx.textAlign = prevAlign;
}

function truncateLine(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
	if (ctx.measureText(text).width <= maxWidth) return text;
	let out = text.trim();
	while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
		out = out.slice(0, -1).trimEnd();
	}
	return `${out}…`;
}

function wrapLines(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
	maxLines: number
): string[] {
	const words = text.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return [];

	const lines: string[] = [];
	let current = words[0];

	for (let i = 1; i < words.length; i++) {
		const candidate = `${current} ${words[i]}`;
		if (ctx.measureText(candidate).width <= maxWidth) {
			current = candidate;
		} else {
			lines.push(current);
			current = words[i];
			if (lines.length === maxLines - 1) {
				const remaining = [current, ...words.slice(i + 1)].join(' ');
				lines.push(truncateLine(ctx, remaining, maxWidth));
				return lines;
			}
		}
	}

	lines.push(truncateLine(ctx, current, maxWidth));
	return lines.slice(0, maxLines);
}

/**
 * Converte uma capa para preto e branco com contraste editorial via pixel luminance,
 * evitando inconsistências de `ctx.filter` em versões antigas do Safari/WebKit.
 */
function createMonochromeCoverCanvas(
	img: HTMLImageElement,
	targetWidth: number,
	targetHeight: number
): HTMLCanvasElement {
	const offscreen = document.createElement('canvas');
	offscreen.width = Math.max(1, Math.round(targetWidth));
	offscreen.height = Math.max(1, Math.round(targetHeight));
	const octx = offscreen.getContext('2d');
	if (!octx) return offscreen;

	const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
	const boxAspect = offscreen.width / offscreen.height;

	let sx = 0;
	let sy = 0;
	let sw = img.naturalWidth;
	let sh = img.naturalHeight;

	if (imgAspect > boxAspect) {
		sw = img.naturalHeight * boxAspect;
		sx = (img.naturalWidth - sw) / 2;
	} else if (imgAspect < boxAspect) {
		sh = img.naturalWidth / boxAspect;
		sy = (img.naturalHeight - sh) / 2;
	}

	octx.drawImage(img, sx, sy, sw, sh, 0, 0, offscreen.width, offscreen.height);

	try {
		const imageData = octx.getImageData(0, 0, offscreen.width, offscreen.height);
		const data = imageData.data;
		const contrast = 1.08;
		for (let i = 0; i < data.length; i += 4) {
			const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
			const adjusted = Math.max(0, Math.min(255, (lum - 128) * contrast + 128));
			data[i] = adjusted;
			data[i + 1] = adjusted;
			data[i + 2] = adjusted;
		}
		octx.putImageData(imageData, 0, 0);
	} catch {
		// Se o canvas estiver tainted por algum motivo externo, mantém a imagem original.
	}

	return offscreen;
}

function createHalftonePattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
	const tile = document.createElement('canvas');
	tile.width = 5 * SCALE;
	tile.height = 5 * SCALE;
	const tctx = tile.getContext('2d');
	if (!tctx) return null;
	tctx.fillStyle = COLOR_BG;
	tctx.fillRect(0, 0, tile.width, tile.height);
	tctx.fillStyle = 'rgba(10, 10, 10, 0.065)';
	tctx.beginPath();
	tctx.arc(1.5 * SCALE, 1.5 * SCALE, 0.7 * SCALE, 0, Math.PI * 2);
	tctx.fill();
	return ctx.createPattern(tile, 'repeat');
}

function resolveHeading(options: RetrospectiveOptions): { title: string; filename: string } {
	const { collectionFilter, statusFilter, strings } = options;

	if (collectionFilter.startsWith('year-')) {
		const year = collectionFilter.replace('year-', '');
		if (statusFilter === 'lido') {
			return {
				title: `${strings.titleYearRead} ${year}`,
				filename: `retrospectiva-${year}.png`,
			};
		}
		if (statusFilter === 'lendo') {
			return {
				title: `${strings.titleYearReading} ${year}`,
				filename: `leituras-${year}-em-andamento.png`,
			};
		}
		return {
			title: `${strings.titleYearAll} ${year}`,
			filename: `retrospectiva-${year}.png`,
		};
	}

	if (collectionFilter === 'favorite') {
		return {
			title: strings.titleFavorites,
			filename: 'favoritos-biblioteca.png',
		};
	}

	if (statusFilter === 'lendo') {
		return {
			title: strings.titleReading,
			filename: 'lendo-agora.png',
		};
	}

	if (statusFilter === 'lido') {
		return {
			title: strings.titleRead,
			filename: 'livros-lidos.png',
		};
	}

	return {
		title: strings.titleAll,
		filename: 'biblioteca-vinicius-hermes.png',
	};
}

/**
 * Calcula a distribuição em colunas que maximiza o tamanho das capas mantendo
 * todo o conteúdo dentro da área útil do quadro 9:16 sem cortes nem distorções.
 */
function solveGridLayout(
	bookCount: number,
	availableWidth: number,
	availableHeight: number,
	showTitles: boolean,
	hasAnyRating: boolean
): LayoutPlan {
	const maxCols = Math.min(Math.max(1, bookCount), bookCount > 24 ? 6 : 5);
	let bestPlan: LayoutPlan | null = null;

	for (let cols = 1; cols <= maxCols; cols++) {
		const rows = Math.ceil(bookCount / cols);
		const colGap = cols >= 5 ? 16 : cols === 4 ? 20 : 26;
		const rowGap = rows >= 5 ? 18 : rows === 4 ? 22 : 28;
		const framePadding = cols >= 5 ? 6 : cols === 4 ? 8 : 10;

		const titleFontSize = cols >= 5 ? 13 : cols === 4 ? 15 : cols === 3 ? 18 : 22;
		const titleLineHeight = Math.round(titleFontSize * 1.18);
		const authorFontSize = cols >= 5 ? 11 : cols === 4 ? 13 : cols === 3 ? 15 : 17;
		const ratingFontSize = cols >= 5 ? 10 : cols === 4 ? 12 : 13;

		const ratingBlock = hasAnyRating ? ratingFontSize + 5 : 0;
		const textBlockHeight = showTitles
			? 9 + titleLineHeight * 2 + 4 + authorFontSize + ratingBlock
			: hasAnyRating
				? 8 + ratingFontSize + 2
				: 0;

		const rawWidthByCols = (availableWidth - colGap * (cols - 1)) / cols;
		const cappedWidthByCols =
			cols === 1 ? Math.min(440, rawWidthByCols) : cols === 2 ? Math.min(380, rawWidthByCols) : rawWidthByCols;

		const maxCardHeight = (availableHeight - rowGap * Math.max(0, rows - 1)) / rows;
		const maxMediaHeight = maxCardHeight - textBlockHeight - framePadding * 2;
		if (maxMediaHeight < 40) continue;

		const maxMediaWidthByHeight = maxMediaHeight / 1.5;
		const maxMediaWidthByWidth = cappedWidthByCols - framePadding * 2;
		const mediaWidth = Math.floor(Math.min(maxMediaWidthByWidth, maxMediaWidthByHeight));
		if (mediaWidth < 30) continue;

		const mediaHeight = Math.round(mediaWidth * 1.5);
		const cardWidth = mediaWidth + framePadding * 2;
		const frameHeight = mediaHeight + framePadding * 2;
		const cardHeight = frameHeight + textBlockHeight;
		const gridHeight = rows * cardHeight + Math.max(0, rows - 1) * rowGap;

		if (gridHeight > availableHeight + 1) continue;

		if (!bestPlan || mediaWidth > bestPlan.mediaWidth) {
			bestPlan = {
				cols,
				rows,
				colGap,
				rowGap,
				cardWidth,
				framePadding,
				mediaWidth,
				mediaHeight,
				frameHeight,
				titleFontSize,
				titleLineHeight,
				authorFontSize,
				ratingFontSize,
				textBlockHeight,
				cardHeight,
				gridHeight,
			};
		}
	}

	if (bestPlan) return bestPlan;

	// Fallback de segurança para acervos muito grandes
	const cols = Math.min(6, Math.max(1, bookCount));
	const rows = Math.ceil(bookCount / cols);
	const colGap = 14;
	const rowGap = 14;
	const framePadding = 5;
	const maxCardHeight = (availableHeight - rowGap * (rows - 1)) / rows;
	const mediaHeight = Math.max(40, Math.floor(maxCardHeight - framePadding * 2 - 42));
	const mediaWidth = Math.floor(mediaHeight / 1.5);
	const cardWidth = mediaWidth + framePadding * 2;
	const frameHeight = mediaHeight + framePadding * 2;
	const textBlockHeight = showTitles ? 42 : hasAnyRating ? 18 : 0;
	const cardHeight = frameHeight + textBlockHeight;

	return {
		cols,
		rows,
		colGap,
		rowGap,
		cardWidth,
		framePadding,
		mediaWidth,
		mediaHeight,
		frameHeight,
		titleFontSize: 12,
		titleLineHeight: 14,
		authorFontSize: 10,
		ratingFontSize: 9,
		textBlockHeight,
		cardHeight,
		gridHeight: rows * cardHeight + Math.max(0, rows - 1) * rowGap,
	};
}

export async function generateRetrospectiveImage(
	options: RetrospectiveOptions
): Promise<RetrospectiveResult> {
	const { books, locale, showTitles, siteHost, strings } = options;

	await Promise.allSettled([
		document.fonts.load('800 62px "Playfair Display"'),
		document.fonts.load('700 18px "Playfair Display"'),
		document.fonts.load('italic 14px "Newsreader"'),
		document.fonts.load('500 12px "IBM Plex Mono"'),
	]);
	await document.fonts.ready;

	const loadedImages = await Promise.all(books.map((book) => loadImage(book.coverSrc)));
	const hasAnyRating = books.some((book) => Boolean(book.rating?.trim()));

	const contentWidth = CANVAS_WIDTH - OUTER_PAD_X * 2;
	const headerHeight = 166;
	const gridAreaTop = OUTER_PAD_TOP + headerHeight + 34;
	const footerHeight = 34;
	const footerTopY = CANVAS_HEIGHT - OUTER_PAD_BOTTOM - footerHeight;
	const gridAreaBottom = footerTopY - 30;
	const availableGridHeight = gridAreaBottom - gridAreaTop;

	const plan = solveGridLayout(
		books.length,
		contentWidth,
		availableGridHeight,
		showTitles,
		hasAnyRating
	);

	const canvas = document.createElement('canvas');
	canvas.width = CANVAS_WIDTH * SCALE;
	canvas.height = CANVAS_HEIGHT * SCALE;
	const ctx = canvas.getContext('2d');
	if (!ctx) {
		throw new Error('Canvas 2D context unavailable');
	}

	// Fundo editorial com leve halftone
	const pattern = createHalftonePattern(ctx);
	if (pattern) {
		ctx.fillStyle = pattern;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
	} else {
		ctx.fillStyle = COLOR_BG;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
	}

	ctx.scale(SCALE, SCALE);

	// Marcas de registro (+) nos quatro cantos
	ctx.fillStyle = COLOR_MUTED;
	ctx.font = '400 12px "IBM Plex Mono", monospace';
	ctx.textBaseline = 'top';
	ctx.textAlign = 'left';
	ctx.fillText('+', 28, 26);
	ctx.textAlign = 'right';
	ctx.fillText('+', CANVAS_WIDTH - 28, 26);
	ctx.textAlign = 'left';
	ctx.fillText('+', 28, CANVAS_HEIGHT - 38);
	ctx.textAlign = 'right';
	ctx.fillText('+', CANVAS_WIDTH - 28, CANVAS_HEIGHT - 38);

	// Cabeçalho (Masthead)
	const centerX = CANVAS_WIDTH / 2;
	let cursorY = OUTER_PAD_TOP;

	ctx.fillStyle = COLOR_INK;
	ctx.font = '500 12px "IBM Plex Mono", monospace';
	ctx.textBaseline = 'top';
	drawTrackedText(ctx, strings.posterKicker.toUpperCase(), centerX, cursorY, 2.2, 'center');
	cursorY += 28;

	const { title, filename } = resolveHeading(options);
	ctx.fillStyle = COLOR_INK;
	ctx.font = '800 62px "Playfair Display", Georgia, serif';
	ctx.textAlign = 'center';
	ctx.fillText(title, centerX, cursorY, contentWidth);
	cursorY += 76;

	// Estatísticas da seleção
	const totalPages = books.reduce((sum, b) => sum + (b.pages ?? 0), 0);
	const favCount = books.filter((b) => b.favorite).length;
	const numFmt = new Intl.NumberFormat(locale === 'pt-br' ? 'pt-BR' : 'en-US');

	const statParts = [
		`${books.length} ${books.length === 1 ? strings.statBookSingular : strings.statBookPlural}`,
		...(totalPages > 0 ? [`${numFmt.format(totalPages)} ${strings.statPages}`] : []),
		...(favCount > 0
			? [`${favCount} ${favCount === 1 ? strings.statFavSingular : strings.statFavPlural}`]
			: []),
	];

	ctx.fillStyle = COLOR_INK_SECONDARY;
	ctx.font = '400 12px "IBM Plex Mono", monospace';
	drawTrackedText(ctx, statParts.join(' · ').toUpperCase(), centerX, cursorY, 1.5, 'center');
	cursorY += 32;

	// Filete duplo inferior do masthead (border-bottom: 3px double #0a0a0a)
	ctx.fillStyle = COLOR_INK;
	ctx.fillRect(OUTER_PAD_X, cursorY, contentWidth, 2);
	ctx.fillRect(OUTER_PAD_X, cursorY + 4, contentWidth, 1);

	// Centralização ótica da grade dentro da área 9:16
	const extraVertical = Math.max(0, availableGridHeight - plan.gridHeight);
	const gridStartY = gridAreaTop + Math.round(extraVertical * 0.44);
	const totalGridRowWidth = plan.cols * plan.cardWidth + (plan.cols - 1) * plan.colGap;
	const gridStartX = OUTER_PAD_X + Math.round((contentWidth - totalGridRowWidth) / 2);

	books.forEach((book, index) => {
		const col = index % plan.cols;
		const row = Math.floor(index / plan.cols);
		const x = gridStartX + col * (plan.cardWidth + plan.colGap);
		const y = gridStartY + row * (plan.cardHeight + plan.rowGap);

		// Moldura externa (book-card__frame)
		ctx.fillStyle = COLOR_BG;
		ctx.fillRect(x, y, plan.cardWidth, plan.frameHeight);
		ctx.strokeStyle = COLOR_INK;
		ctx.lineWidth = 1;
		ctx.strokeRect(x + 0.5, y + 0.5, plan.cardWidth - 1, plan.frameHeight - 1);

		const mediaX = x + plan.framePadding;
		const mediaY = y + plan.framePadding;

		const loadedImg = loadedImages[index];
		if (loadedImg) {
			const monoCanvas = createMonochromeCoverCanvas(
				loadedImg,
				plan.mediaWidth * SCALE,
				plan.mediaHeight * SCALE
			);
			ctx.drawImage(monoCanvas, mediaX, mediaY, plan.mediaWidth, plan.mediaHeight);
		} else {
			ctx.fillStyle = '#f5f5f5';
			ctx.fillRect(mediaX, mediaY, plan.mediaWidth, plan.mediaHeight);
			ctx.fillStyle = COLOR_MUTED;
			ctx.font = 'italic 14px "Playfair Display", Georgia, serif';
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillText(
				truncateLine(ctx, book.title, plan.mediaWidth - 16),
				mediaX + plan.mediaWidth / 2,
				mediaY + plan.mediaHeight / 2
			);
			ctx.textBaseline = 'top';
		}

		// Vinco sutil de lombada (book-card__media::after)
		ctx.fillStyle = 'rgba(10, 10, 10, 0.24)';
		ctx.fillRect(mediaX + 6, mediaY, 1, plan.mediaHeight);
		ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
		ctx.fillRect(mediaX + 7, mediaY, 1, plan.mediaHeight);

		// Borda interna da capa
		ctx.strokeStyle = COLOR_RULE;
		ctx.lineWidth = 1;
		ctx.strokeRect(mediaX + 0.5, mediaY + 0.5, plan.mediaWidth - 1, plan.mediaHeight - 1);

		// Selo de favorito (★) no canto superior direito
		if (book.favorite) {
			const badgeSize = plan.cols >= 5 ? 18 : 22;
			const bx = x + plan.cardWidth - 4 - badgeSize;
			const by = y + 4;
			ctx.fillStyle = COLOR_INK;
			ctx.fillRect(bx, by, badgeSize, badgeSize);
			ctx.strokeStyle = COLOR_BG;
			ctx.lineWidth = 1;
			ctx.strokeRect(bx + 0.5, by + 0.5, badgeSize - 1, badgeSize - 1);
			ctx.fillStyle = COLOR_BG;
			ctx.font = `400 ${plan.cols >= 5 ? 10 : 12}px "Apple Symbols", "Segoe UI Symbol", sans-serif`;
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillText('★', bx + badgeSize / 2, by + badgeSize / 2 + 0.5);
			ctx.textBaseline = 'top';
		}

		// Selo de status "Lendo" no canto superior esquerdo
		if (book.status === 'lendo') {
			ctx.font = '500 9px "IBM Plex Mono", monospace';
			const label = strings.statusReading.toUpperCase();
			const pillW = ctx.measureText(label).width + 10;
			const pillH = 17;
			const px = x + 4;
			const py = y + 4;
			ctx.fillStyle = COLOR_INK;
			ctx.fillRect(px, py, pillW, pillH);
			ctx.strokeStyle = COLOR_BG;
			ctx.lineWidth = 1;
			ctx.strokeRect(px + 0.5, py + 0.5, pillW - 1, pillH - 1);
			ctx.fillStyle = COLOR_BG;
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.fillText(label, px + pillW / 2, py + pillH / 2 + 0.5);
			ctx.textBaseline = 'top';
		}

		const rating = book.rating?.trim() ?? '';

		// Título, autor e classificação abaixo da capa
		if (showTitles) {
			let textY = y + plan.frameHeight + 9;
			ctx.textAlign = 'left';
			ctx.textBaseline = 'top';
			ctx.fillStyle = COLOR_INK;
			ctx.font = `700 ${plan.titleFontSize}px "Playfair Display", Georgia, serif`;
			const lines = wrapLines(ctx, book.title, plan.cardWidth, 2);
			for (const line of lines) {
				ctx.fillText(line, x, textY);
				textY += plan.titleLineHeight;
			}

			const authorY = y + plan.frameHeight + 9 + plan.titleLineHeight * 2 + 3;
			ctx.fillStyle = COLOR_INK_SECONDARY;
			ctx.font = `italic 400 ${plan.authorFontSize}px "Newsreader", Georgia, serif`;
			const authorLine = truncateLine(ctx, book.author, plan.cardWidth);
			ctx.fillText(authorLine, x, authorY);

			if (rating) {
				const ratingY = authorY + plan.authorFontSize + 5;
				ctx.fillStyle = COLOR_INK;
				ctx.font = `500 ${plan.ratingFontSize}px "IBM Plex Mono", "Apple Symbols", "Segoe UI Symbol", sans-serif`;
				drawTrackedText(ctx, rating, x, ratingY, 1.4, 'left');
			}
		} else if (rating) {
			const ratingY = y + plan.frameHeight + 8;
			ctx.fillStyle = COLOR_INK;
			ctx.font = `500 ${plan.ratingFontSize}px "IBM Plex Mono", "Apple Symbols", "Segoe UI Symbol", sans-serif`;
			ctx.textBaseline = 'top';
			drawTrackedText(ctx, rating, x + plan.cardWidth / 2, ratingY, 1.4, 'center');
		}
	});

	// Rodapé editorial (Colophon) com endereço do site
	ctx.fillStyle = COLOR_INK;
	ctx.fillRect(OUTER_PAD_X, footerTopY, contentWidth, 1);

	const footerTextY = footerTopY + 14;
	ctx.fillStyle = COLOR_MUTED;
	ctx.font = '500 11px "IBM Plex Mono", monospace';
	ctx.textBaseline = 'top';
	drawTrackedText(ctx, strings.posterKicker.toUpperCase(), OUTER_PAD_X, footerTextY, 1.4, 'left');
	drawTrackedText(ctx, siteHost.toUpperCase(), CANVAS_WIDTH - OUTER_PAD_X, footerTextY, 1.4, 'right');

	const dataUrl = canvas.toDataURL('image/png');
	const blob = await new Promise<Blob | null>((resolve) => {
		canvas.toBlob((b) => resolve(b), 'image/png');
	});

	return { dataUrl, blob, filename };
}
