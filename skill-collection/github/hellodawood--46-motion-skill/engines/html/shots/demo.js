/* Demo film (delete when your first shot exists). 120 frames at 30 fps, invented brand "Northwind".
   Shows the grammar in two shots joined by a whip pair:
   S1 (f0-59)  a report card snap-settles in (39 % on its first frame), the headline builds word by word at the measured
               offsets, one word slot-rolls, the camera keeps a slow push so nothing is ever frozen, and the shot leaves
               on an accelerating exit (~1.5x per frame) that peaks on the cut.
   S2 (f60-119) starts already moving the same way and snap-settles: a typed prompt, a click, the end line.
   Every number is a pure function of F. window.SPEED gives render.mjs the on-screen speed for motion blur. */
(() => {
  const B = BRAND;
  const CUT = 60, EXIT_N = 8;                         // S1's last 8 frames accelerate into the cut
  const exitP = F => EX(F - (CUT - EXIT_N), EXIT_N);   // 0 -> 1 over frames 52..60
  const exitY = F => -760 * exitP(F);                  // px: the card leaves upward, still half in frame on the cut
                                                       // (an exit that leaves the frame BEFORE the cut = an empty frame = a flash)
  const enterY = F => 700 * (1 - SS(n30(F, CUT - 1))); // S2 arrives from below, already moving: 39 % in on its first frame

  SHOT({ id: 'report', f0: 0, f1: CUT - 1, render(lf, F) {
    const cam = 1 + .0018 * F;                                         // never frozen: a slow push
    const inY = 520 * (1 - SS(n30(F, -1)));                           // frame 0 already 39 % in (no empty frame 0)
    const y = 260 + inY + exitY(F);
    // lines are broken BY HAND and never wrap: animating a width inside wrapping text re-wrapped "for" onto the other
    // line on a single frame (TESTED: a one-frame kink). Each line is laid out at its final positions.
    const l1 = F < 34 ? headline(F, 6, ['Your', 'weekly', 'report,'])
      : `Your ${slotRoll(F, 34, 'weekly', 'daily', { lineH: '1.15em', font: `600 84px ${B.font}`, ls: '-.035em' })} report,`;
    const l2 = headline(F, 6, ['written', 'for', 'you.'], { offsets: [10, 13, 17], accent: [2] });
    const card = A(360, y, 1200, 560, `border-radius:36px;background:#fff;border:1px solid ${B.line};box-shadow:0 30px 80px -30px rgba(20,20,30,.18)`,
      `<div class="a" style="left:72px;top:64px;font:500 26px ${B.font};color:${B.dim};letter-spacing:.01em">Northwind · Monday</div>
       <div class="a" style="left:72px;top:120px;font:600 84px/1.08 ${B.font};letter-spacing:-.035em;color:${B.ink};white-space:nowrap">${l1}<br>${l2}</div>
       <div class="a" style="left:72px;top:420px;width:${(1056 * SS(n30(F, 18))).toFixed(1)}px;height:8px;border-radius:4px;background:${B.accent}"></div>`);
    return `<div class="a" style="inset:0;background:${B.page}">${camera(card, cam, (1 - cam) * 960, (1 - cam) * 540)}</div>`;
  } });

  SHOT({ id: 'ask', f0: CUT, f1: 119, render(lf, F) {
    const y = 300 + enterY(F), cam = 1 + .0018 * (F - CUT);   // the same slow push as shot 1: a still shot 2 froze (TESTED)
    const press = clickScale(F, 92);
    const body = A(460, y, 1000, 150, `border-radius:75px;background:#fff;border:1px solid ${B.line};box-shadow:0 20px 60px -24px rgba(20,20,30,.2)`,
      `<div class="a" style="left:64px;top:46px;font:500 46px ${B.font};letter-spacing:-.02em;color:${B.ink};white-space:nowrap">${typed(F, 66, 'Summarise last week')}</div>
       <div class="a" style="left:866px;top:27px;width:96px;height:96px;border-radius:48px;background:${B.accent};transform:scale(${press});transform-origin:50% 80%"></div>`);
    const end = SS(n30(F, 98));
    const line = A(0, 640 + 40 * (1 - end), 1920, null, `text-align:center;opacity:${end.toFixed(3)};font:600 64px ${B.font};letter-spacing:-.03em;color:${B.ink}`, 'Northwind writes it.');
    return `<div class="a" style="inset:0;background:${B.page}">${camera(body + line, cam, (1 - cam) * 960, (1 - cam) * 540)}</div>`;
  } });

  // fastest on-screen speed (px per film frame) for motion blur: the card's vertical move is the only fast thing here
  window.SPEED = F => {
    const yAt = f => f < CUT ? 260 + 520 * (1 - SS(n30(f, -1))) + exitY(f) : 300 + enterY(f);
    return Math.abs(yAt(F + .5) - yAt(F - .5));
  };
})();
