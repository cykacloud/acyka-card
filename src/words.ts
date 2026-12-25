/** What the card says, in the two languages it speaks. */
export type Lang = 'en' | 'ru';

export const words = {
	en: {
		now: 'Watching now',
		watching: 'Watching',
		nothing: 'Nothing on the go yet',
		nobody: 'No such nickname on Acyka',
		episodes: (n: number) => `${n} ${n === 1 ? 'episode' : 'episodes'}`,
		done: (n: number) => `${n} finished`,
		hours: (n: number) => `${n} h`
	},
	ru: {
		now: 'Смотрит сейчас',
		watching: 'Смотрит',
		nothing: 'Пока ничего не смотрит',
		nobody: 'На Acyka нет такого ника',
		episodes: (n: number) => `${n} ${plural(n, 'серия', 'серии', 'серий')}`,
		done: (n: number) => `${n} досмотрено`,
		hours: (n: number) => `${n} ч`
	}
} as const;

function plural(n: number, one: string, few: string, many: string) {
	const tens = n % 100;
	const ones = n % 10;
	if (tens > 10 && tens < 20) return many;
	return ones === 1 ? one : ones > 1 && ones < 5 ? few : many;
}

export const langOf = (given: string | null): Lang => (given === 'ru' ? 'ru' : 'en');
