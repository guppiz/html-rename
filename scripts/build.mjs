import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MIME_BY_EXT = {
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function stripSourceMapComment(code) {
  return code
    .replace(/\/\*#\s*sourceMappingURL=.*?\*\//g, '')
    .replace(/\/\/#\s*sourceMappingURL=.*$/gm, '')
    .trim();
}

function inlineCssUrls(css, cssFileAbs) {
  const baseDir = path.dirname(cssFileAbs);
  return css.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/g, (full, _quote, rawUrl) => {
    const trimmed = rawUrl.trim();
    if (/^(data:|https?:|#|\/\/)/i.test(trimmed)) return full;
    const relClean = trimmed.split(/[?#]/)[0];
    const assetAbs = path.resolve(baseDir, relClean);
    if (!fs.existsSync(assetAbs)) {
      throw new Error(`Missing CSS asset referenced by ${cssFileAbs}: ${relClean}`);
    }
    const ext = path.extname(assetAbs).toLowerCase();
    const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
    const b64 = fs.readFileSync(assetAbs).toString('base64');
    return `url("data:${mime};base64,${b64}")`;
  });
}

function escapeForHtmlScript(js) {
  return js.replace(/<\/script/gi, '<\\/script');
}

function buildInlineWorkerScript() {
  const workerAbs = path.join(ROOT, 'assets/pdfjs/pdf.worker.min.js');
  const workerSrc = stripSourceMapComment(fs.readFileSync(workerAbs, 'utf8'));
  const encoded = JSON.stringify(workerSrc)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
    .replace(/<\/script/gi, '<\\/script');
  return `window.PDF_WORKER_SRC = ${encoded};`;
}

export function buildSingleFile() {
  const srcHtmlPath = path.join(ROOT, 'index.html');
  let html = fs.readFileSync(srcHtmlPath, 'utf8');

  // 1. Inline all local <link rel="stylesheet" href="assets/..." />
  html = html.replace(
    /<link\s+rel="stylesheet"\s+href="(assets\/[^"]+)"\s*\/?>/g,
    (_match, relHref) => {
      const abs = path.join(ROOT, relHref);
      const rawCss = stripSourceMapComment(fs.readFileSync(abs, 'utf8'));
      const inlinedCss = inlineCssUrls(rawCss, abs).replace(/<\/style/gi, '<\\/style');
      return `<style>/* inlined: ${relHref} */\n${inlinedCss}\n</style>`;
    }
  );

  // 2. Inline all local <script src="assets/..."></script>
  html = html.replace(
    /<script\s+src="(assets\/[^"]+)"><\/script>/g,
    (_match, relSrc) => {
      if (relSrc === 'assets/pdfjs/pdf.worker.inline.js') {
        return `<script>/* inlined: assets/pdfjs/pdf.worker.min.js -> window.PDF_WORKER_SRC */\n${buildInlineWorkerScript()}\n</script>`;
      }
      const abs = path.join(ROOT, relSrc);
      const rawJs = stripSourceMapComment(fs.readFileSync(abs, 'utf8'));
      return `<script>/* inlined: ${relSrc} */\n${escapeForHtmlScript(rawJs)}\n</script>`;
    }
  );

  // 3. Remove relative workerSrc fallback path so standalone HTML has zero assets/ references
  html = html.replace(
    "pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.min.js';",
    "pdfjsLib.GlobalWorkerOptions.workerSrc = '';"
  );

  // 4. Verify standalone invariants
  if (/(?:href|src)=["']assets\//i.test(html)) {
    throw new Error('Standalone build still contains external assets/ href/src references!');
  }
  if (/(?:href|src)=["']https?:\/\//i.test(html)) {
    throw new Error('Standalone build contains external http(s) href/src references!');
  }

  const distDir = path.join(ROOT, 'dist');
  fs.mkdirSync(distDir, { recursive: true });
  const outPath = path.join(distDir, 'index.html');
  fs.writeFileSync(outPath, html, 'utf8');

  const sizeMb = (Buffer.byteLength(html, 'utf8') / (1024 * 1024)).toFixed(2);
  return { outPath, sizeMb };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const { outPath, sizeMb } = buildSingleFile();
  console.log(`Built single-file HTML: ${outPath} (${sizeMb} MB)`);
}
