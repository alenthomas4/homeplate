import { ArrowLeft, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { RoleNav } from '@/components/RoleNav';

export default function CookMenu() {
  const navigate = useNavigate();

  return (
    <div className="page-container bg-background">
      <header className="sticky top-0 z-40 bg-gradient-hero backdrop-blur-md border-b border-border">
        <div className="px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/cook')} className="w-10 h-10 rounded-full bg-card/80 flex items-center justify-center">
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-foreground">My Menu</h1>
              <p className="text-sm text-muted-foreground">0 items</p>
            </div>
          </div>
          <Button size="sm" className="rounded-xl gap-1.5">
            <Plus className="w-4 h-4" />
            Add Meal
          </Button>
        </div>
      </header>

      <main className="px-4 py-4 space-y-3" />

      <RoleNav role="cook" />
    </div>
  );
}