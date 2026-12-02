import request from 'supertest';
import app from '../src/app.js';
import prisma from '../src/lib/prisma.js';
import { signToken } from '../src/utils/jwt.js';

// TP-44: API quản trị điểm đến, chỉ vai trò CONTENT_ADMIN. Chạy trên PostgreSQL thật (như clone.test.js).

const SLUG = 'test-admin-tp44';
const SLUG2 = 'test-admin-tp44-doi';

describe('TP-44: /api/admin/destinations', () => {
  let admin;
  let user;
  let adminToken;
  let userToken;
  let createdId;

  const asAdmin = (req) => req.set('Authorization', `Bearer ${adminToken}`);

  beforeAll(async () => {
    await prisma.destination.deleteMany({ where: { slug: { in: [SLUG, SLUG2] } } });
    admin = await prisma.user.upsert({
      where: { email: 'admin_tp44@travelplan.vn' },
      update: { role: 'CONTENT_ADMIN' },
      create: { fullName: 'Quản trị TP-44', email: 'admin_tp44@travelplan.vn', passwordHash: 'x', role: 'CONTENT_ADMIN' },
    });
    user = await prisma.user.upsert({
      where: { email: 'user_tp44@travelplan.vn' },
      update: {},
      create: { fullName: 'Người dùng TP-44', email: 'user_tp44@travelplan.vn', passwordHash: 'x' },
    });
    adminToken = signToken(admin);
    userToken = signToken(user);
  });

  afterAll(async () => {
    await prisma.destination.deleteMany({ where: { slug: { in: [SLUG, SLUG2] } } });
    await prisma.user.deleteMany({ where: { email: { in: ['admin_tp44@travelplan.vn', 'user_tp44@travelplan.vn'] } } });
    await prisma.$disconnect();
  });

  const body = {
    name: 'Điểm thử TP-44',
    slug: SLUG,
    province: 'Đồng Nai',
    region: 'SOUTH',
    latitude: 10.95,
    longitude: 106.82,
    bestMonths: [12, 1, 2],
    spots: [{ name: 'Thác thử', category: 'TREKKING' }],
    costs: [{ category: 'FOOD', amount: 300000 }],
  };

  it('chưa đăng nhập → 401', async () => {
    const res = await request(app).post('/api/admin/destinations').send(body);
    expect(res.status).toBe(401);
  });

  it('người dùng thường → 403', async () => {
    const res = await request(app).post('/api/admin/destinations').set('Authorization', `Bearer ${userToken}`).send(body);
    expect(res.status).toBe(403);
  });

  it('thiếu toạ độ, sai slug → 400 kèm lỗi từng trường', async () => {
    const res = await asAdmin(request(app).post('/api/admin/destinations')).send({ ...body, slug: 'Sai Slug', latitude: '' });
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['slug', 'latitude']));
  });

  it('tạo điểm đến kèm địa điểm và chi phí → 201, hiện ngay ở API công khai', async () => {
    // gọi danh sách trước để có cache, rồi kiểm tra cache được xoá sau khi tạo
    await request(app).get('/api/public/destinations?size=100');

    const res = await asAdmin(request(app).post('/api/admin/destinations')).send(body);
    expect(res.status).toBe(201);
    expect(res.body.slug).toBe(SLUG);
    expect(res.body.bestMonths).toEqual([1, 2, 12]);
    expect(res.body.spots).toHaveLength(1);
    expect(res.body.costs[0].amount).toBe(300000);
    createdId = res.body.id;

    const list = await request(app).get('/api/public/destinations?size=100');
    expect(list.body.items.map((d) => d.slug)).toContain(SLUG);

    const detail = await request(app).get(`/api/public/destinations/${SLUG}`);
    expect(detail.status).toBe(200);
    expect(detail.body.bestMonths).toEqual([1, 2, 12]);
  });

  it('trùng slug → 409', async () => {
    const res = await asAdmin(request(app).post('/api/admin/destinations')).send(body);
    expect(res.status).toBe(409);
  });

  it('sửa một phần (đổi slug, tên) → 200', async () => {
    const res = await asAdmin(request(app).put(`/api/admin/destinations/${createdId}`)).send({ slug: SLUG2, name: 'Điểm đã sửa' });
    expect(res.status).toBe(200);
    expect(res.body.slug).toBe(SLUG2);
    expect(res.body.spots).toHaveLength(1); // không gửi spots → giữ nguyên
  });

  it('thêm, sửa, xoá địa điểm con và chi phí', async () => {
    const spot = await asAdmin(request(app).post(`/api/admin/destinations/${createdId}/spots`)).send({ name: 'Chợ thử', category: 'FOOD' });
    expect(spot.status).toBe(201);
    const upd = await asAdmin(request(app).put(`/api/admin/destinations/${createdId}/spots/${spot.body.id}`)).send({ name: 'Chợ đêm thử' });
    expect(upd.body.name).toBe('Chợ đêm thử');
    const delSpot = await asAdmin(request(app).delete(`/api/admin/destinations/${createdId}/spots/${spot.body.id}`));
    expect(delSpot.status).toBe(200);

    const cost = await asAdmin(request(app).post(`/api/admin/destinations/${createdId}/costs`)).send({ category: 'LODGING', amount: 500000 });
    expect(cost.status).toBe(201);
    const delCost = await asAdmin(request(app).delete(`/api/admin/destinations/${createdId}/costs/${cost.body.id}`));
    expect(delCost.status).toBe(200);
  });

  it('xoá điểm đến → 200, sau đó 404', async () => {
    const res = await asAdmin(request(app).delete(`/api/admin/destinations/${createdId}`));
    expect(res.status).toBe(200);
    const again = await asAdmin(request(app).delete(`/api/admin/destinations/${createdId}`));
    expect(again.status).toBe(404);
    const detail = await request(app).get(`/api/public/destinations/${SLUG2}`);
    expect(detail.status).toBe(404);
  });
});
