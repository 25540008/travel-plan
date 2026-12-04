import NodeCache from 'node-cache';
import { AppError } from '../utils/AppError.js';

// Screen 7: quãng đường bộ giữa các hoạt động trong ngày, lấy từ OSRM (dữ liệu OpenStreetMap) qua backend.
// Chỉ trả số km theo đường bộ, không ước tính thời gian di chuyển.
export const MAX_ROUTE_POINTS = 25;
const OSRM_URL = process.env.OSRM_URL || 'https://router.project-osrm.org';
const TIMEOUT_MS = 4000;

const cache = new NodeCache({ stdTTL: 86400, checkperiod: 600, useClones: false }); // đường sá ít đổi: cache 1 ngày

export const clearRouteCache = () => cache.flushAll();

const round5 = (n) => Math.round(Number(n) * 1e5) / 1e5;
const km = (m) => Math.round(Number(m) / 10) / 100; // mét → km, 2 số lẻ

function unavailable() {
  return new AppError(502, 'ROUTE_UNAVAILABLE', 'Không tính được quãng đường đường bộ.');
}

async function fetchRoute(points, timeoutMs) {
  const coords = points.map(([lat, lng]) => `${lng},${lat}`).join(';'); // OSRM nhận kinh độ trước
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${OSRM_URL}/route/v1/driving/${coords}?overview=false&steps=false`, {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`OSRM ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Quãng đường bộ đi lần lượt qua các điểm [[lat, lng], ...].
 * Trả { legs: [{ km }], totalKm }: legs[i] là đoạn từ điểm i tới điểm i + 1, totalKm là tổng các đoạn.
 * OSRM lỗi, không tìm được đường hoặc quá thời gian → AppError 502 (frontend dùng khoảng cách đường chim bay).
 */
export async function getRoadRoute(points, { timeoutMs = TIMEOUT_MS } = {}) {
  const rounded = points.map(([lat, lng]) => [round5(lat), round5(lng)]);
  const key = rounded.map((p) => p.join(',')).join(';');

  const cached = cache.get(key);
  if (cached) return cached;

  let result;
  try {
    const data = await fetchRoute(rounded, timeoutMs);
    const legs = data?.routes?.[0]?.legs;
    if (data?.code !== 'Ok' || !Array.isArray(legs) || legs.length !== rounded.length - 1) throw new Error('bad shape');
    const legKm = legs.map((leg) => ({ km: km(leg.distance) }));
    result = { source: 'OSRM', legs: legKm, totalKm: km(legs.reduce((s, leg) => s + Number(leg.distance), 0)) };
  } catch {
    throw unavailable();
  }
  cache.set(key, result);
  return result;
}
