// relaier: shared script for every page
// Make the visible gap from the glyphs to the vertical line (right)
// equal to the gap from the glyphs to the horizontal line (bottom),
// by measuring the actual ink of each mark in the loaded font.
(function () {
  var marks = document.querySelectorAll('.mark');
  var GAP = 0.12; // em, same on both sides
  function fit() {
    try {
      var ctx = document.createElement('canvas').getContext('2d');
      marks.forEach(function (mark) {
        ctx.font = '400 1000px ' + getComputedStyle(mark).fontFamily;
        var t = ctx.measureText(mark.textContent.trim());
        var rightBearing = (t.width - t.actualBoundingBoxRight) / 1000;
        var below = t.actualBoundingBoxDescent / 1000;
        if (!isFinite(rightBearing) || !isFinite(below)) return;
        mark.style.paddingRight = Math.max(0, GAP - rightBearing) + 'em';
        mark.style.paddingBottom = Math.max(0, GAP + below) + 'em';
      });
    } catch (e) {}
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
