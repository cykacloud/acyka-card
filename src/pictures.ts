import sharp from 'sharp';
import { keep } from './keep';

export type Picture = { sharp: string; blurred: string };
const kept = keep<Picture | null>(24 * 60 * 60_000, 500);

// A picture inside an SVG cannot be fetched by whoever shows it, so it has to be in there whole.
const inline = (jpeg: Buffer) => `data:image/jpeg;base64,${jpeg.toString('base64')}`;

export const picture = (url: string, width: number, height: number) =>
	kept(`${url} ${width}`, async () => {
		const got = await fetch(url, { signal: AbortSignal.timeout(5000) });
		if (!got.ok) return null;
		const whole = Buffer.from(await got.arrayBuffer());
		const [small, tiny] = await Promise.all([
			sharp(whole).resize(width * 2, height * 2, { fit: 'cover', position: 'top' }).jpeg({ quality: 76, mozjpeg: true }).toBuffer(),
			sharp(whole).resize(48, 18, { fit: 'cover' }).blur(2.2).modulate({ saturation: 1.3 }).jpeg({ quality: 60 }).toBuffer()
		]);
		return { sharp: inline(small), blurred: inline(tiny) };
	});
