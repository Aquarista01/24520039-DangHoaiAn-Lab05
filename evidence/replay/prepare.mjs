import { cpSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const folder = resolve(process.argv[2] || '../lab05-sprint-1');
if (existsSync(folder)) throw new Error('Choose an unused destination directory: ' + folder);
const repo = 'https://github.com/Aquarista01/24520039-DangHoaiAn-Lab05.git';
execFileSync('git', ['clone', '--no-checkout', repo, folder], { stdio: 'inherit' });
const git = (...args) => execFileSync('git', args, { cwd: folder, stdio: 'inherit' });
git('switch', '--detach', '313f54d8864aacfa5ac1bbed8793f9f331b2156d');
git('restore', '--source=bae1b8a18efad2e07f7aee3ffdd34b566f0ade36', '--', ...["src/archive.js", "src/components/EvidenceGrid.jsx", "src/components/EvidenceCard.jsx", "src/components/Pagination.jsx", "src/styles/archive.css", "tests/archive.test.js", "tests/archive.spec.js"]);
cpSync(fileURLToPath(new URL('./overlay/', import.meta.url)), folder, { recursive: true });
console.log('Sprint 1 ready in ' + folder);
