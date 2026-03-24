import { useEffect, useState } from 'react';
import { Navigation, MapPin, Circle } from 'lucide-react';
import { DeliveryBatch } from '@/hooks/useDriver';
import { cn } from '@/lib/utils';

interface DriverMapProps {
  activeBatch?: DeliveryBatch | null;
  hubLocations?: Array<{ id: string; name: string; address: string; lat?: number; lng?: number }>;
  className?: string;
}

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

export default function DriverMap({ activeBatch, hubLocations = [], className = '' }: DriverMapProps) {
  const [progress, setProgress] = useState(0);
  const [driverPos, setDriverPos] = useState(ROUTE_POINTS[0]);

  // Animate driver dot along route
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        const next = (p + 0.003) % 1;
        // Map overall progress to segment
        const totalSegs = ROUTE_POINTS.length - 1;
        const scaled = next * totalSegs;
        const seg = Math.floor(scaled);
        const t = scaled - seg;
        const from = ROUTE_POINTS[Math.min(seg, totalSegs - 1)];
        const to   = ROUTE_POINTS[Math.min(seg + 1, totalSegs)];
        setDriverPos({ x: lerp(from.x, to.x, t), y: lerp(from.y, to.y, t) });
        return next;
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  const activeHubName = activeBatch?.hub_name;
  const activeHub = MOCK_HUBS.find(h => h.name === activeHubName) ?? MOCK_HUBS[1];

  return (
    <div className={cn('relative overflow-hidden rounded-2xl', className)} style={{ background: '#1a2236' }}>

      {/* ── SVG mock map ── */}
      <svg
        viewBox="0 0 420 280"
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Base fill */}
        <rect width="420" height="280" fill="#1a2236" />

        {/* ── Blocks / buildings ── */}
        {[
          [20, 20, 60, 40], [100, 15, 80, 35], [200, 10, 70, 30], [290, 20, 55, 40],
          [365, 15, 45, 30], [20, 80, 50, 45], [380, 70, 30, 50],
          [20, 155, 65, 38], [100, 148, 35, 40], [155, 150, 28, 35],
          [200, 145, 55, 45], [275, 140, 40, 45], [335, 135, 55, 45],
          [20, 225, 70, 45], [110, 228, 55, 42], [190, 230, 65, 38],
          [275, 220, 50, 48], [345, 225, 60, 44],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="3" fill="#243050" />
        ))}

        {/* ── Roads (light grey-blue) ── */}
        <rect x="0"   y="62"  width="420" height="14" fill="#2d3f5a" />
        <rect x="0"   y="130" width="420" height="14" fill="#2d3f5a" />
        <rect x="0"   y="200" width="420" height="14" fill="#2d3f5a" />
        <rect x="75"  y="0"   width="12"  height="280" fill="#2d3f5a" />
        <rect x="178" y="0"   width="12"  height="280" fill="#2d3f5a" />
        <rect x="293" y="0"   width="12"  height="280" fill="#2d3f5a" />
        <rect x="377" y="0"   width="12"  height="280" fill="#2d3f5a" />

        {/* Road centre dashes */}
        {[69, 137, 207].map((y, i) => (
          Array.from({ length: 14 }).map((_, j) => (
            <rect key={`${i}-${j}`} x={j * 32} y={y} width="16" height="2" fill="#3d5070" />
          ))
        ))}
        {[81, 184, 299, 383].map((x, i) => (
          Array.from({ length: 10 }).map((_, j) => (
            <rect key={`${i}-${j}`} x={x} y={j * 30} width="2" height="16" fill="#3d5070" />
          ))
        ))}

        {/* ── Active route highlight ── */}
        <polyline
          points={ROUTE_POINTS.map(p => `${p.x},${p.y}`).join(' ')}
          fill="none"
          stroke="#4f8ef7"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.25"
        />
        <polyline
          points={ROUTE_POINTS.map(p => `${p.x},${p.y}`).join(' ')}
          fill="none"
          stroke="#4f8ef7"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="10 6"
          opacity="0.8"
        />

        {/* ── Hub pins ── */}
        {MOCK_HUBS.map((hub) => {
          const isActive = hub.name === activeHubName;
          return (
            <g key={hub.name}>
              {isActive && (
                <circle cx={hub.x} cy={hub.y} r="16" fill="#4f8ef7" opacity="0.18" />
              )}
              <circle
                cx={hub.x} cy={hub.y} r="7"
                fill={isActive ? '#4f8ef7' : '#3a4f72'}
                stroke={isActive ? '#fff' : '#5a7aaa'}
                strokeWidth="2"
              />
              <circle cx={hub.x} cy={hub.y} r="3" fill={isActive ? '#fff' : '#8aaad0'} />
              <rect x={hub.x + 10} y={hub.y - 9} width={hub.name.length * 5.2} height="14" rx="3" fill="#0d1929" opacity="0.8" />
              <text x={hub.x + 13} y={hub.y + 1} fontSize="7" fill="#c8d8f0" fontFamily="system-ui">{hub.name}</text>
            </g>
          );
        })}

        {/* ── Driver dot (animated) ── */}
        <circle cx={driverPos.x} cy={driverPos.y} r="14" fill="#4f8ef7" opacity="0.2" />
        <circle cx={driverPos.x} cy={driverPos.y} r="9" fill="#4f8ef7" stroke="#fff" strokeWidth="2.5" />
        <text x={driverPos.x} y={driverPos.y + 3.5} textAnchor="middle" fontSize="8" fill="#fff">🚗</text>

        {/* ── ETA badge (top-right corner) ── */}
        <rect x="328" y="10" width="82" height="28" rx="8" fill="#0d1929" opacity="0.9" />
        <text x="340" y="28" fontSize="8.5" fill="#8aaad0" fontFamily="system-ui">ETA</text>
        <text x="358" y="28" fontSize="11" fontWeight="bold" fill="#4f8ef7" fontFamily="system-ui">4 min</text>
      </svg>

      {/* ── Top header pill ── */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-md rounded-full px-3 py-1.5 border border-white/10">
        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-[11px] font-semibold text-white">Online · Campus Area</span>
      </div>

      {/* ── Bottom info card ── */}
      <div className="absolute bottom-3 left-3 right-3 bg-black/70 backdrop-blur-md rounded-2xl p-3 border border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#1c3a6e' }}>
            <Navigation className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-semibold text-white truncate">
              {activeHubName ?? 'Engineering Hall'}
            </p>
            <p className="text-[10px] text-blue-300 truncate">
              {activeBatch?.hub_address ?? 'Engineering Building, Lobby'}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[11px] font-bold text-blue-400">1.2 km</p>
            <p className="text-[10px] text-slate-400">away</p>
          </div>
        </div>
      </div>
    </div>
  );
}
