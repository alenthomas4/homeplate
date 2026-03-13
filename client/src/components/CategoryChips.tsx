import { forwardRef, useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../../server/src/lib/utils'

interface CategoryChipsProps {
  categories: string[];
  selectedCategory: string | null;
  onSelect: (category: string | null) => void;
}

const chipColors = [
  'bg-sage text-white',
  'bg-clay text-white',
  'bg-brown text-white',
  'bg-sage-light text-white',
  'bg-clay-light text-white',
  'bg-brown-light text-white',
];

const categoryEmojis: Record<string, string> = {
  'Indian': '🍛',
  'Asian': '🍜',
  'Mexican': '🌮',
  'Mediterranean': '🥙',
  'American': '🍔',
  'Italian': '🍝',
  'Japanese': '🍣',
  'Chinese': '🥡',
  'Thai': '🍲',
  'Korean': '🥘',
};

export const CategoryChips = forwardRef<HTMLDivElement, CategoryChipsProps>(
  function CategoryChips({ categories, selectedCategory, onSelect }, ref) {
    const scrollRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={ref} className="relative -mx-4 px-4">
        <div
          ref={scrollRef}
          className="flex gap-2 overflow-x-auto scrollbar-hide pb-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(null)}
            className={cn(
              'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all',
              selectedCategory === null
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            🍽️ All
          </motion.button>

          {categories.map((category, index) => {
            const isSelected = selectedCategory === category;
            const colorClass = chipColors[index % chipColors.length];
            const emoji = categoryEmojis[category] || '🍴';

            return (
              <motion.button
                key={category}
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelect(isSelected ? null : category)}
                className={cn(
                  'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all',
                  isSelected
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : colorClass + ' hover:opacity-80'
                )}
              >
                {emoji} {category}
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }
);
