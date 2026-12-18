/**
 * Optional: generate simple placeholder icons if none exist.
 * Run: node scripts/make-pwa-icons.mjs
 * Prefer real brand PNGs in public/icons/.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(__dirname, '..', 'public', 'icons');
fs.mkdirSync(dir, { recursive: true });

// Minimal valid 1x1 PNG is not enough for install; write a note file.
fs.writeFileSync(
  path.join(dir, 'README.txt'),
  'Add icon-192.png and icon-512.png (square, PNG). You can export from logo.png.\n'
);
console.log('Created public/icons/ — add icon-192.png and icon-512.png');
