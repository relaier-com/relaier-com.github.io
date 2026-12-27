// relaier: start page only
// Start page: the horizontal line turns into a wave while the pointer moves.
// The wave is a packet centred on the pointer's x; when movement stops the
// amplitude eases out and the line is flat again.
(function () {
  var host = document.querySelector('.hline.wave');
  if (!host) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var canvas = document.createElement('canvas');
  var ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) return;
  host.appendChild(canvas);
  host.classList.add('is-live');

  var H = 81, MID = 40;          // canvas height and the row of the resting line
  var SPREAD = 150;              // width of the wave packet in px
  var K = (2 * Math.PI) / 90;    // one wave every 90px
  var w = 0, dpr = 1, maxAmp = 10;
  var amp = 0, mx = 0, tx = 0, phase = 0;
  var lastX = null, lastY = null, last = 0, raf = 0;

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, H);
    ctx.beginPath();
    ctx.strokeStyle = '#2f3335';
    ctx.lineWidth = 1;
    var y0 = MID + 0.5;
    if (amp < 0.05) {
      ctx.moveTo(0, y0);
      ctx.lineTo(w, y0);
    } else {
      for (var x = 0; x <= w + 2; x += 2) {
        var d = x - mx;
        var env = Math.exp(-(d * d) / (2 * SPREAD * SPREAD));
        var y = y0 + amp * env * Math.sin(d * K - phase);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }

  function size() {
    w = host.clientWidth;
    if (!w) return;
    dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(H * dpr);
    maxAmp = Math.max(3, Math.min(12, w * 0.008));
    draw();
  }

  function tick(now) {
    var dt = Math.min(50, now - last) || 16;
    last = now;
    mx += (tx - mx) * Math.min(1, dt * 0.012);   // packet follows the pointer's x
    amp *= Math.pow(0.95, dt / 16.7);            // ease out when movement stops
    phase += dt * 0.012;
    if (amp < 0.05) { amp = 0; draw(); raf = 0; return; }
    draw();
    raf = requestAnimationFrame(tick);
  }

  window.addEventListener('pointermove', function (e) {
    if (!w || host.offsetParent === null) return;   // start page not visible
    var x = e.clientX - host.getBoundingClientRect().left;
    var moved = lastX === null ? 0 : Math.abs(x - lastX) + Math.abs(e.clientY - lastY);
    lastX = x; lastY = e.clientY;
    tx = x;
    if (amp < 0.05) mx = x;
    amp = Math.min(maxAmp, amp + moved * 0.25);
    if (!raf && amp >= 0.05) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }, { passive: true });

  if (window.ResizeObserver) new ResizeObserver(size).observe(host);
  window.addEventListener('resize', size);
  size();
})();
