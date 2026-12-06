import { jest } from '@jest/globals';

// Test mẫu email ET 1 (SRS 8.2) và việc gửi qua nodemailer (TP-12). Không gửi email thật.

const sendMail = jest.fn(async () => ({ messageId: 'x' }));
const createTransport = jest.fn(() => ({ sendMail }));
jest.unstable_mockModule('nodemailer', () => ({ default: { createTransport } }));

const { buildPasswordResetEmail, sendPasswordResetMail, frontendUrl } = await import('../src/utils/mailer.js');

const link = 'http://localhost:8080/dat-lai-mat-khau.html?token=abc123';

describe('ET 1: nội dung email', () => {
  test('tiêu đề đúng và có cả bản HTML lẫn bản text', () => {
    const mail = buildPasswordResetEmail({ fullName: 'Nguyễn Văn An', link });
    expect(mail.subject).toBe('[Travelplan] Đặt lại mật khẩu của bạn');
    expect(mail.html).toContain('<html');
    expect(mail.text.length).toBeGreaterThan(0);
  });

  test.each(['html', 'text'])('bản %s có lời chào, link, hiệu lực 15 phút, dùng một lần và ghi chú tự động', (kind) => {
    const body = buildPasswordResetEmail({ fullName: 'Nguyễn Văn An', link })[kind];
    expect(body).toContain('Chào Nguyễn Văn An');
    expect(body).toContain('Bạn vừa yêu cầu đặt lại mật khẩu');
    expect(body).toContain(link);
    expect(body).toContain('15 phút');
    expect(body).toContain('một lần');
    expect(body).toContain('hãy bỏ qua email này');
    expect(body).toContain('email tự động');
  });

  test('bản HTML có nút "Đặt mật khẩu mới" trỏ tới link', () => {
    const { html } = buildPasswordResetEmail({ fullName: 'An', link });
    expect(html).toMatch(/<a href="http:\/\/localhost:8080\/dat-lai-mat-khau\.html\?token=abc123"[^>]*>Đặt mật khẩu mới<\/a>/);
  });

  test('họ tên chứa ký tự HTML được mã hóa, không chèn được thẻ', () => {
    const { html } = buildPasswordResetEmail({ fullName: '<script>alert(1)</script>', link });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
});

describe('gửi qua nodemailer', () => {
  const OLD = { ...process.env };
  afterEach(() => {
    process.env = { ...OLD };
    createTransport.mockClear();
    sendMail.mockClear();
  });

  beforeEach(() => delete process.env.BREVO_API_KEY);

  test('thiếu SMTP_HOST thì ném lỗi để nơi gọi ghi log', async () => {
    delete process.env.SMTP_HOST;
    await expect(sendPasswordResetMail({ to: 'a@b.vn', fullName: 'A', link })).rejects.toThrow(/SMTP_HOST/);
    expect(sendMail).not.toHaveBeenCalled();
  });

  test('có SMTP_HOST thì gửi tới đúng người với tiêu đề, text và html', async () => {
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'bot@example.com';
    process.env.SMTP_PASS = 'secret';
    await sendPasswordResetMail({ to: 'an@example.com', fullName: 'An', link });
    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({ host: 'smtp.example.com', port: 587, secure: false, auth: { user: 'bot@example.com', pass: 'secret' } }),
    );
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'an@example.com', subject: '[Travelplan] Đặt lại mật khẩu của bạn', text: expect.any(String), html: expect.any(String) }),
    );
  });

  test('frontendUrl ưu tiên FRONTEND_URL và bỏ dấu / ở cuối', () => {
    process.env.FRONTEND_URL = 'https://travelplan.example.com/';
    expect(frontendUrl()).toBe('https://travelplan.example.com');
  });
});

describe('gửi qua API Brevo (Render Free chặn SMTP)', () => {
  const OLD = { ...process.env };
  const realFetch = global.fetch;
  afterEach(() => {
    process.env = { ...OLD };
    global.fetch = realFetch;
    sendMail.mockClear();
  });

  test('có BREVO_API_KEY thì gọi API Brevo với người gửi, người nhận và nội dung, không dùng SMTP', async () => {
    process.env.BREVO_API_KEY = 'key-123';
    process.env.MAIL_FROM = 'travelplan@example.com';
    global.fetch = jest.fn(async () => ({ ok: true, status: 201, text: async () => '' }));
    await sendPasswordResetMail({ to: 'an@example.com', fullName: 'An', link });
    expect(sendMail).not.toHaveBeenCalled();
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect(opts.headers['api-key']).toBe('key-123');
    const body = JSON.parse(opts.body);
    expect(body.sender).toEqual({ name: 'Travelplan', email: 'travelplan@example.com' });
    expect(body.to).toEqual([{ email: 'an@example.com' }]);
    expect(body.subject).toBe('[Travelplan] Đặt lại mật khẩu của bạn');
    expect(body.htmlContent).toContain(link);
  });

  test('Brevo trả lỗi thì ném lỗi để nơi gọi ghi log', async () => {
    process.env.BREVO_API_KEY = 'bad';
    global.fetch = jest.fn(async () => ({ ok: false, status: 401, text: async () => 'Key not found' }));
    await expect(sendPasswordResetMail({ to: 'a@b.vn', fullName: 'A', link })).rejects.toThrow(/Brevo 401/);
  });
});
