// Build ke baad poora page HTML mein likh deta hai: tez khulta hai aur Google seedha parh leta hai.
import { readFile, rm, writeFile } from 'node:fs/promises';

const { html, head } = await import('../.ssr/entry-server.js');
const file = 'dist/index.html';
const page = await readFile(file, 'utf8');
if (!page.includes('<!--app-->')) throw new Error('dist/index.html mein <!--app--> nahi mila');
await writeFile(
  file,
  page.replace('<!--head-->', () => head()).replace('<!--app-->', () => html()),
);
await rm('.ssr', { recursive: true });
console.log('Website tayar: dist folder hosting par daal dein.');
