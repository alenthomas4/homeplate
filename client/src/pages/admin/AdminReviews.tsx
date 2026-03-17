import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Shield, Eye, EyeOff, Flag, Loader2, AlertTriangle, Ban } from 'lucide-react';
import { RoleNav } from '@/components/RoleNav';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useAllReviews, useModerateReview, useSuspendCook } from '@/hooks/useReviews';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

export default function AdminReviews() {
  const { data: reviews = [], isLoading } = useAllReviews();
  const moderate = useModerateReview();
  const suspendCook = useSuspendCook();
  const [filter, setFilter] = useState<'all' | 'flagged' | 'hidden'>('all');
  const [search, setSearch] = useState('');

  // Cook rating aggregation
  const cookRatings = reviews.reduce((acc, r) => {
    if (!acc[r.cook_id]) acc[r.cook_id] = { name: r.cook_name || '', ratings: [], total: 0 };
    acc[r.cook_id].ratings.push(r.rating);
    acc[r.cook_id].total++;
    return acc;
  }, {} as Record<string, { name: string; ratings: number[]; total: number }>);

  const lowRatedCooks = Object.entries(cookRatings)
    .map(([id, data]) => ({
      id,
      name: data.name,
      avg: data.ratings.reduce((a, b) => a + b, 0) / data.ratings.length,
      total: data.total,
    }))
    .filter((c) => c.avg < 3.0 && c.total >= 3)
    .sort((a, b) => a.avg - b.avg);

  const filtered = reviews.filter((r) => {
    if (filter === 'flagged' && !r.is_flagged) return false;
    if (filter === 'hidden' && !r.is_hidden) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!r.student_name?.toLowerCase().includes(q) && !r.cook_name?.toLowerCase().includes(q) && !r.comment?.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const handleModerate = async (reviewId: string, action: 'hide' | 'unhide' | 'flag' | 'unflag') => {
    try {
      await moderate.mutateAsync({ reviewId, action });
      toast.success(`Review ${action}d`);
    } catch {
      toast.error('Failed to moderate review');
    }
  };

  return (
    <div className="page-container bg-background">
      <header className="bg-gradient-admin px-6 pt-8 pb-5 border-b border-border">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs font-medium text-sage-dark uppercase tracking-wider">Admin Console</p>
          <h1 className="text-xl font-bold text-foreground">Reviews & Moderation</h1>
          <p className="text-sm text-muted-foreground">{reviews.length} total reviews</p>
        </motion.div>
      </header>

      {/* Low-rated cooks alert */}
      {lowRatedCooks.length > 0 && (
        <div className="px-4 pt-4">
          <div className="bg-destructive/10 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm font-semibold">Low-Rated Cooks</span>
            </div>
            {lowRatedCooks.map((cook) => (
              <div key={cook.id} className="flex items-center justify-between text-sm">
                <span className="text-foreground">{cook.name} — ⭐ {cook.avg.toFixed(1)} ({cook.total} reviews)</span>
                <Button
                  size="sm"
                  variant="destructive"
                  className="h-7 text-xs rounded-lg"
                  onClick={() => {
                    suspendCook.mutate(
                      { cookId: cook.id, suspend: true, reason: `Average rating ${cook.avg.toFixed(1)} < 3.0` },
                      { onSuccess: () => toast.success(`${cook.name} suspended`) }
                    );
                  }}
                >
                  <Ban className="w-3 h-3 mr-1" /> Suspend
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="px-4 py-3 space-y-3">
        <Input
          placeholder="Search reviews..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-10 rounded-xl bg-muted border-0"
        />
        <div className="flex gap-2">
          {(['all', 'flagged', 'hidden'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium transition-all capitalize',
                filter === f ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <main className="px-4 pb-24 space-y-3">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <Star className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No reviews found</p>
          </div>
        ) : (
          filtered.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
              className={cn('homeplate-card p-4', review.is_hidden && 'opacity-60', review.is_flagged && 'ring-2 ring-destructive/30')}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-foreground text-sm">{review.student_name}</p>
                    <span className="text-xs text-muted-foreground">→ {review.cook_name}</span>
                  </div>
                  <div className="flex gap-0.5 mt-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={cn('w-3.5 h-3.5', s <= review.rating ? 'fill-clay text-clay' : 'text-muted-foreground/20')} />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {review.is_flagged && <Badge variant="destructive" className="text-[10px]">Flagged</Badge>}
                  {review.is_hidden && <Badge variant="secondary" className="text-[10px]">Hidden</Badge>}
                </div>
              </div>

              {review.comment && (
                <p className="text-sm text-muted-foreground mb-2 line-clamp-3">{review.comment}</p>
              )}

              <div className="flex items-center justify-between">
                <p className="text-[10px] text-muted-foreground">
                  {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
                </p>
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0"
                    onClick={() => handleModerate(review.id, review.is_flagged ? 'unflag' : 'flag')}
                  >
                    <Flag className={cn('w-3.5 h-3.5', review.is_flagged ? 'text-destructive' : 'text-muted-foreground')} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0"
                    onClick={() => handleModerate(review.id, review.is_hidden ? 'unhide' : 'hide')}
                  >
                    {review.is_hidden ? <Eye className="w-3.5 h-3.5 text-muted-foreground" /> : <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />}
                  </Button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </main>

      <RoleNav role="admin" />
    </div>
  );
}
