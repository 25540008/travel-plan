import { jest } from '@jest/globals';
import request from 'supertest';

// Test cho GET /api/public/route (Screen 7: tổng quãng đường bộ giữa các hoạt động trong ngày).
// fetch và Prisma đều được thay bằng bản giả: không gọi OSRM thật, không cần PostgreSQL.

class FakeKnownError extends Error {}
jest.unstable_mockModule('@prisma/client', () => ({
  PrismaClient: class {},
  Prisma: { PrismaClientKnownRequestError: FakeKnownError },
}));
const fakePrisma = {};
jest.unstable_mockModule('../src/lib/prisma.js', () => ({ default: fakePrisma, prisma: fakePrisma }));

const { default: app } = await import('../src/app.js');
const { getRoadRoute, clearRouteCache } = await import('../src/services/route.service.js');

const osrmBody = (meters) => ({
  code: 'Ok',
  routes: [{ distance: meters.reduce((a, b) => a + b, 0), duration: 999, legs: meters.map((m) => ({ distance: m, duration: 1 })) }],
});
const okResponse = (body) => ({ ok: true, status: 200, json: async () => body });
const HA_GIANG = '22.8233,104.9836;23.0590,104.9760;23.0712,105.3567';

let fetchMock;
beforeEach(() => {
  clearRouteCache();
  fetchMock = jest.fn(async () => okResponse(osrmBody([31250, 42870])));
  global.fetch = fetchMock;
});

describe('GET /api/public/route', () => {
  test('khách gọi được; gửi OSRM toạ độ dạng lng,lat; trả km từng đoạn và tổng', async () => {
    const res = await request(app).get(`/api/public/route?points=${HA_GIANG}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ source: 'OSRM', legs: [{ km: 31.25 }, { km: 42.87 }], totalKm: 74.12 });

    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.pathname).toBe('/route/v1/driving/104.9836,22.8233;104.976,23.059;105.3567,23.0712');
    expect(url.searchParams.get('overview')).toBe('false');
  });

  test('cùng danh sách điểm thì lấy từ cache, không gọi OSRM lần hai', async () => {
    await request(app).get(`/api/public/route?points=${HA_GIANG}`);
    await request(app).get(`/api/public/route?points=${HA_GIANG}`);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  describe('OSRM lỗi → 502 ROUTE_UNAVAILABLE', () => {
    test.each([
      ['mã lỗi HTTP', () => fetchMock.mockResolvedValue({ ok: false, status: 429, json: async () => ({}) })],
      ['lỗi mạng', () => fetchMock.mockRejectedValue(new TypeError('fetch failed'))],
      ['không tìm được đường', () => fetchMock.mockResolvedValue(okResponse({ code: 'NoRoute', routes: [] }))],
      ['số đoạn không khớp số điểm', () => fetchMock.mockResolvedValue(okResponse(osrmBody([1000])))],
    ])('%s', async (_, arrange) => {
      arrange();
      const res = await request(app).get(`/api/public/route?points=${HA_GIANG}`);
      expect(res.status).toBe(502);
      expect(res.body.code).toBe('ROUTE_UNAVAILABLE');
    });

    test('lỗi không bị lưu vào cache', async () => {
      fetchMock.mockRejectedValueOnce(new Error('boom'));
      expect((await request(app).get(`/api/public/route?points=${HA_GIANG}`)).status).toBe(502);
      expect((await request(app).get(`/api/public/route?points=${HA_GIANG}`)).status).toBe(200);
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    test('quá thời gian chờ thì huỷ yêu cầu', async () => {
      fetchMock.mockImplementation(
        (url, { signal }) =>
          new Promise((resolve, reject) => {
            signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
          }),
      );
      await expect(getRoadRoute([[10, 106], [11, 107]], { timeoutMs: 20 })).rejects.toMatchObject({ status: 502, code: 'ROUTE_UNAVAILABLE' });
    });
  });

  describe('kiểm tra tham số (400), không gọi OSRM', () => {
    const many = Array.from({ length: 26 }, (_, i) => `10.${i},106`).join(';');
    test.each([
      [''],
      ['points='],
      ['points=10,106'],
      ['points=10,106;abc,107'],
      ['points=10,106;91,107'],
      ['points=10,106;10,181'],
      ['points=10,106;10'],
      ['points=10,106;10,107,5'],
      [`points=${many}`],
    ])('%s', async (qs) => {
      const res = await request(app).get(`/api/public/route?${qs}`);
      expect(res.status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });
});
