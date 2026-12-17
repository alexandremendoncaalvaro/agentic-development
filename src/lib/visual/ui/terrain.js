/* global $ */
function terrain() {
  const c = $('canvas'),
    w = c.clientWidth,
    h = c.clientHeight,
    d = Math.min(2, devicePixelRatio),
    ctx = c.getContext('2d');
  c.width = w * d;
  c.height = h * d;
  ctx.scale(d, d);
  let rand = 73;
  const random = () => (rand = (rand * 16807) % 2147483647) / 2147483647;
  const glow = ctx.createRadialGradient(w * 0.79, h * 0.49, 0, w * 0.79, h * 0.49, w * 0.31);
  glow.addColorStop(0, '#156f6355');
  glow.addColorStop(1, '#00181b00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = 'rgba(147,242,228,' + random() * 0.5 + ')';
    ctx.fillRect(random() * w, random() * h, 1, 1);
  }
  for (let x = w * 0.53; x < w; x += 48) {
    ctx.strokeStyle = '#8bdad914';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
    for (let y = 24; y < h; y += 48) {
      ctx.fillStyle = '#92f4db52';
      ctx.fillRect(x - 3, y, 7, 1);
      ctx.fillRect(x, y - 3, 1, 7);
    }
  }
  const peak = (x, m, s) => Math.exp(-Math.pow((x - m) / s, 2));
  function ridge(x, t) {
    return (
      h *
      (0.72 +
        0.49 * t -
        0.47 * peak(x, 0.79 + 0.105 * t, 0.064 + 0.02 * t) -
        0.24 * peak(x, 0.625 - 0.08 * t, 0.068) -
        0.28 * peak(x, 0.996 - 0.025 * t, 0.065) +
        0.066 * Math.sin(23 * x + 8 * t) +
        0.032 * Math.cos(57 * x - 3 * t) +
        0.014 * Math.sin(118 * x + 3 * t))
    );
  }
  for (let j = 0; j < 66; j++) {
    let t = j / 65;
    ctx.beginPath();
    for (let x = w * 0.25; x <= w + 2; x += 2) ctx.lineTo(x, ridge(x / w, t));
    ctx.lineWidth = j % 8 === 0 ? 1.25 : 0.8;
    ctx.strokeStyle = 'rgba(80,246,207,' + (1 - t * 0.81) * (j % 8 === 0 ? 0.94 : 0.56) + ')';
    ctx.stroke();
  }
  for (const x of [0.623, 0.786, 0.936]) {
    let y = ridge(x, 0);
    ctx.beginPath();
    ctx.arc(w * x, y, 9, 0, 7);
    ctx.strokeStyle = '#a5ffe59e';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * x, y, 3.5, 0, 7);
    ctx.fillStyle = '#dafff8';
    ctx.fill();
  }
}
new ResizeObserver(terrain).observe($('.hero'));
