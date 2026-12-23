import { mkdir, copyFile, rm } from 'node:fs/promises';
const assets = ['index.html', 'portfolio.js', 'github-snapshot.json', 'khush.webp', 'work.webp', 'reviewpilot.webp', 'Inter_400Regular.woff2', 'Inter_700Bold.woff2', 'OFL.txt', 'robots.txt', 'sitemap.xml'];
await rm('dist', { recursive: true, force: true });
await mkdir('dist');
await Promise.all(assets.map(asset => copyFile(asset, `dist/${asset}`)));
console.log(`Built ${assets.length} static files in dist/`);
