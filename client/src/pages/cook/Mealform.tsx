import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ImagePlus, X, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cuisineTypes } from '@/data/mockData';
import { Switch } from '@/components/ui/switch';
import { useCreateMeal, useUpdateMeal, useCookMeals } from '@/hooks/useMeals';
import { usePickupHubs } from '@/hooks/usePickupHubs';
import { toast } from 'sonner';

const allergenOptions = ['dairy', 'nuts', 'peanuts', 'gluten', 'soy', 'sesame', 'eggs', 'shellfish', 'fish'];


export default function MealForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [quantityLimit, setQuantityLimit] = useState('20');
  const [portionSize, setPortionSize] = useState('Serves 1');
  const [allergens, setAllergens] = useState<string[]>([]);
  const [preparedFresh, setPreparedFresh] = useState(true);
  const [pickupHubId, setPickupHubId] = useState<string>('');
  const [menuDate, setMenuDate] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [timeSlots, setTimeSlots] = useState<{ slot_time: string; available_quantity: number }[]>([
    { slot_time: '', available_quantity: 5 },
  ]);

  const createMeal = useCreateMeal();
  const updateMeal = useUpdateMeal();
  const { data: cookMeals } = useCookMeals();
  const { data: pickupHubs = [] } = usePickupHubs();

  // Load existing meal data when editing
  useEffect(() => {
    if (!isEditing || !cookMeals) return;
    const meal = cookMeals.find((m: any) => m.id === id);
    if (!meal) return;
    setName(meal.name || '');
    setDescription(meal.description || '');
    setPrice(String(meal.price || ''));
    setCuisine(meal.cuisine || '');
    setQuantityLimit(String(meal.quantity_limit || '20'));
    setPortionSize(meal.portion_size || 'Serves 1');
    setAllergens(meal.allergens || []);
    setPreparedFresh(meal.prepared_fresh ?? true);
    setPickupHubId(meal.pickup_hub_id || '');
    setMenuDate(meal.menu_date || '');
    setImagePreview(meal.image_url || null);
    if (meal.time_slots?.length > 0) {
      setTimeSlots(meal.time_slots.map((s: { slot_time: string; available_quantity: number }) => ({
        slot_time: s.slot_time,
        available_quantity: s.available_quantity,
      })));
    }
  }, [isEditing, id, cookMeals]);

  const addSlot = () =>
    setTimeSlots(prev => [...prev, { slot_time: '', available_quantity: 5 }]);

  const removeSlot = (i: number) =>
    setTimeSlots(prev => prev.filter((_, idx) => idx !== i));

  const updateSlot = (i: number, field: 'slot_time' | 'available_quantity', value: string | number) =>
    setTimeSlots(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s));

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const toggleAllergen = (a: string) => {
    setAllergens((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price || !cuisine) return;

    const input = {
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      cuisine,
      dietary_tags: [],
      allergens,
      ingredients: [],
      pickup_hub_id: pickupHubId || null,
      portion_size: portionSize,
      quantity_limit: parseInt(quantityLimit, 10) || 20,
      prepared_fresh: preparedFresh,
      time_slots: timeSlots.filter(s => s.slot_time.trim() !== ''),
      menu_date: menuDate || null,
      ...(imageFile ? { image_file: imageFile } : {}),
    };

    try {
      if (isEditing && id) {
        await updateMeal.mutateAsync({ id, ...input });
        toast.success('Meal updated!');
      } else {
        await createMeal.mutateAsync(input);
        toast.success('Meal created!');
      }
      navigate('/cook/menu');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save meal. Please try again.');
    }
  };

  const isSubmitting = createMeal.isPending || updateMeal.isPending;

  return (
    <div className="min-h-screen bg-background pb-8">
      <header className="sticky top-0 z-40 bg-gradient-hero backdrop-blur-md border-b border-border">
        <div className="px-4 py-4 flex items-center gap-3 max-w-2xl mx-auto">
          <button
            type="button"
            onClick={() => navigate('/cook/menu')}
            className="w-10 h-10 rounded-full bg-card/80 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="text-xl font-bold text-foreground">
            {isEditing ? 'Edit Meal' : 'New Meal'}
          </h1>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="px-4 mt-4 relative max-w-2xl mx-auto"
        >
          <div className="homeplate-card-elevated p-5 space-y-5">

            {/* Image upload */}
            <div>
              <Label className="text-sm font-medium text-foreground">Meal Photo</Label>
              <div className="mt-1.5 relative">
                {imagePreview ? (
                  <div className="relative w-full h-48 rounded-xl overflow-hidden">
                    <img src={imagePreview} alt="Meal preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={clearImage}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 flex items-center justify-center"
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-36 rounded-xl border-2 border-dashed border-border cursor-pointer hover:border-primary/50 transition-colors">
                    <ImagePlus className="w-8 h-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">Tap to add a photo</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                  </label>
                )}
              </div>
            </div>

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
              <Label htmlFor="portion" className="text-sm font-medium text-foreground">Portion Size</Label>
              <Input id="portion" value={portionSize} onChange={(e) => setPortionSize(e.target.value)} placeholder="Serves 1" className="mt-1.5 rounded-xl" />
            </div>

            <div>
              <Label className="text-sm font-medium text-foreground">Pickup Hub</Label>
              <Select value={pickupHubId} onValueChange={setPickupHubId}>
                <SelectTrigger className="mt-1.5 rounded-xl">
                  <SelectValue placeholder="Select pickup hub (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {pickupHubs.map((hub: any) => (
                    <SelectItem key={hub.id} value={hub.id}>{hub.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="menuDate" className="text-sm font-medium text-foreground">Menu Date</Label>
              <Input id="menuDate" type="date" value={menuDate} onChange={(e) => setMenuDate(e.target.value)} className="mt-1.5 rounded-xl" />
            </div>

            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-foreground">Prepared Fresh</Label>
              <Switch checked={preparedFresh} onCheckedChange={setPreparedFresh} />
            </div>

            <div>
              <Label className="text-sm font-medium text-foreground">Allergens</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {allergenOptions.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAllergen(a)}
                    className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                      allergens.includes(a)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-foreground border-border'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            {/* Time slots */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-sm font-medium text-foreground">Pickup Time Slots</Label>
                <button
                  type="button"
                  onClick={addSlot}
                  className="flex items-center gap-1 text-xs text-primary font-medium"
                >
                  <Plus className="w-3.5 h-3.5" /> Add slot
                </button>
              </div>
              <div className="space-y-2">
                {timeSlots.map((slot, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Input
                      placeholder="e.g. 12:00 PM"
                      value={slot.slot_time}
                      onChange={e => updateSlot(i, 'slot_time', e.target.value)}
                      className="rounded-xl flex-1"
                    />
                    <Input
                      type="number"
                      min="1"
                      value={slot.available_quantity}
                      onChange={e => updateSlot(i, 'available_quantity', parseInt(e.target.value, 10) || 1)}
                      className="rounded-xl w-20"
                      title="Quantity"
                    />
                    {timeSlots.length > 1 && (
                      <button type="button" onClick={() => removeSlot(i)} className="text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <p className="text-xs text-muted-foreground">Time · Max quantity per slot</p>
              </div>
            </div>

            {(createMeal.isError || updateMeal.isError) && (
              <p className="text-sm text-destructive">
                {(createMeal.error as Error)?.message || (updateMeal.error as Error)?.message || 'Failed to save meal.'}
              </p>
            )}

            <Button type="submit" className="w-full h-14 rounded-xl text-base" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Meal'}
            </Button>
          </div>
        </motion.div>
      </form>
    </div>
  );
}