import { Star } from 'lucide-react';
import { Cook } from '@/types';
import { VerifiedBadge } from './VerifiedBadge';
import { cn } from '@/lib/utils';

interface CookProfileProps {
  cook: Cook;
  size?: 'sm' | 'md' | 'lg';
  showBio?: boolean;
  className?: string;
}

export function CookProfile({ cook, size = 'md', showBio = false, className }: CookProfileProps) {
  const avatarSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  return (
    <div className={cn('flex items-center gap-3', className)}>
      {cook.avatar ? (
        <img
          src={cook.avatar}
          alt={cook.name}
          className={cn(
            'rounded-full object-cover ring-2 ring-cream-dark',
            avatarSizes[size]
          )}
        />
      ) : (
        <div className={cn(
          'rounded-full ring-2 ring-cream-dark bg-primary flex items-center justify-center text-primary-foreground font-bold',
          avatarSizes[size],
          size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : 'text-lg'
        )}>
          {cook.name.charAt(0).toUpperCase()}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={cn('font-semibold text-foreground', textSizes[size])}>
            {cook.name}
          </span>
          {cook.isVerified && <VerifiedBadge size="sm" />}
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-clay text-clay" />
            <span className="text-sm font-medium">{cook.rating}</span>
          </div>
          <span className="text-xs">•</span>
          <span className="text-sm">{cook.totalMeals} meals</span>
        </div>
        {showBio && (
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {cook.bio}
          </p>
        )}
      </div>
    </div>
  );
}