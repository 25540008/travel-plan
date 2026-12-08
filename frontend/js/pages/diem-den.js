// Screen 3 Điểm đến (UC 8 · TP-45). API: GET /api/public/destinations?page=&size=&q=&region=&type=&sort= (TP-43).
// BR 28: khối "Tháng x, y nên đi đâu?" = seasonal từ API. BR 29: nhãn "Đang vào mùa". BR 30: tìm không dấu (server).
// BR 31: chip vùng kèm số lượng (regionCounts) và chip loại. Tham số trên URL (?q=, ?region=, ?type=, ?sort=) để link từ
// Screen 1 (ô tìm "Điểm đến") và breadcrumb Screen 4 mở đúng bộ lọc.
import { get } from '../api.js';
import { pageUrl } from '../config.js';
import { coverHtml, destinationImage } from '../cover.js';
import { escapeHtml } from '../trip-utils.js';
import { formatMoneyShort } from '../format.js';
import { renderPagination, scrollToList } from '../pagination.js';

const PAGE_SIZE = 12; // lưới 4 cột: 12 thẻ mỗi trang, quá 12 điểm đến mới hiện phân trang
const REGIONS = [
  ['', 'Tất cả', 'ALL'],
  ['NORTH', 'Miền Bắc'],
  ['CENTRAL', 'Miền Trung'],
  ['HIGHLANDS', 'Tây Nguyên'],
  ['SOUTH', 'Miền Nam'],
];
const TYPES = [
  ['BEACH', 'Biển đảo'],
  ['MOUNTAIN', 'Núi rừng'],
  ['CULTURE', 'Văn hóa, di sản'],
];

const $ = (id) => document.getElementById(id);
const grid = $('grid');
const qInput = $('q');
const sortSel = $('sort');
const pager = $('pagination');

const params = new URLSearchParams(location.search);
const upper = (v) => (v || '').trim().toUpperCase();
const state = {
  q: (params.get('q') || '').trim(),
  region: REGIONS.some(([k]) => k && k === upper(params.get('region'))) ? upper(params.get('region')) : '',
  type: TYPES.some(([k]) => k === upper(params.get('type'))) ? upper(params.get('type')) : '',
  sort: params.get('sort') === 'name' ? 'name' : 'itineraries',
  page: Math.max(1, Math.floor(Number(params.get('page'))) || 1),
};
let regionCounts = {};
let requestId = 0;

qInput.value = state.q;
sortSel.value = state.sort;
$('crumb-home').href = pageUrl('home');

function syncUrl() {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.region) p.set('region', state.region);
  if (state.type) p.set('type', state.type);
  if (state.sort !== 'itineraries') p.set('sort', state.sort);
  if (state.page > 1) p.set('page', String(state.page));
  history.replaceState(null, '', `${location.pathname}${p.toString() ? `?${p}` : ''}`);
}

function renderChips() {
  const regionChips = REGIONS.map(([key, label, countKey]) => {
    const n = regionCounts[countKey || key];
    const on = !state.type && state.region === key;
    return `<button type="button" class="chip" role="radio" aria-checked="${on}" data-region="${key}">${label}${n !== undefined ? ` · ${n}` : ''}</button>`;
  });
  const typeChips = TYPES.map(
    ([key, label]) => `<button type="button" class="chip" role="radio" aria-checked="${state.type === key}" data-type="${key}">${label}</button>`,
  );
  $('chips').innerHTML = [...regionChips, ...typeChips].join('');
}

// "Tháng 3 – 5, 9 – 10" → "T3–T5, T9–T10"
const shortMonths = (d) => (d.bestTime ? d.bestTime.replace(/^Tháng\s*/, '').replace(/\d+/g, 'T$&').replace(/\s*–\s*/g, '–') : '—');

