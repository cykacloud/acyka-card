import { fileURLToPath } from 'node:url';
import widths from './widths.json';
import type { Picture } from './pictures';
import type { Who } from './who';
import { words, type Lang } from './words';

const font = async (script: string) => Buffer.from(await Bun.file(fileURLToPath(new URL(`../assets/onest-${script}.woff2`, import.meta.url))).arrayBuffer()).toString('base64');
const [LATIN, CYRILLIC] = await Promise.all([font('latin'), font('cyrillic')]);
const face = (data: string, range: string) => `@font-face{font-family:O;src:url(data:font/woff2;base64,${data});unicode-range:${range}}`;
const LETTERS = widths as Record<string, number>;

export const esc = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '');

/** How wide a line will be. A letter Onest does not have is drawn by the system, as a square one. */
export function wide(text: string, size: number) {
	let sum = 0;
	for (const letter of text) sum += LETTERS[letter] ?? 1000;
	return (sum * size) / 1000;
}

const cut = (text: string, size: number, room: number) => {
	if (wide(text, size) <= room) return text;
	const letters = [...text];
	while (letters.length && wide(`${letters.join('').trimEnd()}…`, size) > room) letters.pop();
	return `${letters.join('').trimEnd()}…`;
};

/** A name in as many lines as there may be; what is left over goes behind an ellipsis. */
export function wrap(text: string, size: number, room: number, most: number): string[] {
	const lines: string[] = [];
	let line = '';
	for (const word of text.split(/\s+/)) {
		const longer = line ? `${line} ${word}` : word;
		if (line && lines.length < most - 1 && wide(longer, size) > room) {
			lines.push(line);
			line = word;
		} else line = longer;
	}
	return [...lines, line].map((one) => cut(one, size, room));
}

const line = (text: string, x: number, y: number, size: number, more = '') => `<text x="${x}" y="${y}" font-size="${size}"${more}>${esc(text)}</text>`;

/** Three bars that move while something plays, and stand still for whoever asked for less motion. */
const bars = (x: number, y: number) =>
	`<g fill="#b48bff">${[0, 1, 2].map((i) => `<rect class="bar" x="${x + i * 5}" y="${y - 11}" width="3" height="11" rx="1.5" style="animation-delay:${-i * 370}ms"/>`).join('')}</g>`;

const sheet = (inside: string) =>
	`<style>${face(LATIN, 'U+0-3FF,U+2000-22FF')}${/[\u0400-\u04ff]/.test(inside) ? face(CYRILLIC, 'U+400-4FF,U+2116') : ''}text{font-family:O,system-ui,sans-serif;font-weight:600;fill:#fff}.bar{transform-box:fill-box;transform-origin:bottom;animation:b 1100ms ease-in-out infinite alternate}@keyframes b{0%{transform:scaleY(.3)}45%{transform:scaleY(1)}100%{transform:scaleY(.45)}}@media(prefers-reduced-motion:reduce){.bar{animation:none}}</style>`;

const W = 480;
const H = 156;

export function card(who: Who | null, picture: Picture | null, lang: Lang): string {
	const w = words[lang];
	const anime = who?.anime;
	const left = picture ? 118 : 28;
	const room = W - left - 24;
	const parts: string[] = [];

	const title = who ? (anime?.name ?? w.nothing) : w.nobody;
	const lines = wrap(title, 21, room, 2);
	// one line of a name leaves room for something under it
	const under = anime && lines.length === 1 ? (anime.originalName ?? [anime.year, anime.episodes && w.episodes(anime.episodes)].filter(Boolean).join(', ')) : '';
	const top = 68;

	if (anime?.now) parts.push(bars(left, 40));
	const label = anime ? (anime.now ? w.now : w.watching) : 'Acyka';
	parts.push(line(label, left + (anime?.now ? 22 : 0), 40, 13.5, ` style="fill:${anime?.now ? '#cbb0ff' : '#ffffffb0'}"`));
	lines.forEach((one, i) => parts.push(line(one, left, top + i * 25, 21, ' letter-spacing="-.2"')));
	if (under) parts.push(line(cut(under, 13.5, room), left, top + 22, 13.5, ' style="fill:#ffffff94"'));

	if (who) {
		const done = [who.done !== null && w.done(who.done), who.hours !== null && w.hours(who.hours)].filter(Boolean).join(', ');
		const name = cut(`@${who.nickname}`, 13.5, done ? room * 0.45 : room);
		parts.push(line(name, left, H - 22, 13.5));
		if (done) parts.push(line(cut(done, 13.5, room - wide(name, 13.5) - 12), left + wide(name, 13.5) + 12, H - 22, 13.5, ' style="fill:#ffffff94"'));
	}

	const said = [who && `@${who.nickname}`, anime ? `${label}: ${title}` : title].filter(Boolean).join('. ');
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t"><title id="t">${esc(said)}</title>${sheet(parts.join(''))}<clipPath id="c"><rect width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="#17171c"/>${
		picture ? `<image href="${picture.blurred}" x="-20" y="-20" width="${W + 40}" height="${H + 40}" preserveAspectRatio="none"/><rect width="${W}" height="${H}" fill="#101014" opacity=".66"/>` : ''
	}${picture ? `<clipPath id="p"><rect x="16" y="16" width="84" height="124" rx="16"/></clipPath><image href="${picture.sharp}" x="16" y="16" width="84" height="124" clip-path="url(#p)" preserveAspectRatio="xMidYMid slice"/>` : ''}${parts.join('')}</g></svg>`;
}

/** One line of it, as tall as the badges a README has. */
export function badge(who: Who | null, lang: Lang): string {
	const w = words[lang];
	const label = who?.anime ? (who.anime.now ? w.now : w.watching) : 'Acyka';
	const said = cut(who ? (who.anime?.name ?? w.nothing) : w.nobody, 12, 300);
	const now = who?.anime?.now ? 18 : 0;
	const a = Math.ceil(wide(label, 12)) + 20 + now;
	const b = Math.ceil(wide(said, 12)) + 20;
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${a + b}" height="28" viewBox="0 0 ${a + b} 28" role="img" aria-labelledby="t"><title id="t">${esc(`${label}: ${said}`)}</title>${sheet(label + said)}<clipPath id="c"><rect width="${a + b}" height="28" rx="9"/></clipPath><g clip-path="url(#c)"><rect width="${a}" height="28" fill="#23232b"/><rect x="${a}" width="${b}" height="28" fill="#7e31ff"/>${now ? bars(10, 19.5) : ''}${line(label, 10 + now, 18.5, 12)}${line(said, a + 10, 18.5, 12)}</g></svg>`;
}
