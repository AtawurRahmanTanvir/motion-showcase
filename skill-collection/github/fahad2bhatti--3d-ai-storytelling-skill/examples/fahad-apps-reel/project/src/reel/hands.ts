// Hand regions in IMAGE pixels (1438x2576). Set HANDS_DEBUG = true to see red boxes, adjust, then set false.
export const HANDS_DEBUG = false;
export const HANDS = [
  // x,y,w,h = box around the hand. px,py = pivot (wrist) as fraction of the box. amount = motion strength
  { x: 1020, y: 1930, w: 260, h: 200, px: 0.15, py: 0.9, amount: 1 },
];
