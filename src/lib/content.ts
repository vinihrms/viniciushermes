import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/ui';
import { extractLocaleFromEntryId, extractSlugFromEntryId } from '../i18n/utils';

export type PostEntry = CollectionEntry<'posts'>;
export type BookEntry = CollectionEntry<'books'>;
export type ProjectEntry = CollectionEntry<'projects'>;
export type GalleryEntry = CollectionEntry<'gallery'>;
export type NowEntry = CollectionEntry<'now'>;

export interface LocalizedEntry<T> {
	entry: T;
	slug: string;
	isFallback: boolean;
}

function dedupeByLocale<T extends { id: string; data: { draft?: boolean } }>(
	entries: T[],
	locale: Locale
): LocalizedEntry<T>[] {
	const visible = entries.filter((item) => !item.data.draft);
	const bySlug = new Map<string, { preferred?: T; fallback?: T }>();

	for (const entry of visible) {
		const entryLocale = extractLocaleFromEntryId(entry.id);
		const slug = extractSlugFromEntryId(entry.id);
		const bucket = bySlug.get(slug) ?? {};

		if (entryLocale === locale) {
			bucket.preferred = entry;
		} else if (entryLocale === 'pt-br') {
			bucket.fallback = entry;
		} else if (!bucket.fallback) {
			bucket.fallback = entry;
		}
		bySlug.set(slug, bucket);
	}

	const resolved: LocalizedEntry<T>[] = [];
	for (const [slug, bucket] of bySlug.entries()) {
		if (bucket.preferred) {
			resolved.push({ entry: bucket.preferred, slug, isFallback: false });
		} else if (bucket.fallback) {
			resolved.push({ entry: bucket.fallback, slug, isFallback: true });
		}
	}

	return resolved;
}

export async function getLocalizedPosts(locale: Locale): Promise<LocalizedEntry<PostEntry>[]> {
	const entries = await getCollection('posts');
	return dedupeByLocale(entries, locale).sort(
		(a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime()
	);
}

export async function getLocalizedBooks(locale: Locale): Promise<LocalizedEntry<BookEntry>[]> {
	const entries = await getCollection('books');
	return dedupeByLocale(entries, locale).sort((a, b) => {
		if (a.entry.data.status !== b.entry.data.status) {
			return a.entry.data.status === 'lendo' ? -1 : 1;
		}
		const timeA =
			a.entry.data.completedDate?.getTime() ?? new Date(a.entry.data.yearRead, 11, 31).getTime();
		const timeB =
			b.entry.data.completedDate?.getTime() ?? new Date(b.entry.data.yearRead, 11, 31).getTime();
		return timeB - timeA;
	});
}

export async function getLocalizedProjects(locale: Locale): Promise<LocalizedEntry<ProjectEntry>[]> {
	const entries = await getCollection('projects');
	return dedupeByLocale(entries, locale).sort(
		(a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime()
	);
}

export async function getLocalizedNows(locale: Locale): Promise<LocalizedEntry<NowEntry>[]> {
	const entries = await getCollection('now');
	return dedupeByLocale(entries, locale).sort(
		(a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime()
	);
}

export async function getLatestNow(locale: Locale): Promise<LocalizedEntry<NowEntry> | undefined> {
	const all = await getLocalizedNows(locale);
	return all[0];
}

export async function getGalleryItems(): Promise<GalleryEntry[]> {
	return getCollection('gallery');
}
