export const resolveEventImage = (image) => {
  if (!image) return "";
  if (image.startsWith("http") || image.startsWith("/")) return image;
  return `/images/events/${image}`;
};
