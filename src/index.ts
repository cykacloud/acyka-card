import { badge, card } from './draw';
import { keep } from './keep';
import { picture } from './pictures';
import { langOf } from './words';
import { who } from './who';

// GitHub keeps a picture for as long as it is told to, and somebody who presses pause expects to see it
const MINUTE = 60_000;
const kept = keep<string>(MINUTE, 5000);
const headers = {
	'content-type': 'image/svg+xml; charset=utf-8',
	'cache-control': 'public, max-age=60, s-maxage=60',
	'access-control-allow-origin': '*',
	'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:",
	'x-content-type-options': 'nosniff'
};

export async function answer(request: Request): Promise<Response> {
	const url = new URL(request.url);
	if (url.pathname === '/health') return new Response('ok');
	const asked = /^\/(badge\/)?([^/]{1,64})\.svg$/.exec(url.pathname);
	if (!asked) return new Response(null, { status: 302, headers: { location: 'https://acyka.dev/card' } });
	if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 });

	const [, small, given] = asked;
	let nickname: string;
	try {
		nickname = decodeURIComponent(given!).replace(/^@/, '');
	} catch {
		return new Response(null, { status: 400 });
	}
	const lang = langOf(url.searchParams.get('lang'));
	try {
		const svg = await kept(`${small ? 'badge' : 'card'} ${lang} ${nickname.toLowerCase()}`, async () => {
			const found = await who(nickname, lang);
			if (small) return badge(found, lang);
			const poster = found?.anime?.poster ?? found?.avatar;
			return card(found, poster ? await picture(poster, 84, 124).catch(() => null) : null, lang);
		});
		return new Response(svg, { headers });
	} catch (error) {
		console.error(nickname, error);
		return new Response(null, { status: 503, headers: { 'retry-after': '60' } });
	}
}

if (import.meta.main) {
	const server = Bun.serve({ port: Number(process.env.PORT ?? 3000), fetch: answer });
	console.log(`http://localhost:${server.port}`);
}
