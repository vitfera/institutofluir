import sharp from 'sharp';

const [source, large, thumb] = process.argv.slice(2);
if (!source || !large || !thumb) throw new Error('Informe origem e os dois destinos temporários.');
// sharp removes metadata by default. Rotation applies EXIF orientation before
// dropping it; both sizes are limited without enlarging the source image.
const image = sharp(source, { limitInputPixels: 80_000_000 }).rotate();
const result = await image.clone().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toFile(large);
await image.clone().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 82 }).toFile(thumb);
process.stdout.write(JSON.stringify({ width: result.width, height: result.height }));
