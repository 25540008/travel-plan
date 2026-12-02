// Screen 13 Đặt mật khẩu mới (UC 5 · TP-17). API: POST /api/auth/reset-password { token, password, confirmPassword } (TP-11).
// Token lấy từ ?token= trong link email (TP-12). Sai / hết hạn / đã dùng → MSG 12. Thành công → MSG 13, đăng nhập lại.
import { post } from '../api.js';
import { pageUrl } from '../config.js';
import { clearSession } from '../auth.js';
import { showFieldError, clearFieldError, applyServerErrors } from '../ui.js';
import { msg } from '../messages.js';
import { initPasswordFields } from '../password.js';

const form = document.getElementById('reset-form');
const { password, confirmPassword } = form.elements;
const formError = document.getElementById('form-error');
const submit = form.querySelector('[type="submit"]');
const invalidBox = document.getElementById('invalid-box');
const doneBox = document.getElementById('done-box');

const token = (new URLSearchParams(location.search).get('token') || '').trim();

// Token không nên nằm lại trên thanh địa chỉ / lịch sử sau khi đã đọc.
if (token) history.replaceState(null, '', location.pathname);

for (const [id, name] of [['back-link', 'login'], ['login-link', 'login'], ['again-link', 'forgotPassword']]) {
  document.getElementById(id).href = pageUrl(name);
}

function showInvalid(text = msg('MSG 12')) {
  form.hidden = true;
  invalidBox.hidden = false;
  document.getElementById('invalid-text').textContent = text;
}

if (!token) showInvalid();
else form.hidden = false;

initPasswordFields();

const checkPassword = () => {
  if (!password.value) return msg('MSG 29', { label: 'mật khẩu mới' });
  return password.value.length < 6 || password.value.length > 100 ? msg('MSG 4') : '';
};
const checkConfirm = () => {
  if (!confirmPassword.value) return msg('MSG 29', { label: 'lại mật khẩu' });
  return confirmPassword.value === password.value ? '' : msg('MSG 5');
};
const apply = (input, error) => (error ? showFieldError(input, error) : clearFieldError(input), !error);
const checks = [
  [password, () => apply(password, checkPassword())],
  [confirmPassword, () => apply(confirmPassword, checkConfirm())],
];
for (const [input, check] of checks) input.addEventListener('blur', check);

// Thanh độ mạnh giống Screen 11
const strength = document.getElementById('strength');
const rules = Object.fromEntries([...document.querySelectorAll('#strength-list li')].map((li) => [li.dataset.rule, li]));
function updateStrength() {
  const v = password.value;
  const ok = {
    length: v.length >= 6,
    match: v.length > 0 && v === confirmPassword.value,
    mix: /\d/.test(v) && /\p{L}/u.test(v),
  };
  for (const [rule, li] of Object.entries(rules)) li.classList.toggle('ok', ok[rule]);
  strength.dataset.level = v ? String(!ok.length ? 1 : ok.mix ? 3 : 2) : '0';
}
password.addEventListener('input', updateStrength);
confirmPassword.addEventListener('input', updateStrength);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  formError.hidden = true;
  const invalid = checks.filter(([, check]) => !check()).map(([input]) => input);
  if (invalid.length) return invalid[0].focus();

  submit.disabled = true;
  try {
    const res = await post(
      '/auth/reset-password',
      { token, password: password.value, confirmPassword: confirmPassword.value },
      { auth: false },
    );
    clearSession(); // phiên cũ (nếu có) không còn đúng mật khẩu
    form.hidden = true;
    doneBox.hidden = false;
    document.getElementById('done-text').textContent = res?.message || msg('MSG 13');
    document.getElementById('step-3').className = 'done';
  } catch (err) {
    if (err.code === 'MSG 12') return showInvalid(err.message);
    if (err.status === 400 && applyServerErrors(form, err.errors)) return;
    if (err.status) {
      formError.textContent = err.message || msg('SERVER_ERROR');
      formError.hidden = false;
    }
  } finally {
    submit.disabled = false;
  }
});
