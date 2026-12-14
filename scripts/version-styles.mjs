import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';

// Keep output.css available for Tailwind watch and older cached HTML.
const css = readFileSync('dist/output.css');
const digest = createHash('sha256').update(css).digest('hex').slice(0, 12);
const filename = 'output.' + digest + '.min.css';
writeFileSync('dist/' + filename, css);
for (const file of readdirSync('dist')) {
  if (file.endsWith('.html')) {
    const path = 'dist/' + file;
    const source = readFileSync(path, 'utf8');
    writeFileSync(path, source.replace(/href="output(?:\.[a-f0-9]{12}\.min)?\.css"/g, 'href="' + filename + '"'));
  }
  if (/^output\.[a-f0-9]{12}\.min\.css$/.test(file) && file !== filename) unlinkSync('dist/' + file);
}
