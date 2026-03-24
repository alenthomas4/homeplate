Verifieimport { BadgeCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VerifiedBadgeProps {
  className?: string;
  size?: 'sm' | 'md';
}

export function VerifiedBadge({ className, size = 'sm' }: VerifiedBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium rounded-full',
        'bg-sage/10 text-sage-dark',
        size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1',
        className
      )}
    >
      <BadgeCheck className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />
      <span>Verified</span>
    </span>
  );
}
