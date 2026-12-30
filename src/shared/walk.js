// Một bước đi theo đường đã tìm (findPath). Tách riêng khỏi phần vẽ để kiểm thử được bằng Node: dev/test-walk.mjs
import { resolveCollision, findPath, PLAYER_RADIUS } from './world.js';

/**
 * @param {{ x:number, z:number, path:{x:number,z:number}[], replans?:number }} w người đi; path bị rút dần khi tới từng điểm rẽ
 * @param {number} step quãng đường của bước này (m)
 * @returns {{ dx:number, dz:number, state:'go'|'done'|'stuck' }} hướng vừa đi và kết quả
 */
export function walkStep(map, w, step) {
  const target = w.path[w.path.length - 1];
  // phải tới sát điểm rẽ mới rẽ: rẽ sớm là cắt vào góc vật cản
  while (w.path.length > 1 && Math.hypot(w.path[0].x - w.x, w.path[0].z - w.z) < 0.03) w.path.shift();
  if (w.path.length === 1 && Math.hypot(target.x - w.x, target.z - w.z) < 0.15) return { dx: 0, dz: 0, state: 'done' };
  const wp = w.path[0];
  const dx = wp.x - w.x, dz = wp.z - w.z, len = Math.hypot(dx, dz), d = Math.min(step, len);
  const p = resolveCollision(w.x + (dx / len) * d, w.z + (dz / len) * d, PLAYER_RADIUS, map);
  const moved = Math.hypot(p.x - w.x, p.z - w.z);
  if (moved < d * 0.3) {
    // vướng vật cản: tìm lại đường từ chỗ đang đứng; vài lần vẫn vướng mới chịu dừng
    w.replans = (w.replans || 0) + 1;
    if (w.replans > 5) return { dx: 0, dz: 0, state: 'stuck' };
    w.path = findPath(map, w.x, w.z, target.x, target.z);
    return { dx, dz, state: 'go' };
  }
  const out = { dx: p.x - w.x, dz: p.z - w.z, state: 'go' };
  w.x = p.x; w.z = p.z;
  return out;
}
