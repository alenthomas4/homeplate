import { useEffect, useState } from 'react';
import { Navigation } from 'lucide-react';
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

  return (
    <div className={cn('relative overflow-hidden rounded-2xl', className)} style={{ background: '#1a2236' }}>
    </div>
  );
}
