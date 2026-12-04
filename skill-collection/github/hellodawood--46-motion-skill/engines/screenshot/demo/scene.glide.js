/* Demo scene for the glide template (copy into your film folder as scene.js). Invented Northwind dashboard.
   ONE idea: your dashboard, alive. The total locks onto its value, the chart draws itself, the cards lift into focus as
   the camera drifts past, then one strike lands the page flat and a new sale mounts on a single frame.
   Beats (seconds at 60 fps): 0 already drifting, the odometer already spinning (cold open: frame 0 is mid-motion) |
   0-1.6 the chart draws | 1.55 chart lifts 72 px | 2.55 tabs | 3.33 the accounts card, its rows 4 frames apart |
   4.83 the activity card | 5.6 THE STRIKE: one move to the flat end pose | +2 still frames | the sale row mounts | 0.8 s hold.
   Every lift is placed so the card sits in the focus band as it crosses it (check with stills, not by feel). */
SCENE({
  fps: 60,
  floor: ['#EDEBE7', '#E3E0DB'],          // a shade under the page, darker at the corners
  pageRadius: 14, pageShadow: .16, hairline: '#E4E1DC',
  camera: { foc: 4000, tilt: 50, yaw: -1, strike: 5.6,
    from: { look: [700, 250], dist: 2817 }, to: { look: [760, 690], dist: 2469 }, endScale: 1.0, focusY: 700 },
  lifts: {
    label: { up: -2, h: 40, lag: 1 }, total: { up: -2, h: 46, lag: 1 },     // already floating on frame 0
    chart: { up: 1.55, h: 72, lag: 2 }, tabs: { up: 2.55, h: 40, lag: 2 },
    accounts: { up: 3.33, h: 70, th: 2.5, lag: 3 },
    acc1: { up: 3.40, h: 20, parent: 'accounts' }, acc2: { up: 3.47, h: 20, parent: 'accounts' },
    acc3: { up: 3.54, h: 20, parent: 'accounts' }, acc4: { up: 3.61, h: 20, parent: 'accounts' },
    activity: { up: 4.83, h: 70, th: 2.5, lag: 4 },
  },
  cards: { accounts: 18, activity: 18 },
  // the odometer is already rolling on frame 0 (step at F -10) and its columns land left to right ~1.2 s in
  odometer: { piece: 'total', v0: 40103.45, steps: [{ F: -10, v: 48210.75 }], opts: { pitch: 64, settle: 70, stag: 6 } },
  chart: { piece: 'chart', F0: -2, F1: 96, keys: [[0, 1], [.7, .8], [1, 0]] },
  mount: { piece: 'actNew', after: 3 },
  hold: 48,
});
