export function animate(a, t, walk, talk, typing) {
  let step = Math.sin(t * 10);
  a.body.position.y =
    (a.sit ? -0.12 : 0) +
    (walk ? 0.052 * Math.abs(step) : 0.012 * Math.sin(t * 2));
  a.head.rotation.x =
    (typing ? 0.22 : 0.025) +
    Math.sin(t * (talk ? 8 : 2)) * (talk ? 0.065 : 0.023);
  a.mouth.scale.y = talk ? 0.032 + 0.017 * Math.sin(t * 18) : 0.017;
  for (let e of a.eyes) e.scale.y = t % 4 < 0.12 ? 0.008 : 0.068;
  for (let [arm, leg, s] of a.limbs) {
    arm.rotation.x = typing
      ? -1.36 + 0.1 * Math.sin(t * 15 + s)
      : a.sit
        ? -1.18
        : walk
          ? s * step * 0.56
          : talk && s === 1
            ? -1.02 + 0.22 * Math.sin(t * 6)
            : -0.09;
    if (!a.sit) leg.rotation.x = walk ? -s * step * 0.49 : 0;
  }
}
