// Screen 12 Quên mật khẩu (UC 4 · TP-16). API: POST /api/auth/forgot-password (TP-11).
// BR 14: tối đa 3 lần / email / 15 phút (server trả 429 MSG 9). BR 16: nút [Gửi lại] khoá 60 giây.
import { post } from '../api.js';
import { pageUrl } from '../config.js';
import { validateInput, applyServerErrors, clearFieldError } from '../ui.js';
import { msg } from '../messages.js';

const RESEND_SECONDS = 60;

const form = document.getElementById('forgot-form');
const email = form.elements.email;
const formError = document.getElementById('form-error');
const submit = form.querySelector('[type="submit"]');
const sentBox = document.getElementById('sent-box');
const sentText = document.getElementById('sent-text');
const resendBtn = document.getElementById('resend-btn');
const resendError = document.getElementById('resend-error');
const steps = [...document.querySelectorAll('.reset-steps li')];

let lastEmail = '';
let timer = null;

const query = new URLSearchParams(location.search);
if (query.get('email')) email.value = query.get('email'); // từ Screen 10 mang email đã gõ sang

function setStep(n) {
  steps.forEach((li, i) => {
    li.classList.toggle('done', i + 1 < n);
    li.classList.toggle('current', i + 1 === n);
  });
}

function showError(box, text) {
  box.textContent = text;
  box.hidden = false;
}

function startCountdown() {
  clearInterval(timer);
  let left = RESEND_SECONDS;
  resendBtn.disabled = true;
  resendBtn.textContent = `Gửi lại sau ${left}s`;
  timer = setInterval(() => {
    left -= 1;
    if (left > 0) {
      resendBtn.textContent = `Gửi lại sau ${left}s`;
      return;
    }
    clearInterval(timer);
    resendBtn.disabled = false;
    resendBtn.textContent = 'Gửi lại';
  }, 1000);
}

async function send(address) {
  const res = await post('/auth/forgot-password', { email: address }, { auth: false });
  return res?.message || msg('MSG 11');
}

function errorText(err) {
  if (err.status === 429) return msg('MSG 9');
  return err.message || msg('SERVER_ERROR');
}

email.addEventListener('blur', () => validateInput(email));
email.required = true;
email.dataset.label = 'Email';

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  formError.hidden = true;
  if (!validateInput(email)) return email.focus();

  submit.disabled = true;
  try {
    lastEmail = email.value.trim();
    sentText.textContent = await send(lastEmail);
    form.hidden = true;
    sentBox.hidden = false;
    setStep(2);
    startCountdown();
  } catch (err) {
    if (err.status === 400 && applyServerErrors(form, err.errors)) return;
    if (err.status) showError(formError, errorText(err));
  } finally {
    submit.disabled = false;
  }
});

resendBtn.addEventListener('click', async () => {
  resendError.hidden = true;
  resendBtn.disabled = true;
  try {
    sentText.textContent = await send(lastEmail);
    startCountdown();
  } catch (err) {
    if (err.status) showError(resendError, errorText(err));
    resendBtn.disabled = err.status === 429; // MSG 9: chờ 15 phút, không cho bấm tiếp
    if (err.status !== 429) resendBtn.textContent = 'Gửi lại';
  }
});

document.getElementById('change-email').addEventListener('click', () => {
  clearInterval(timer);
  sentBox.hidden = true;
  form.hidden = false;
  resendError.hidden = true;
  clearFieldError(email);
  setStep(1);
  email.select();
});

document.getElementById('login-link').href = pageUrl('login');
document.getElementById('back-link').href = pageUrl('login');
