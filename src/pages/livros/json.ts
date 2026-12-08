import type { APIRoute } from 'astro';
import { getLocalizedBooks } from '../../lib/content';

export const GET: APIRoute = async () => {
	const books = await getLocalizedBooks('pt-br');

	const payload = books.map(({ entry }) => ({
		title: entry.data.title,
		author: entry.data.author,
	}));

	return new Response(JSON.stringify(payload, null, 2), {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
		},
	});
};
