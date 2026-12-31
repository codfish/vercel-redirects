import { execFileSync } from 'child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

const cli = resolve('src/cli.js');
let cwd;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'vercel-redirects-'));
  writeFileSync(join(cwd, 'package.json'), '{}');
  writeFileSync(join(cwd, 'vercel.json'), '{"redirects":[]}');
});

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
});

function add(...args) {
  execFileSync(process.execPath, [cli, 'add', '/target', ...args], { cwd, stdio: 'pipe' });
  return JSON.parse(readFileSync(join(cwd, 'vercel.json'), 'utf8')).redirects[0];
}

it('adds a leading slash to a bare source', () => {
  expect(add('docs/:path*')).toEqual({ source: '/docs/:path*', destination: '/target' });
});

it('checks for duplicates after normalizing the source', () => {
  expect(add('/docs').source).toBe('/docs');
  expect(() => add('docs')).toThrow(/already redirects/);
});

it('still generates a short path when the source is omitted', () => {
  expect(add().source).toMatch(/^\/[a-f0-9]{4}$/);
});
