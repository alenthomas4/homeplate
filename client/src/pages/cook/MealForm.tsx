import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useCookMeals } from '@/hooks/useMeals';
import { useApprovalStatus } from '@/hooks/useOnboarding';
import { toast } from 'sonner';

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
  const [ingredients, setIngredients] = useState('');
  const [portionSize, setPortionSize] = useState('Serves 1');
  const [quantityLimit, setQuantityLimit] = useState('20');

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
      setIngredients((existingMeal.ingredients || []).join(', '));
      setPortionSize(existingMeal.portion_size);
      setQuantityLimit(existingMeal.quantity_limit.toString());
    }
  }, [existingMeal]);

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
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Chicken Enchiladas Verdes"
                  className="mt-1.5 rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="description" className="text-sm font-medium text-foreground">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your dish..."
                  className="mt-1.5 rounded-xl"
                  rows={3}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="price" className="text-sm font-medium text-foreground">Price ($) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="12.50"
                  className="mt-1.5 rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="quantity" className="text-sm font-medium text-foreground">Quantity Limit</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={quantityLimit}
                  onChange={(e) => setQuantityLimit(e.target.value)}
                  className="mt-1.5 rounded-xl"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="ingredients" className="text-sm font-medium text-foreground">
                Ingredients (comma-separated)
              </Label>
              <Textarea
                id="ingredients"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                placeholder="Chicken, Corn tortillas, Tomatillos..."
                className="mt-1.5 rounded-xl"
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="portion" className="text-sm font-medium text-foreground">Portion Size</Label>
              <Input
                id="portion"
                value={portionSize}
                onChange={(e) => setPortionSize(e.target.value)}
                placeholder="Serves 1"
                className="mt-1.5 rounded-xl"
              />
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