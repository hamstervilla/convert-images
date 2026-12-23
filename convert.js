import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';

const inputDir = './input';
const outputDir = './output';
const timeoutMs = 2 * 60 * 1000;

async function convertImages() {
  console.log('Starting image conversion...');
  console.log(`Reading images from ${inputDir}...`);

  await fs.mkdir(outputDir, { recursive: true });
  const files = await fs.readdir(inputDir);

  const imageFiles = files.filter(file => {
    const ext = path.extname(file).toLowerCase();
    return ['.jpg', '.jpeg', '.png', '.tiff', '.webp', '.gif'].includes(ext);
  });

  console.log(`Found ${imageFiles.length} supported image(s).`);

  if (imageFiles.length === 0) {
    console.log('No supported images found. Nothing to convert.');
    return;
  }

  await Promise.all(imageFiles.map(async (file, index) => {
    console.log(`[${index + 1}/${imageFiles.length}] Processing ${file}...`);
    const inputFilePath = path.join(inputDir, file);
    const outputFilePath = path.join(outputDir, `${path.parse(file).name}.webp`);
    const resizedFilePath = path.join(outputDir, `${path.parse(file).name}-resized.jpg`);
    const timeout = setTimeout(() => {
      console.error(`[${index + 1}/${imageFiles.length}] Timeout after 2 minutes while processing ${file}. Conversion stopped.`);
      process.exit(1);
    }, timeoutMs);

    try {
      await Promise.all([
        sharp(inputFilePath)
          .webp()
          .toFile(outputFilePath)
          .then(() => console.log(`[${index + 1}/${imageFiles.length}] Created ${outputFilePath}`)),
        sharp(inputFilePath)
          .resize({ width: 1024 })
          .jpeg({ quality: 95 })
          .toFile(resizedFilePath)
          .then(() => console.log(`[${index + 1}/${imageFiles.length}] Created ${resizedFilePath}`))
      ]);

      console.log(`[${index + 1}/${imageFiles.length}] Finished ${file}.`);
    } finally {
      clearTimeout(timeout);
    }
  }));

  console.log(`Conversion complete. Processed ${imageFiles.length} image(s).`);
}

convertImages()
  .catch(err => {
    console.error('Image conversion failed:', err);
    process.exitCode = 1;
  });