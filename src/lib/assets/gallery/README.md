# Photo gallery

Put your photos in this folder (`.jpg`, `.jpeg`, `.png`, `.webp` or `.avif`).
They appear on the site automatically, sorted by file name.
The gallery section stays hidden until this folder has at least one photo.

## Tips

- Name files so they sort in the order you want, e.g. `01-dgf-stage.jpg`, `02-iact-team.jpg`.
- Resize large camera photos to about **1600 px** on the long side (and under ~400 KB) so the page loads fast.
- Only use photos you took yourself or have permission to share, and avoid photos where people
  did not agree to be published.

## Captions and event tags (optional)

Add an entry to `galleryInfo` in `src/lib/data/profile.ts`, using the file name as the key:

```ts
export const galleryInfo: Record<string, GalleryInfo> = {
	'01-dgf-stage.jpg': {
		event: 'DGF',
		caption: { ja: 'デジタル・ガバメント・フォーラムの会場', en: 'Digital Government Forum venue' }
	}
};
```

Photos with the same `event` are grouped under one filter button.
