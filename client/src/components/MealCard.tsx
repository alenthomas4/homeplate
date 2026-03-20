import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Meal } from '../../../server/src/types';
import { cn } from '../../../server/src/lib/utils'

interface MealCardProps {
  meal: Meal;
  index?: number;
  className?: string;
}

export function MealCard({ meal, index = 0, className }: MealCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link
        to={`/meal/${meal.id}`}
        className={cn(
          'group block homeplate-card overflow-hidden transition-gentle hover:shadow-medium active:scale-[0.98]',
          className
        )}
      >
        {/* Square Image */}
        <div className="relative aspect-square overflow-hidden">
          <img
            src={meal.image}
            alt={meal.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {/* Subtle dark gradient overlay at bottom for depth */}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/20 to-transparent" />
          {/* Cuisine badge overlay */}
          <div className="absolute top-2 left-2 bg-sage/90 backdrop-blur-sm rounded-full px-2 py-1 text-xs font-medium text-sage-dark shadow-soft">
            {meal.cuisine}
          </div>
          {/* Price badge - clay orange */}
          <div className="absolute top-2 right-2 bg-clay text-clay-dark rounded-full px-2.5 py-1 text-sm font-bold shadow-medium">
            ${meal.price.toFixed(2)}
          </div>
        </div>

        {/* Condensed Content */}
        <div className="p-3 space-y-1">
          <h3 className="font-semibold text-sm text-foreground leading-tight line-clamp-1">
            {meal.name}
          </h3>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="w-3.5 h-3.5 fill-clay text-clay" />
            <span className="font-medium">{meal.cook.rating.toFixed(1)}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
