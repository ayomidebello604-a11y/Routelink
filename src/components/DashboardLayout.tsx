import { LogOut, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Brand } from "./Brand";
import { PageHeader } from "./PageHeader";

export interface NavigationItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

export function DashboardLayout({ title, navigation, active, onNavigate, children }: { title: string; navigation: NavigationItem[]; active: string; onNavigate: (id: string) => void; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-app">
      <PageHeader />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:px-6">
        <aside className="dashboard-sidebar">
          <div className="hidden border-b border-white/10 p-5 lg:block"><Brand /></div>
          <nav className="flex gap-2 overflow-x-auto p-3 lg:block lg:space-y-1 lg:p-4">
            {navigation.map(({ id, label, icon: Icon }) => (
              <button type="button" key={id} onClick={() => onNavigate(id)} className={`nav-button ${active === id ? "nav-button-active" : ""}`}><Icon size={18} /><span>{label}</span></button>
            ))}
          </nav>
          <div className="hidden border-t border-white/10 p-4 text-xs text-muted lg:block">A smarter way to get there.</div>
        </aside>
        <main className="min-w-0">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="eyebrow">ROUTELINK WORKSPACE</p><h1 className="mt-1 font-display text-3xl font-bold">{title}</h1></div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export function SectionCard({ title, description, children, action }: { title: string; description?: string; children: ReactNode; action?: ReactNode }) {
  return <section className="surface-card">
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="font-display text-lg font-bold">{title}</h2>{description && <p className="mt-1 text-sm text-muted">{description}</p>}</div>
      {action}
    </div>
    {children}
  </section>;
}

export function StatCard({ label, value, icon: Icon, accent = false }: { label: string; value: string; icon: LucideIcon; accent?: boolean }) {
  return <div className={`surface-card ${accent ? "border-orange/30 bg-gradient-to-br from-orange/10 to-panel" : ""}`}>
    <div className="flex items-start justify-between"><span className="text-sm text-muted">{label}</span><span className={`grid size-10 place-items-center rounded-xl ${accent ? "bg-orange text-ink" : "bg-white/5 text-orange"}`}><Icon size={19} /></span></div>
    <p className="mt-5 font-display text-3xl font-bold">{value}</p>
  </div>;
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-white/15 px-6 py-12 text-center"><p className="font-semibold">{title}</p><p className="mx-auto mt-2 max-w-sm text-sm text-muted">{message}</p>{action && <div className="mt-5">{action}</div>}</div>;
}

export function SignOutButton({ onClick }: { onClick: () => void }) {
  return <button type="button" className="button-secondary w-full justify-center text-sm" onClick={onClick}><LogOut size={16} /> Sign out</button>;
}
