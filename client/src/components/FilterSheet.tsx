import { useState } from 'react';
import { Filter } from 'lucide-react';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { useApp } from '../context/AppContext';
import { cuisineTypes, dietaryTags, mockPickupHubs } from '../data/mockData';
import type { CuisineType, DietaryTag } from '../types';
import { cn } from '../../../server/src/lib/utils';

export function FilterSheet() {
  const { filters, setFilters, resetFilters } = useApp();
  const [open, setOpen] = useState(false);

  const activeFilterCount = 
    filters.cuisines.length + 
    filters.dietary.length + 
    (filters.hub ? 1 : 0);

  const toggleCuisine = (cuisine: CuisineType) => {
    setFilters({
      ...filters,
      cuisines: filters.cuisines.includes(cuisine)
      ? filters.cuisines.filter((c: CuisineType) => c !== cuisine)
      : [...filters.cuisines, cuisine],
    });
  };

  const toggleDietary = (tag: DietaryTag) => {
    setFilters({
      ...filters,
      dietary: filters.dietary.includes(tag)
        ? filters.dietary.filter((t: string) => t !== tag)
        : [...filters.dietary, tag],
    });
  };

  const selectHub = (hubId: string | null) => {
    setFilters({ ...filters, hub: hubId });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full gap-2 border-border bg-card hover:bg-muted"
        >
          <Filter className="w-4 h-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl">
        <SheetHeader className="pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-semibold">Filters</SheetTitle>
            {activeFilterCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="text-accent hover:text-accent/80"
              >
                Clear all
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="space-y-6 overflow-y-auto pb-24">
          {/* Cuisine */}
          <div>
            <h3 className="font-medium text-foreground mb-3">Cuisine</h3>
            <div className="flex flex-wrap gap-2">
              {cuisineTypes.map((cuisine) => (
                <FilterChip
                  key={cuisine}
                  label={cuisine}
                  isSelected={filters.cuisines.includes(cuisine)}
                  onClick={() => toggleCuisine(cuisine)}
                />
              ))}
            </div>
          </div>

          {/* Dietary */}
          <div>
            <h3 className="font-medium text-foreground mb-3">Dietary Preferences</h3>
            <div className="flex flex-wrap gap-2">
              {dietaryTags.map((tag) => (
                <FilterChip
                  key={tag}
                  label={formatDietaryTag(tag)}
                  isSelected={filters.dietary.includes(tag)}
                  onClick={() => toggleDietary(tag)}
                />
              ))}
            </div>
          </div>

          {/* Pickup Hub */}
          <div>
            <h3 className="font-medium text-foreground mb-3">Pickup Location</h3>
            <div className="flex flex-wrap gap-2">
              <FilterChip
                label="All Locations"
                isSelected={filters.hub === null}
                onClick={() => selectHub(null)}
              />
              {mockPickupHubs.map((hub) => (
                <FilterChip
                  key={hub.id}
                  label={hub.name}
                  isSelected={filters.hub === hub.id}
                  onClick={() => selectHub(hub.id)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Apply Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-card via-card to-transparent">
          <Button
            className="w-full h-12 text-base rounded-xl"
            onClick={() => setOpen(false)}
          >
            Show Results
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

interface FilterChipProps {
  label: string;
  isSelected: boolean;
  onClick: () => void;
}

function FilterChip({ label, isSelected, onClick }: FilterChipProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-4 py-2 rounded-full text-sm font-medium transition-all',
        isSelected
          ? 'bg-primary text-primary-foreground'
          : 'bg-muted text-muted-foreground hover:bg-muted/80'
      )}
    >
      {label}
    </button>
  );
}

function formatDietaryTag(tag: DietaryTag): string {
  const labels: Record<DietaryTag, string> = {
    vegetarian: 'Vegetarian',
    vegan: 'Vegan',
    'vegan-option': 'Vegan Option',
    halal: 'Halal',
    kosher: 'Kosher',
    'gluten-free': 'Gluten-Free',
    'dairy-free': 'Dairy-Free',
    'nut-free': 'Nut-Free',
  };
  return labels[tag];
}
