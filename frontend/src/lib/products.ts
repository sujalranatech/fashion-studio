import mongoose from 'mongoose';
import { HttpError, textField } from './http';
export function productQuery(id: string) {
  if (/^\d+$/.test(id)) return { id: Number(id) };
  if (mongoose.Types.ObjectId.isValid(id)) return { _id: id };
  throw new HttpError(400, 'Invalid product ID.');
}
export function imagePath(value: unknown) {
  const image = textField(value, 'Image', 2000);
  if (/^\/(images|uploads|brand)\/[\w./-]+$/.test(image) && !image.includes('..')) return image;
  try {
    const url = new URL(image);
    const hosts = (process.env.IMAGE_HOSTS || 'images.unsplash.com').split(',').map(host => host.trim());
    if (url.protocol === 'https:' && hosts.includes(url.hostname) && !url.username && !url.password && !url.port) return image;
  } catch {}
  throw new HttpError(400, 'Use an uploaded image or an HTTPS URL from an approved image host.');
}
export function validateProduct(body: Record<string, unknown>, partial = false) {
  const result: Record<string, unknown> = {};
  for (const field of ['name', 'category', 'description']) {
    if (!partial || field in body) result[field] = textField(body[field], field === 'name' ? 'Product name' : field, field === 'description' ? 5000 : 100);
  }
  if (!partial || 'image' in body) result.image = imagePath(body.image);
  for (const field of ['price', 'originalPrice']) {
    if (field === 'price' && !partial || field in body) {
      if (field === 'originalPrice' && (body[field] === '' || body[field] === null)) { result[field] = null; continue; }
      const value = body[field];
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 || value > 10000000) throw new HttpError(400, 'Prices must be positive amounts.');
      result[field] = Math.round(value * 100) / 100;
    }
  }
  if ('stockCount' in body) {
    const value = body.stockCount;
    if (value !== null && (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0 || value > 1000000)) throw new HttpError(400, 'Stock must be a whole number between 0 and 1,000,000.');
    result.stockCount = value;
    if (value !== null) result.inStock = Number(value) > 0;
  }
  for (const field of ['inStock', 'isNewItem', 'isBestSeller']) {
    if (field in body) {
      if (typeof body[field] !== 'boolean') throw new HttpError(400, 'Availability must be true or false.');
      if (!(field in result)) result[field] = body[field];
    }
  }
  for (const field of ['sizes', 'features', 'gallery']) {
    if (field in body) {
      if (!Array.isArray(body[field]) || body[field].length > 30) throw new HttpError(400, `Invalid ${field}.`);
      result[field] = [...new Set((body[field] as unknown[]).map(value => field === 'gallery' ? imagePath(value) : textField(value, field, 200)))];
    }
  }
  if ('colors' in body) {
    if (!Array.isArray(body.colors) || body.colors.length > 20) throw new HttpError(400, 'Invalid colors.');
    result.colors = body.colors.map(color => ({
      name: textField(color?.name, 'Color', 60),
      class: typeof color?.class === 'string' ? color.class.slice(0, 100) : '',
      ...(color?.image ? { image: imagePath(color.image) } : {}),
    }));
  }
  if (!partial && !(result.sizes as string[] | undefined)?.length) throw new HttpError(400, 'Select at least one size.');
  return result;
}
