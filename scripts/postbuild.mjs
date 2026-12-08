import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const nextDir = path.join(rootDir, '.next');
const standaloneDir = path.join(nextDir, 'standalone');
const staticDir = path.join(nextDir, 'static');
const publicDir = path.join(rootDir, 'public');
const distDir = path.join(rootDir, 'dist');

const standaloneServer = path.join(standaloneDir, 'server.js');
if (!fs.existsSync(standaloneServer)) {
  console.error('Expected Next.js standalone output at .next/standalone/server.js, but it was not generated.');
  process.exit(1);
}

if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, path.join(standaloneDir, 'public'), {
    recursive: true,
    force: true,
  });
}

if (fs.existsSync(staticDir)) {
  fs.cpSync(staticDir, path.join(standaloneDir, '.next', 'static'), {
    recursive: true,
    force: true,
  });
}

fs.rmSync(distDir, { recursive: true, force: true });
fs.cpSync(standaloneDir, distDir, {
  recursive: true,
  force: true,
});

console.log('Prepared production standalone artifacts in .next/standalone and dist.');
