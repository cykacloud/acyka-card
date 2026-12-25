import { Acyka } from '@acyka/api';
import type { Lang } from './words';

export type Anime = { name: string; originalName: string | null; poster: string | null; episodes: number | null; year: number | null };
export type Who = {
	nickname: string;
	avatar: string | null;
	/** `now` is playing this minute; otherwise it is the newest thing on their list. */
	anime: (Anime & { now: boolean }) | null;
	done: number | null;
	hours: number | null;
};

// Without an application the api answers 60 times a minute, with one 300.
const { ACYKA_ID, ACYKA_SECRET } = process.env;
const mine = ACYKA_ID && ACYKA_SECRET ? { clientId: ACYKA_ID, clientSecret: ACYKA_SECRET } : {};
const acyka = new Acyka({ ...mine, retries: 1, maxWait: 3000 });

const QUESTION = /* GraphQL */ `
	query Card($nickname: String!, $lang: Lang!) {
		user(nickname: $nickname) {
			nickname
			avatar
			stats { done minutes }
			watching { ...Shown }
			lists(first: 20) {
				nodes {
					status
					items(first: 1, sort: NEWEST) { nodes { anime { ...Shown } } }
				}
			}
		}
	}
	fragment Shown on Anime { name(lang: $lang) originalName(lang: $lang) poster episodes year }
`;

type Answer = {
	user: {
		nickname: string;
		avatar: string | null;
		stats: { done: number; minutes: number } | null;
		watching: Anime | null;
		lists: { nodes: { status: string | null; items: { nodes: { anime: Anime }[] } }[] } | null;
	} | null;
};

/** What a stranger may see of somebody: all of it is public, and what they hid comes as `null`. */
export async function who(nickname: string, lang: Lang, from = acyka): Promise<Who | null> {
	const { user } = await from.ask<Answer>(QUESTION, { nickname, lang: lang.toUpperCase() });
	if (!user) return null;
	const latest = user.lists?.nodes.find((l) => l.status === 'WATCHING')?.items.nodes[0]?.anime;
	const anime = user.watching ?? latest;
	return {
		nickname: user.nickname,
		avatar: user.avatar,
		anime: anime ? { ...anime, now: user.watching !== null } : null,
		done: user.stats?.done ?? null,
		hours: user.stats ? Math.round(user.stats.minutes / 60) : null
	};
}
