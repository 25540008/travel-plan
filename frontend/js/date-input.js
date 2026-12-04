// Ô ngày hiển thị dd/mm/yyyy cho mọi trình duyệt (input type="date" gốc hiện theo ngôn ngữ máy, ví dụ mm/dd/yyyy).
// enhanceDateInput(input): giữ nguyên <input type="date"> gốc (id, .value dạng yyyy-mm-dd, sự kiện input/change)
// nhưng ẩn nó đi; người dùng gõ vào một ô chữ dd/mm/yyyy hoặc bấm biểu tượng lịch để mở bộ chọn ngày gốc.
// Code cũ đọc/ghi input.value (ISO) và nghe 'input'/'change' như trước, không phải sửa.

const valueDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
const pad = (n) => String(n).padStart(2, '0');

/** '2026-12-05' → '05/12/2026'; rỗng/sai → ''. */
export function isoToDmy(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

/** '05/12/2026' (chấp nhận 5/12/2026, 05-12-2026, 05.12.2026) → '2026-12-05'; ngày không có thật → ''. */
export function dmyToIso(text) {
  const m = /^\s*(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\s*$/.exec(text || '');
  if (!m) return '';
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return '';
  return `${y}-${pad(mo)}-${pad(d)}`;
}

/** Tự chèn dấu "/" khi gõ số: 05122026 → 05/12/2026. */
function mask(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

const CALENDAR_ICON =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';

export function enhanceDateInput(date) {
  if (!date || date.dataset.dmy) return date;
  date.dataset.dmy = '1';

  const wrap = document.createElement('span');
  wrap.className = 'dmy-field';
  date.before(wrap);

  const text = document.createElement('input');
  text.type = 'text';
  text.id = `${date.id || 'date'}-dmy`;
  text.className = `${date.className} dmy-text`.trim();
  text.placeholder = 'dd/mm/yyyy';
  text.inputMode = 'numeric';
  text.autocomplete = 'off';
  text.maxLength = 10;
  text.required = date.required;
  date.required = false; // ô gốc bị ẩn nên không để trình duyệt báo lỗi lên nó

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'dmy-btn';
  btn.setAttribute('aria-label', 'Chọn ngày trên lịch');
  btn.innerHTML = CALENDAR_ICON;

  date.classList.add('dmy-native');
  date.tabIndex = -1;
  date.setAttribute('aria-hidden', 'true');
  wrap.append(text, btn, date);

  // nhãn <label for="id"> trỏ sang ô chữ để bấm nhãn là gõ được
  if (date.id) document.querySelectorAll(`label[for="${date.id}"]`).forEach((l) => (l.htmlFor = text.id));

  const show = () => (text.value = isoToDmy(valueDesc.get.call(date)));

  // code cũ gán date.value = 'yyyy-mm-dd' → ô chữ cập nhật theo
  Object.defineProperty(date, 'value', {
    configurable: true,
    get: () => valueDesc.get.call(date),
    set: (v) => {
      valueDesc.set.call(date, v);
      show();
      checkRange();
    },
  });
  // code cũ gọi date.focus() → focus ô chữ
  date.focus = (opts) => text.focus(opts);

  // is-invalid (viền đỏ) đặt lên ô gốc → hiện trên ô chữ
  new MutationObserver(() => text.classList.toggle('is-invalid', date.classList.contains('is-invalid'))).observe(date, {
    attributes: true,
    attributeFilter: ['class'],
  });

  function checkRange() {
    const iso = valueDesc.get.call(date);
    let msg = '';
    if (text.value && !iso) msg = 'Ngày không hợp lệ, nhập theo dạng dd/mm/yyyy.';
    else if (iso && date.min && iso < date.min) msg = `Ngày phải từ ${isoToDmy(date.min)} trở đi.`;
    else if (iso && date.max && iso > date.max) msg = `Ngày phải trước hoặc bằng ${isoToDmy(date.max)}.`;
    text.setCustomValidity(msg);
  }

  const emit = () => {
    date.dispatchEvent(new Event('input', { bubbles: true }));
    date.dispatchEvent(new Event('change', { bubbles: true }));
  };

  text.addEventListener('input', () => {
    const masked = mask(text.value);
    if (masked !== text.value) text.value = masked;
    const iso = dmyToIso(text.value);
    const before = valueDesc.get.call(date);
    // chỉ báo đổi khi đã gõ đủ ngày hợp lệ, hoặc xoá trắng
    if (iso || !text.value) {
      valueDesc.set.call(date, iso);
      if (iso !== before) emit();
    } else if (before) {
      valueDesc.set.call(date, '');
      emit();
    }
    checkRange();
  });
  text.addEventListener('blur', () => {
    if (valueDesc.get.call(date)) show(); // 5/1/2027 → 05/01/2027
    checkRange();
  });

  // chọn trên bộ chọn ngày gốc
  date.addEventListener('change', (e) => {
    if (e.isTrusted) {
      show();
      checkRange();
      date.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  btn.addEventListener('click', () => {
    try {
      date.showPicker();
    } catch {
      text.focus();
    }
  });

  show();
  checkRange();
  return date;
}

/** Áp dụng cho mọi input[type=date] trong root (mặc định cả trang). */
export function enhanceDateInputs(root = document) {
  root.querySelectorAll('input[type="date"]').forEach(enhanceDateInput);
}
