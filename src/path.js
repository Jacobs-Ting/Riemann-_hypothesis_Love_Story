export const clear = (blocks, x, z) =>
  Math.abs(x) <= 6.52 &&
  Math.abs(z) <= 4.3 &&
  !blocks.some(([a, b, w, d]) => Math.abs(a - x) < w && Math.abs(b - z) < d);
export function route(blocks, x, z, goal) {
  let queue = [[x, z, []]],
    seen = new Set(),
    best = Infinity,
    result = [];
  for (let [a, b, path] of queue) {
    let dist = Math.hypot(goal[0] - a, goal[1] - b);
    if (dist < best) {
      best = dist;
      result = path;
    }
    if (dist < 0.16) break;
    for (let [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      let u = a + dx * 0.22,
        v = b + dz * 0.22,
        key = Math.round(u * 5) + "," + Math.round(v * 5);
      if (!seen.has(key) && clear(blocks, u, v)) {
        queue.push([u, v, [...path, [u, v]]]);
        seen.add(key);
      }
    }
  }
  return result;
}
