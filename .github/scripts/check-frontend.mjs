// Kiểm tra cú pháp và import/export của frontend (chạy trong CI, không cần trình duyệt, không chạy code trang).
// Mỗi file frontend/js/**/*.js và mỗi <script type="module"> nội tuyến trong frontend/*.html được phân tích
// và liên kết (link) như trình duyệt làm, nhưng KHÔNG thực thi. Bắt được: lỗi cú pháp, khai báo trùng,
// import file không tồn tại, import tên mà file kia không export.
// Chạy: node --experimental-vm-modules .github/scripts/check-frontend.mjs
import vm from 'node:vm';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend');
const context = vm.createContext({});
const cache = new Map();

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

async function load(file) {
  if (cache.has(file)) return cache.get(file);
  const mod = new vm.SourceTextModule(await readFile(file, 'utf8'), { identifier: path.relative(root, file), context });
  cache.set(file, mod);
  return mod;
}

function linker(specifier, referencing) {
  if (!specifier.startsWith('.')) throw new Error(`Chỉ hỗ trợ import tương đối: "${specifier}" trong ${referencing.identifier}`);
  const base = path.dirname(path.join(root, referencing.identifier));
  const target = path.resolve(base, specifier);
  return stat(target)
    .then(() => load(target))
    .catch((err) => {
      if (err.code === 'ENOENT') throw new Error(`${referencing.identifier}: không tìm thấy file "${specifier}"`);
      throw err;
    });
}

const files = await walk(root);
const entries = files.filter((f) => f.endsWith('.js'));
const failures = [];

const inline = [];
for (const html of files.filter((f) => f.endsWith('.html'))) {
  const src = await readFile(html, 'utf8');
  let i = 0;
  for (const m of src.matchAll(/<script\b[^>]*type=["']module["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    if (m[1].trim()) inline.push({ id: `${path.relative(root, html)} (script ${++i})`, code: m[1] });
  }
}

for (const file of entries) {
  try {
    const mod = await load(file);
    if (mod.status === 'unlinked') await mod.link(linker); // đã được link khi một file khác import
  } catch (err) {
    failures.push(`${path.relative(root, file)}: ${err.message}`);
  }
}
for (const { id, code } of inline) {
  try {
    // identifier đặt ngay trong frontend/ để './js/...' phân giải đúng
    const mod = new vm.SourceTextModule(code, { identifier: `__inline__.js`, context });
    await mod.link(linker);
  } catch (err) {
    failures.push(`${id}: ${err.message}`);
  }
}

if (failures.length) {
  console.error(`Frontend có ${failures.length} lỗi:\n- ${[...new Set(failures)].join('\n- ')}`);
  process.exit(1);
}
console.log(`Frontend OK: ${entries.length} file JS, ${inline.length} script nội tuyến.`);
