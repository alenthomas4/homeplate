import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CalendarIcon } from 'lucide-react';
import { format, addDays } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useCookMeals } from '@/hooks/useMeals';
import { useApprovalStatus } from '@/hooks/useOnboarding';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { cuisineTypes, dietaryTags } from '@/data/mockData';

const allergenOptions = ['dairy', 'nuts', 'peanuts', 'gluten', 'soy', 'sesame', 'eggs', 'shellfish', 'fish'];

export default function MealForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const { data: cookMeals } = useCookMeals();
  const { data: approvalData, isLoading: approvalLoading } = useApprovalStatus('cook');
  const isApproved = approvalData?.isApproved ?? false;

  const existingMeal = isEditing ? cookMeals?.find((m: any) => m.id === id) : null;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [selectedDietary, setSelectedDietary] = useState<string[]>([]);
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([]);
  const [ingredients, setIngredients] = useState('');
  const [portionSize, setPortionSize] = useState('Serves 1');
  const [quantityLimit, setQuantityLimit] = useState('20');
  const [menuDate, setMenuDate] = useState<Date | undefined>(undefined);

  useEffect(() => {
    if (!approvalLoading && !isApproved) {
      toast.error('You must be approved before adding meals');
      navigate('/cook/menu');
    }
  }, [approvalLoading, isApproved, navigate]);

  useEffect(() => {
    if (existingMeal) {
      setName(existingMeal.name);
      setDescription(existingMeal.description);
      setPrice(existingMeal.price.toString());
      setCuisine(existingMeal.cuisine);
      setSelectedDietary(existingMeal.dietary_tags || []);
      setSelectedAllergens(existingMeal.allergens || []);
      setIngredients((existingMeal.ingredients || []).join(', '));
      setPortionSize(existingMeal.portion_size);
      setQuantityLimit(existingMeal.quantity_limit.toString());
      setMenuDate(existingMeal.menu_date ? new Date(existingMeal.menu_date + 'T00:00:00') : undefined);
    }
  }, [existingMeal]);

  const toggleChip = (value: string, list: string[], setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  return (
    <div className="min-h-screen bg-background pb-8">
      <div className="relative max-w-2xl mx-auto">
        <div className="aspect-[16/9] sm:aspect-[2/1] overflow-hidden sm:rounded-b-2xl bg-muted" />

        <button
          onClick={() => navigate('/cook/menu')}
          className="absolute top-4 left-4 w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center shadow-soft"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>

        {price && (
          <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full px-4 py-2 font-bold text-lg text-foreground shadow-soft">
            ${parseFloat(price || '0').toFixed(2)}
          </div>
        )}
      </div>

      <form>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="px-4 -mt-6 relative max-w-2xl mx-auto"
        >
          <div className="homeplate-card-elevated p-5 space-y-5">
            <div className="space-y-3">
              <div>
                <Label htmlFor="name" className="text-sm font-medium text-foreground">Meal Name *</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Chicken Enchiladas Verdes" className="mt-1.5 rounded-xl" />
              </div>

              <div>
                <Label htmlFor="description" className="text-sm font-medium text-foreground">Description</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your dish..." className="mt-1.5 rounded-xl" rows={3} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="price" className="text-sm font-medium text-foreground">Price ($) *</Label>
                <Input id="price" type="number" step="0.01" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="12.50" className="mt-1.5 rounded-xl" />
              </div>

              <div>
                <Label htmlFor="quantity" className="text-sm font-medium text-foreground">Quantity Limit</Label>
                <Input id="quantity" type="number" min="1" value={quantityLimit} onChange={(e) => setQuantityLimit(e.target.value)} className="mt-1.5 rounded-xl" />
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium text-foreground">Cuisine *</Label>
              <Select value={cuisine} onValueChange={setCuisine}>
                <SelectTrigger className="mt-1.5 rounded-xl">
                  <SelectValue placeholder="Select cuisine" />
                </SelectTrigger>
                <SelectContent>
                  {cuisineTypes.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-foreground mb-1.5 block">Menu Date *</Label>
              <p className="text-xs text-muted-foreground mb-2">Which date is this meal available for?</p>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal rounded-xl h-11',
                      !menuDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {menuDate ? format(menuDate, 'EEEE, MMMM d, yyyy') : 'Select a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={menuDate}
                    onSelect={setMenuDate}
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0)) || date > addDays(new Date(), 3)}
                    initialFocus
                    className={cn('p-3 pointer-events-auto')}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <h3 className="text-sm font-medium text-foreground mb-2">Dietary Tags</h3>
              <div className="flex flex-wrap gap-2">
                {dietaryTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleChip(tag, selectedDietary, setSelectedDietary)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                      selectedDietary.includes(tag)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-foreground mb-2">Contains Allergens</h3>
              <div className="flex flex-wrap gap-2">
                {allergenOptions.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleChip(a, selectedAllergens, setSelectedAllergens)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                      selectedAllergens.includes(a)
                        ? 'bg-destructive/10 text-destructive'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="ingredients" className="text-sm font-medium text-foreground">Ingredients (comma-separated)</Label>
              <Textarea id="ingredients" value={ingredients} onChange={(e) => setIngredients(e.target.value)} placeholder="Chicken, Corn tortillas, Tomatillos..." className="mt-1.5 rounded-xl" rows={2} />
            </div>

            <div>
              <Label htmlFor="portion" className="text-sm font-medium text-foreground">Portion Size</Label>
              <Input id="portion" value={portionSize} onChange={(e) => setPortionSize(e.target.value)} placeholder="Serves 1" className="mt-1.5 rounded-xl" />
            </div>

            <Button type="button" className="w-full h-14 rounded-xl text-base">
              {isEditing ? 'Save Changes' : 'Create Meal'}
            </Button>
          </div>
        </motion.div>
      </form>
    </div>
  );
}