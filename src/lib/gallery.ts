import { galleryInfo, type GalleryInfo } from '#lib/data/profile.ts';

export interface Photo extends GalleryInfo {
	/** File name, e.g. "01-dgf-stage.jpg". */
	file: string;
	/** URL of the optimised image that Vite builds. */
	src: string;
}

// Every image in src/lib/assets/gallery/ is picked up at build time.
const files = import.meta.glob<string>(
	'/src/lib/assets/gallery/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
	{ eager: true, query: '?url', import: 'default' }
);

export const photos: Photo[] = Object.entries(files)
	.map(([path, src]) => {
		const file = path.split('/').pop() ?? path;
		return { file, src, ...galleryInfo[file] };
	})
	.sort((a, b) => a.file.localeCompare(b.file, undefined, { numeric: true }));

/** Event names that have at least one photo, in first-seen order. */
export const events: string[] = [
	...new Set(photos.map((photo) => photo.event).filter((e): e is string => !!e))
];
