import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const SEMESTERS_DIR = path.join(ROOT, 'content', 'semesters');
const NOTES_DIR = path.join(ROOT, 'content', 'notes-html');
const OUT_PATH = path.join(ROOT, 'content', 'search-index.json');

const ENTITY_MAP = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&mdash;': '—',
  '&ndash;': '–',
  '&middot;': '·',
  '&rarr;': '→',
  '&larr;': '←',
  '&harr;': '↔',
  '&le;': '≤',
  '&ge;': '≥',
  '&ne;': '≠',
  '&times;': '×',
  '&divide;': '÷',
  '&plusmn;': '±',
  '&Sigma;': 'Σ',
  '&Omega;': 'Ω',
  '&Theta;': 'Θ',
};

function decodeEntities(str) {
  return str
    .replace(/&(amp|lt|gt|quot|#39|apos|nbsp|mdash|ndash|middot|rarr|larr|harr|le|ge|ne|times|divide|plusmn|Sigma|Omega|Theta);/g, (m) => ENTITY_MAP[m] ?? m)
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function stripTags(html) {
  return decodeEntities(
    html
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMatches(html, regex) {
  const results = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    const text = stripTags(match[1]);
    if (text) results.push(text);
  }
  return results;
}

const semesterFiles = fs
  .readdirSync(SEMESTERS_DIR)
  .filter((f) => /^s\d+\.json$/.test(f))
  .sort();

const index = [];

for (const file of semesterFiles) {
  const sem = JSON.parse(fs.readFileSync(path.join(SEMESTERS_DIR, file), 'utf8'));
  if (sem.status !== 'active') continue;

  for (const subject of sem.subjects) {
    for (const mod of subject.modules) {
      if (mod.status !== 'active' || !mod.href) continue;

      const slug = mod.legacySlug || mod.href.replace(/^\/notes\//, '').replace(/\/$/, '');
      const htmlPath = path.join(NOTES_DIR, `${slug}.html`);
      if (!fs.existsSync(htmlPath)) continue;

      const html = fs.readFileSync(htmlPath, 'utf8');
      const badge = `${sem.shortLabel} · ${subject.slug.toUpperCase()} M${mod.num}`;

      const canonicalUrl = `/${sem.slug}/${subject.slug}/${mod.slug}/`;

      const sectionRegex = /<section\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/gi;
      let secMatch;
      while ((secMatch = sectionRegex.exec(html)) !== null) {
        const id = secMatch[1];
        const inner = secMatch[2];

        const titleMatch = inner.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
        const title = titleMatch ? stripTags(titleMatch[1]) : id;

        const chips = extractMatches(inner, /<span\b[^>]*class="[^"]*\bchip\b[^"]*"[^>]*>([\s\S]*?)<\/span>/gi);

        const subheadings = [
          ...extractMatches(inner, /<h[34]\b[^>]*>([\s\S]*?)<\/h[34]>/gi),
          ...extractMatches(inner, /<summary\b[^>]*>([\s\S]*?)<\/summary>/gi),
        ].join(' · ');

        // Remove header/revision checkbox/chips before extracting clean body prose & code
        const cleanedInner = inner
          .replace(/<div\b[^>]*class="head"[^>]*>[\s\S]*?<\/div>/i, ' ')
          .replace(/<div\b[^>]*class="chips"[^>]*>[\s\S]*?<\/div>/i, ' ')
          .replace(/<label\b[^>]*class="rev"[^>]*>[\s\S]*?<\/label>/gi, ' ');

        const body = stripTags(cleanedInner);

        index.push({
          id,
          title,
          sem: sem.slug,
          semLabel: sem.shortLabel,
          subject: subject.slug,
          subjectCode: subject.code,
          branches: subject.branches || [],
          badge,
          url: `${canonicalUrl}#${id}`,
          chips,
          subheadings,
          body,
        });
      }
    }
  }
}

fs.writeFileSync(OUT_PATH, JSON.stringify(index, null, 2) + '\n');
console.log(`Built search index: ${index.length} topics (${Math.round(fs.statSync(OUT_PATH).size / 1024)} KB)`);
