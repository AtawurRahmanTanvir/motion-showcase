/* Demo scene for the explode template (copy into your film folder as scene.js). Invented Northwind dashboard.
   ONE idea: everything your dashboard is made of, then it snaps back together on the beat.
   Beats (s): 0.25 the camera starts to leave the flat view | 1.05 layers pop up one by one, 0.10 s apart (once the tilt
   is under 1 px/frame: starting at 1.00 against the still-settling camera made a 10 px out-and-back on the top bar) |
   2.30 contents lift off their cards | 3.60 THE BEAT: everything lands flat (accelerating into it, the hard stop is the
   snap) | rest by 4.22. 4.6 s total: an earlier 8 s version spent 4.9 s on a slow orbit where nothing happened.
   Heights fall toward the camera (the top bar, at the back, highest; the cards at the front lowest) so nothing slides
   over the piece behind it. check.mjs explode measures it: cards lifted higher than the chart behind them overlapped it. */
SCENE({
  fps: 60, frames: 276, foc: 3600,
  exploded: { pitch: 44, yaw: .8, pz: 100 },
  drift: { yaw: -.6, pitch: -.45, zoom: .010 },
  floor: ['#F6F5F2', '#ECEAE6'], wall: [.88, .87, .85], plateRadii: [14, 14, 14, 14],
  slabs: [
    { id: 'top', piece: 'top', z: 200, radii: [14, 14, 0, 0] },
    { id: 'side', piece: 'side', z: 120, radii: [0, 0, 0, 14] },
    { id: 'numbers', content: true, z: 90, subs: ['label', 'total', 'delta'] },          // no card: only its content lifts
    { id: 'chart', content: true, z: 80, subs: ['chart', 'tabs'] },
    { id: 'accounts', piece: 'accounts', z: 50, radii: [18, 18, 18, 18], subs: ['accTitle', 'acc1', 'acc2', 'acc3', 'acc4'] },
    { id: 'activity', piece: 'activity', z: 50, radii: [18, 18, 18, 18], subs: ['actTitle', 'actNew', 'act2', 'act3', 'act4'] },
  ],
  subZ: { label: 30, total: 40, delta: 30, chart: 40, tabs: 20, accTitle: 36, acc1: 26, acc2: 26, acc3: 26, acc4: 26, actTitle: 36, actNew: 24, act2: 24, act3: 24, act4: 24 },
  subOrder: ['total', 'chart', 'acc1', 'actNew'],
  subWith: { label: 'total', delta: 'total', tabs: 'chart', accTitle: 'acc1', acc2: 'acc1', acc3: 'acc1', acc4: 'acc1', actTitle: 'actNew', act2: 'actNew', act3: 'actNew', act4: 'actNew' },
});
