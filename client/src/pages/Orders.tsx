import { RoleNav } from '@/components/RoleNav';
import { NotificationBell } from '@/components/NotificationBell';

export default function Orders() {
  return (
    <div className="page-container bg-background">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-foreground">My Orders</h1>
            <NotificationBell />
          </div>
        </div>
      </header>

      <main className="px-4 py-4">
        {/* Orders will go here */}
      </main>

      <RoleNav role="student" />
    </div>
  );
}