// Static mock campus hub pin positions (relative to SVG viewBox 0 0 420 280)
const MOCK_HUBS = [
  { name: 'Library Commons',   x: 88,  y: 82  },
  { name: 'Engineering Hall',  x: 310, y: 60  },
  { name: 'Arts Center',       x: 340, y: 185 },
  { name: 'Student Union',     x: 145, y: 205 },
];

// Driver position that slowly animates along the route
const ROUTE_POINTS = [
  { x: 88,  y: 82  },
  { x: 140, y: 95  },
  { x: 195, y: 118 },
  { x: 248, y: 105 },
  { x: 310, y: 60  },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
