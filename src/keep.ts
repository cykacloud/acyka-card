/**
 * Remembers what a slow question answered. Two people who ask at once share one
 * question, a failure is not remembered, and the oldest go when there are too many.
 */
export function keep<T>(ms: number, most: number) {
	const kept = new Map<string, { until: number; value: Promise<T> }>();
	return (key: string, ask: () => Promise<T>): Promise<T> => {
		const had = kept.get(key);
		if (had && had.until > Date.now()) return had.value;
		kept.delete(key);
		if (kept.size >= most) kept.delete(kept.keys().next().value!);
		const value = ask();
		kept.set(key, { until: Date.now() + ms, value });
		value.catch(() => kept.get(key)?.value === value && kept.delete(key));
		return value;
	};
}
