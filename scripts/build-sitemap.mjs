import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const SEMESTERS_DIR = path.join(ROOT, 'content', 'semesters');
const OUT_PATH = path.join(ROOT, 'public', 'site-map.xml');
const BASE_URL = 'https://ratherpixelate.github.io/better-ktu-notes';
const LEGAL_LASTMOD = '2026-12-10';

function maxDate(dates, fallback = LEGAL_LASTMOD) {
  const valid = dates.filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d));
  if (valid.length === 0) return fallback;
  return valid.sort().at(-1);
}

function xmlEscape(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function urlEntry({ loc, lastmod, changefreq, priority }) {
  return [
    '  <url>',
    `    <loc>${xmlEscape(loc)}</loc>`,
    `    <lastmod>${xmlEscape(lastmod)}</lastmod>`,
    `    <changefreq>${xmlEscape(changefreq)}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>',
  ].join('\n');
}

const semesterFiles = fs
  .readdirSync(SEMESTERS_DIR)
  .filter((f) => /^s\d+\.json$/.test(f))
  .sort((a, b) => {
    const na = Number(a.match(/\d+/)?.[0] || 0);
    const nb = Number(b.match(/\d+/)?.[0] || 0);
    return na - nb;
  });

const activeSemesters = [];
const allModuleDates = [];

for (const file of semesterFiles) {
  const sem = JSON.parse(fs.readFileSync(path.join(SEMESTERS_DIR, file), 'utf8'));
  if (sem.status !== 'active' || !Array.isArray(sem.subjects) || sem.subjects.length === 0) {
    continue;
  }

  const semDates = [];
  for (const subject of sem.subjects) {
    for (const mod of subject.modules || []) {
      if (mod.status === 'active' && mod.lastUpdated) {
        semDates.push(mod.lastUpdated);
        allModuleDates.push(mod.lastUpdated);
      }
    }
  }
  activeSemesters.push({ sem, semLastmod: maxDate(semDates) });
}

const entries = [];

// Root hub
entries.push(
  urlEntry({
    loc: `${BASE_URL}/`,
    lastmod: maxDate(allModuleDates),
    changefreq: 'weekly',
    priority: '1.0',
  })
);

// Active semesters, their subjects, and active modules (excluding Coming Soon & /notes/ stubs)
for (const { sem, semLastmod } of activeSemesters) {
  entries.push(
    urlEntry({
      loc: `${BASE_URL}/${sem.slug}/`,
      lastmod: semLastmod,
      changefreq: 'weekly',
      priority: '0.9',
    })
  );

  for (const subject of sem.subjects) {
    const activeMods = (subject.modules || []).filter((m) => m.status === 'active');
    if (activeMods.length === 0) continue;

    const subjectLastmod = maxDate(activeMods.map((m) => m.lastUpdated), semLastmod);
    entries.push(
      urlEntry({
        loc: `${BASE_URL}/${sem.slug}/${subject.slug}/`,
        lastmod: subjectLastmod,
        changefreq: 'monthly',
        priority: '0.8',
      })
    );

    for (const mod of activeMods) {
      entries.push(
        urlEntry({
          loc: `${BASE_URL}/${sem.slug}/${subject.slug}/${mod.slug}/`,
          lastmod: mod.lastUpdated || subjectLastmod,
          changefreq: 'monthly',
          priority: '0.9',
        })
      );
    }
  }
}

// Legal pages
entries.push(
  urlEntry({
    loc: `${BASE_URL}/privacy/`,
    lastmod: LEGAL_LASTMOD,
    changefreq: 'yearly',
    priority: '0.3',
  })
);
entries.push(
  urlEntry({
    loc: `${BASE_URL}/terms/`,
    lastmod: LEGAL_LASTMOD,
    changefreq: 'yearly',
    priority: '0.3',
  })
);

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries,
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(OUT_PATH, xml, 'utf8');
console.log(`Built sitemap: ${entries.length} URLs -> public/site-map.xml`);
