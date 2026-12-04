import { cpSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const folder = resolve(process.argv[2] || '../lab05-sprint-2');
if (existsSync(folder)) throw new Error('Choose an unused destination directory: ' + folder);
const repo = 'https://github.com/Aquarista01/24520039-DangHoaiAn-Lab05.git';
execFileSync('git', ['clone', '--no-checkout', repo, folder], { stdio: 'inherit' });
const git = (...args) => execFileSync('git', args, { cwd: folder, stdio: 'inherit' });
git('switch', '--detach', '3725f6cbcd96bbd10b1979c56f6749f5abacf136');
git('restore', '--source=1f04694aa5fe3cc74233ded5722fc9b86fe8aa8e', '--', ...["server"]);
cpSync(fileURLToPath(new URL('./overlay/', import.meta.url)), folder, { recursive: true });
console.log('Sprint 2 ready in ' + folder);
