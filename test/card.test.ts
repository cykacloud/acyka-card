import { Acyka } from '@acyka/api';
import { expect, test } from 'bun:test';
import { badge, card, esc, wide, wrap } from '../src/draw';
import { answer } from '../src/index';
import { keep } from '../src/keep';
import { who, type Who } from '../src/who';

const himmel: Who = {
	nickname: 'himmel',
	avatar: null,
	anime: { name: 'Frieren', originalName: 'Sousou no Frieren', poster: null, episodes: 28, year: 2023, now: true },
	done: 214,
	hours: 1204
};
const text = (svg: string) => svg.replace(/<style>.*?<\/style>/s, '');

test('says what plays, and moves only while it plays', () => {
	expect(text(card(himmel, null, 'en'))).toContain('Watching now');
	expect(text(card(himmel, null, 'ru'))).toContain('Смотрит сейчас');
	expect(text(card(himmel, null, 'en'))).toContain('class="bar"');
	const later = { ...himmel, anime: { ...himmel.anime!, now: false } };
	expect(text(card(later, null, 'en'))).not.toContain('Watching now');
	expect(text(card(later, null, 'en'))).not.toContain('class="bar"');
});

test('has something to say about nobody and about nothing', () => {
	expect(text(card(null, null, 'en'))).toContain('No such nickname');
	expect(text(card({ ...himmel, anime: null, done: null, hours: null }, null, 'en'))).toContain('Nothing on the go yet');
	expect(text(badge(null, 'ru'))).toContain('На Acyka нет такого ника');
});

test('a name cannot become markup', () => {
	const nasty = { ...himmel, anime: { ...himmel.anime!, name: '</text><script>alert(1)</script>', originalName: '" onload="x' } };
	for (const svg of [card(nasty, null, 'en'), badge(nasty, 'en')]) {
		expect(svg).not.toContain('<script');
		expect(svg).not.toContain('" onload="');
	}
	expect(esc('a\u0000&<b>')).toBe('a&#38;&#60;b&#62;');
});

test('a long name keeps to its two lines', () => {
	const lines = wrap('The Heavy Knight Reincarnated as an Exile Is Unmatched With the Knowledge of a Game He Played', 21, 338, 2);
	expect(lines).toHaveLength(2);
	expect(lines[1]).toEndWith('…');
	for (const line of lines) expect(wide(line, 21)).toBeLessThanOrEqual(338);
	expect(wide(wrap('W'.repeat(90), 21, 338, 2)[0]!, 21)).toBeLessThanOrEqual(338);
});

test('asks once for everybody who came at the same time, and again after a failure', async () => {
	let asked = 0;
	const kept = keep<number>(1000, 2);
	const slow = () => Bun.sleep(5).then(() => ++asked);
	expect(await Promise.all([kept('a', slow), kept('a', slow), kept('a', slow)])).toEqual([1, 1, 1]);
	await expect(kept('b', () => Promise.reject(new Error('down')))).rejects.toThrow('down');
	expect(await kept('b', slow)).toBe(2);
});

const list = (status: string, name: string) => ({ status, items: { nodes: [{ anime: { name, originalName: null, poster: null, episodes: 26, year: 2005 } }] } });
const api = (user: object | null) => new Acyka({ fetch: (async () => Response.json({ data: { user } })) as never });

test('what plays comes first, then the newest on the list of what they watch', async () => {
	const user = { nickname: 'himmel', avatar: null, stats: { done: 3, minutes: 600 }, watching: null, lists: { nodes: [list('DONE', 'Monster'), list('WATCHING', 'Mushishi')] } };
	expect(await who('himmel', 'en', api(user))).toMatchObject({ anime: { name: 'Mushishi', now: false }, hours: 10 });
	expect(await who('himmel', 'en', api({ ...user, watching: { name: 'Frieren' } }))).toMatchObject({ anime: { name: 'Frieren', now: true } });
	// somebody who keeps it all to themselves
	expect(await who('himmel', 'en', api({ ...user, stats: null, lists: null }))).toMatchObject({ anime: null, done: null });
	expect(await who('nobody', 'en', api(null))).toBeNull();
});

test('what is not an address of a card', async () => {
	const get = (path: string) => answer(new Request(`http://card${path}`));
	expect((await get('/')).headers.get('location')).toBe('https://acyka.dev/card');
	expect((await get('/%E0%A4%A.svg')).status).toBe(400);
	expect((await get('/health')).status).toBe(200);
});
