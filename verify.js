const fs = require('fs');

const requiredFiles = [
  'index.html',
  'gallery.html',
  'diary.html',
  'calendar.html',
  'page.html',
  'admin.html',
  'styles.css',
  'schema.js',
  'migrate.js',
  'public.js',
  'admin.js'
];

const missing = requiredFiles.filter(file => !fs.existsSync(file));

if (missing.length) {
  console.error("Missing files:", missing.join(", "));
  process.exit(1);
}

const publicJs = fs.readFileSync('public.js', 'utf8');

if (!publicJs.includes("slug") && !publicJs.includes("URLSearchParams")) {
  console.warn("Slug logic not detected in public.js");
}

console.log("✔ Verification passed");
