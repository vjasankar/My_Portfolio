import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT_DIR, 'seo.config.json');

const TARGET_FILES = [
  'index.html',
  'about.html',
  'skills.html',
  'work.html',
  'experience.html',
  'contact.html',
  'sitemap.xml',
  'robots.txt'
];

function normalizeUrl(raw) {
  const trimmed = String(raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    throw new Error('siteUrl cannot be empty.');
  }
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid URL "${trimmed}". Include https://, e.g. https://your-project.vercel.app`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('URL must start with https:// or http://');
  }
  if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname === 'YOUR-SITE-DOMAIN') {
    throw new Error(`Refusing non-production domain "${parsed.hostname}". Provide your live Vercel or custom domain.`);
  }
  return `${parsed.protocol}//${parsed.host}`;
}

function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const cliArg = process.argv[2];
  const nextDomain = normalizeUrl(cliArg || config.siteUrl);
  const previousDomain = String(config.currentDomain || 'https://YOUR-SITE-DOMAIN').replace(/\/+$/, '');
  const gscToken = String(config.googleSiteVerification || '').trim();

  let updatedCount = 0;

  for (const relPath of TARGET_FILES) {
    const filePath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(filePath)) continue;

    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    if (previousDomain !== nextDomain && content.includes(previousDomain)) {
      content = content.split(previousDomain).join(nextDomain);
      changed = true;
    }

    if (relPath === 'index.html' && gscToken) {
      const metaTag = `<meta name="google-site-verification" content="${gscToken}">`;
      if (content.includes('name="google-site-verification"')) {
        content = content.replace(/<meta name="google-site-verification" content="[^"]*">/, metaTag);
        changed = true;
      } else {
        content = content.replace(
          /<!-- Google Search Console:[^\n]*-->/,
          `<!-- Google Search Console Verification -->\n    ${metaTag}`
        );
        changed = true;
      }
    }

    if (changed) {
      fs.writeFileSync(filePath, content, 'utf8');
      updatedCount += 1;
      console.log(`Updated: ${relPath}`);
    }
  }

  config.currentDomain = nextDomain;
  config.siteUrl = nextDomain;
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n', 'utf8');

  console.log(`\nDone. Active domain set to ${nextDomain} (${updatedCount} files updated).`);
}

main();
