import manifest from './image-manifest.json';

// Content without a generated entry remains usable, including newly uploaded
// images, remote URLs and the existing AVIF portraits.
export function getResponsiveImage(source, preferredWidth = 800) {
  if (!source) return { src: '', srcset: undefined, width: undefined, height: undefined };
  const key = source.startsWith('static/') ? source.slice(6) : source;
  const image = manifest[key];
  if (!image) return { src: source, srcset: undefined, width: undefined, height: undefined };
  const variant = image.variants.find((item) => item.width >= preferredWidth) ?? image.variants.at(-1);
  return {
    src: variant.src,
    srcset: image.variants.map((item) => `${item.src} ${item.width}w`).join(', '),
    width: image.width,
    height: image.height,
  };
}
