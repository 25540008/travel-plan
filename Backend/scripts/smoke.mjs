#!/usr/bin/env node
// TP-58 · Chạy thử nhanh các luồng chính trên một bản đang chạy (local hoặc Render).
//
//   node scripts/smoke.mjs                                   # mặc định http://localhost:3000/api
//   node scripts/smoke.mjs https://travel-plan-api.onrender.com/api
//   npm run smoke -- https://travel-plan-api.onrender.com/api
//
// Luồng: health → đăng ký → đăng nhập → /auth/me → tạo chuyến → thêm hoạt động → thêm khoản chi
//        → xem danh sách + chi tiết điểm đến → lịch trình mẫu công khai → xoá chuyến thử.
// Mỗi lần chạy tạo một tài khoản smoke+<thời gian>@example.com (không xoá được qua API).
// Lưu ý gói free của Render ngủ sau 15 phút, nên request đầu có thể mất 30–60 giây.

const BASE = (process.argv[2] || process.env.SMOKE_API || 'http://localhost:3000/api').replace(/\/$/, '');
const TIMEOUT_MS = Number(process.env.SMOKE_TIMEOUT_MS || 90_000);

let token = null;
let failed = 0;

async function call(method, path, body) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { /* không phải JSON */ }
  return { status: res.status, json, text };
}

async function step(name, fn) {
  const t0 = Date.now();
  try {
    const note = await fn();
    console.log(`  ✓ ${name} (${Date.now() - t0} ms)${note ? ` · ${note}` : ''}`);
    return true;
  } catch (err) {
    failed += 1;
    console.log(`  ✗ ${name}: ${err.message}`);
    return false;
  }
}

function expectStatus(res, ...ok) {
  if (!ok.includes(res.status)) {
    const detail = res.json ? JSON.stringify(res.json).slice(0, 300) : res.text.slice(0, 200);
    throw new Error(`HTTP ${res.status}, cần ${ok.join('/')}: ${detail}`);
  }
}

// Ngày theo giờ Việt Nam, cách hôm nay `offset` ngày, dạng YYYY-MM-DD.
function vnDay(offset) {
  const d = new Date(Date.now() + 7 * 3600_000 + offset * 86_400_000);
  return d.toISOString().slice(0, 10);
}

const listOf = (json) => (Array.isArray(json) ? json : json?.items || json?.data || json?.destinations || []);

console.log(`Smoke test ${BASE}`);

const stamp = Date.now();
const account = { fullName: 'Smoke Test', email: `smoke+${stamp}@example.com`, password: `Smoke@${stamp}` };
account.confirmPassword = account.password;
let tripId = null;

await step('GET /health', async () => {
  const res = await call('GET', '/health');
  expectStatus(res, 200);
  return res.json?.status;
});

await step('POST /auth/register', async () => {
  const res = await call('POST', '/auth/register', account);
  expectStatus(res, 201);
  return res.json?.user?.email;
});

await step('POST /auth/login', async () => {
  const res = await call('POST', '/auth/login', { email: account.email, password: account.password });
  // (Bỏ qua các bước cần đăng nhập nếu bước này lỗi.)
  expectStatus(res, 200);
  if (!res.json?.token) throw new Error('không có token');
  token = res.json.token;
});

if (token) await step('GET /auth/me', async () => {
  const res = await call('GET', '/auth/me');
  expectStatus(res, 200);
});

if (token) await step('POST /trips', async () => {
  const res = await call('POST', '/trips', {
    title: 'Smoke test v1.0',
    destination: 'Đà Lạt, Lâm Đồng',
    startDate: vnDay(30),
    endDate: vnDay(32),
    budget: 5000000,
  });
  expectStatus(res, 201);
  tripId = res.json?.id;
  if (!tripId) throw new Error('không có id chuyến');
  return `id ${tripId}`;
});

if (tripId) {
  await step('POST /trips/:id/itinerary', async () => {
    const res = await call('POST', `/trips/${tripId}/itinerary`, {
      activityDate: vnDay(31),
      startTime: '08:00',
      endTime: '10:00',
      activity: 'Cà phê ngắm đồi',
      location: 'Đà Lạt',
    });
    expectStatus(res, 201);
  });

  await step('POST /trips/:id/expenses', async () => {
    const res = await call('POST', `/trips/${tripId}/expenses`, {
      description: 'Vé xe khách',
      amount: 350000,
      category: 'TRANSPORT',
      expenseDate: vnDay(30),
    });
    expectStatus(res, 201);
  });

  await step('GET /trips/:id', async () => {
    const res = await call('GET', `/trips/${tripId}`);
    expectStatus(res, 200);
  });
}

let slug = null;
await step('GET /public/destinations', async () => {
  const res = await call('GET', '/public/destinations');
  expectStatus(res, 200);
  const list = listOf(res.json);
  if (!list.length) throw new Error('danh sách điểm đến rỗng (đã chạy seed chưa?)');
  slug = list[0].slug;
  return `${list.length} điểm đến`;
});

if (slug) {
  await step(`GET /public/destinations/${slug}`, async () => {
    const res = await call('GET', `/public/destinations/${encodeURIComponent(slug)}`);
    expectStatus(res, 200);
  });
}

await step('GET /public/itineraries', async () => {
  const res = await call('GET', '/public/itineraries');
  expectStatus(res, 200);
  return `${listOf(res.json).length} lịch trình`;
});

if (tripId) {
  await step('DELETE /trips/:id (dọn chuyến thử)', async () => {
    const res = await call('DELETE', `/trips/${tripId}`);
    expectStatus(res, 200, 204);
  });
}

console.log(failed ? `\n${failed} bước lỗi.` : '\nTất cả các bước đều qua.');
process.exit(failed ? 1 : 0);
