import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RoleNav } from '@/components/RoleNav';
import { cn } from '@/lib/utils';

type TabType = 'active' | 'past';

export default function CookOrders() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('active');

  return (
    <div className="page-container bg-background">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => navigate('/cook')} className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <h1 className="text-xl font-bold text-foreground">Orders</h1>
          </div>

          <div className="flex bg-muted rounded-xl p-1">
            <button
              onClick={() => setActiveTab('active')}
              className={cn(
                'flex-1 py-2.5 text-sm font-medium rounded-lg transition-all relative',
                activeTab === 'active' ? 'bg-card text-foreground shadow-soft' : 'text-muted-foreground'
              )}
            >
              Active
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={cn(
                'flex-1 py-2.5 text-sm font-medium rounded-lg transition-all',
                activeTab === 'past' ? 'bg-card text-foreground shadow-soft' : 'text-muted-foreground'
              )}
            >
              Past
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 space-y-3" />

      <RoleNav role="cook" />
    </div>
  );
}