function cardHtml(d) {
  const tags = (d.tags || []).slice(0, 2);
  return `<a class="dl-card" href="${escapeHtml(pageUrl('destinationDetail', { slug: d.slug }))}">
    <div class="dl-card-art">
      ${coverHtml({ coverImage: destinationImage(d), destination: d.name }, 'cover')}
      ${d.regionLabel ? `<span class="dl-badge dl-badge-region">${escapeHtml(d.regionLabel)}</span>` : ''}
      ${d.inSeason ? `<span class="dl-badge dl-badge-season">${escapeHtml(d.seasonLabel || 'Đang vào mùa')}</span>` : ''}
    </div>
    <div class="dl-card-body">
      <h3>${escapeHtml(d.name)}</h3>
      <p class="meta">${escapeHtml(d.province || d.address || '')}</p>
      ${tags.length ? `<div class="dl-tags">${tags.map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
      <dl class="dl-facts">
        <div><dt>Hợp đi</dt><dd>${escapeHtml(shortMonths(d))}</dd></div>
        <div><dt>Từ</dt><dd>${d.fromPrice ? escapeHtml(formatMoneyShort(d.fromPrice)) : '—'}</dd></div>
        <div><dt>Lịch trình</dt><dd>${d.itineraryCount ?? 0}</dd></div>
      </dl>
    </div>
  </a>`;
}

function renderSeason(seasonal) {
  const items = seasonal?.items || [];
  $('season').hidden = !items.length;
  if (!items.length) return;
  $('season-title').textContent = seasonal.title;
  $('season-list').innerHTML = items
    .map(
      (d) => `<a class="dl-season-card" href="${escapeHtml(pageUrl('destinationDetail', { slug: d.slug }))}">
        ${coverHtml({ coverImage: destinationImage(d), destination: d.name }, 'cover')}
        <div>
          <span class="dl-pill">${escapeHtml(d.inSeason ? 'Đang vào mùa' : 'Sắp vào mùa')}</span>
          <h3>${escapeHtml(d.name)}</h3>
          <p>${escapeHtml(d.tagline || `Hợp đi ${d.bestTime || ''}`)}</p>
        </div>
      </a>`,
    )
    .join('');
}

/** Tải trang state.page. Đổi bộ lọc/tìm kiếm/sắp xếp → load() về trang 1; bấm số trang → load({ keepPage: true }). */
async function load({ keepPage = false } = {}) {
  const id = ++requestId;
  if (!keepPage) state.page = 1;
  grid.innerHTML = Array.from({ length: 4 }, () => '<div class="dl-skeleton"></div>').join('');
  grid.setAttribute('aria-busy', 'true');
  syncUrl();

  const p = new URLSearchParams({ page: state.page, size: PAGE_SIZE, sort: state.sort });
  if (state.q) p.set('q', state.q);
  if (state.region) p.set('region', state.region);
  if (state.type) p.set('type', state.type);

  try {
    const res = await get(`/public/destinations?${p}`, { auth: false });
    if (id !== requestId) return; // đã có yêu cầu mới hơn
    regionCounts = res.regionCounts || {};
    renderChips();
    renderSeason(res.seasonal);
    if (!(res.items || []).length && res.total > 0 && state.page > 1) {
      // trang trên URL vượt quá số trang → về trang cuối
      state.page = Math.ceil(res.total / PAGE_SIZE);
      return load({ keepPage: true });
    }
    grid.innerHTML = (res.items || []).map(cardHtml).join('');
    $('empty').hidden = res.total > 0;
    $('result-meta').textContent = res.total ? `${res.total} điểm đến` : '';
    renderPagination(pager, {
      page: state.page,
      total: res.total,
      size: PAGE_SIZE,
      onChange: (page) => {
        state.page = page;
        scrollToList($('result-meta'));
        load({ keepPage: true });
      },
    });
  } catch {
    if (id !== requestId) return;
    grid.innerHTML = '';
    pager.hidden = true;
    $('result-meta').textContent = 'Chưa tải được danh sách điểm đến. Bạn thử tải lại trang nhé.';
  } finally {
    if (id === requestId) grid.setAttribute('aria-busy', 'false');
  }
}

$('chips').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  if (chip.dataset.type !== undefined) {
    state.type = state.type === chip.dataset.type ? '' : chip.dataset.type;
    state.region = '';
  } else {
    state.region = chip.dataset.region;
    state.type = '';
  }
  load();
});

let debounce;
qInput.addEventListener('input', () => {
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    if (qInput.value.trim() === state.q) return;
    state.q = qInput.value.trim();
    load();
  }, 350);
});
$('search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  clearTimeout(debounce);
  state.q = qInput.value.trim();
  load();
});

sortSel.addEventListener('change', () => {
  state.sort = sortSel.value;
  load();
});

$('clear').addEventListener('click', () => {
  Object.assign(state, { q: '', region: '', type: '' });
  qInput.value = '';
  load();
});

renderChips();
load({ keepPage: true }); // giữ ?page= khi mở link hoặc tải lại trang
