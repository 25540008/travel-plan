// Phân trang dùng chung (Screen 2 Lịch trình mẫu, Screen 3 Điểm đến, Screen 5 Chuyến đi của tôi).
// renderPagination(el, { page, total, size, onChange }): vẽ « Trước 1 … 4 5 6 … 20 Sau »; chỉ 1 trang thì ẩn.

/** Danh sách số trang cần hiện quanh trang hiện tại, '…' cho khoảng bị lược. */
export function pageList(page, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const from = Math.max(2, Math.min(page - 1, pages - 4));
  const to = Math.min(pages - 1, Math.max(page + 1, 5));
  const list = [1];
  if (from > 3) list.push('…');
  else if (from === 3) list.push(2); // lược đúng 1 số thì hiện luôn số đó
  for (let i = from; i <= to; i++) list.push(i);
  if (to < pages - 2) list.push('…');
  else if (to === pages - 2) list.push(pages - 1);
  list.push(pages);
  return list;
}

export const pageCount = (total, size) => Math.max(1, Math.ceil(Number(total || 0) / size));

export function renderPagination(el, { page, total, size, onChange }) {
  const pages = pageCount(total, size);
  el.hidden = pages <= 1;
  if (pages <= 1) {
    el.innerHTML = '';
    return;
  }
  const btn = (p, label, aria, disabled = false) =>
    `<button type="button" class="page-btn" data-page="${p}" aria-label="${aria}"${disabled ? ' disabled' : ''}>${label}</button>`;
  el.innerHTML = [
    btn(page - 1, '‹ Trước', 'Trang trước', page <= 1),
    ...pageList(page, pages).map((p) =>
      p === '…'
        ? '<span class="page-gap" aria-hidden="true">…</span>'
        : `<button type="button" class="page-btn${p === page ? ' is-current' : ''}" data-page="${p}" aria-label="Trang ${p}"${p === page ? ' aria-current="page"' : ''}>${p}</button>`,
    ),
    btn(page + 1, 'Sau ›', 'Trang sau', page >= pages),
  ].join('');
  el.onclick = (e) => {
    const b = e.target.closest('[data-page]');
    if (!b || b.disabled) return;
    const next = Number(b.dataset.page);
    if (next !== page && next >= 1 && next <= pages) onChange(next);
  };
}

/** Sau khi đổi trang: cuộn về đầu danh sách (không cuộn nếu đầu danh sách đang nằm trong màn hình). */
export function scrollToList(el) {
  if (!el) return;
  const top = el.getBoundingClientRect().top;
  if (top < 0 || top > window.innerHeight * 0.6) {
    window.scrollTo({ top: window.scrollY + top - 96, behavior: 'smooth' });
  }
}
