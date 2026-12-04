import express from 'express';
import { z } from 'zod';
import { validate } from '../middlewares/validate.js';
import { getRoadRoute, MAX_ROUTE_POINTS } from '../services/route.service.js';

// Screen 7: GET /api/public/route?points=lat,lng;lat,lng;... → quãng đường bộ từng đoạn và tổng (km).
const pointsSchema = z
  .string({ error: 'MSG 1|Vui lòng nhập danh sách điểm.' })
  .trim()
  .min(1, 'MSG 1|Vui lòng nhập danh sách điểm.')
  .transform((s, ctx) => {
    const pts = s.split(';').map((p) => p.split(',').map((x) => (x.trim() === '' ? NaN : Number(x))));
    const ok = pts.every(
      (p) => p.length === 2 && p.every(Number.isFinite) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180,
    );
    if (!ok) {
      ctx.addIssue({ code: 'custom', message: 'MSG 3|Toạ độ không đúng định dạng.' });
      return z.NEVER;
    }
    if (pts.length < 2 || pts.length > MAX_ROUTE_POINTS) {
      ctx.addIssue({ code: 'custom', message: `MSG 3|Cần từ 2 đến ${MAX_ROUTE_POINTS} điểm.` });
      return z.NEVER;
    }
    return pts;
  });

const routeSchema = { query: z.object({ points: pointsSchema }) };

const router = express.Router();

router.get('/', validate(routeSchema), async (req, res, next) => {
  try {
    return res.status(200).json(await getRoadRoute(req.valid.query.points));
  } catch (err) {
    next(err);
  }
});

export default router;
