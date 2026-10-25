import { useMemo, useState, type FormEvent } from "react";
import { Activity, BarChart3, Bell, Building2, BusFront, CircleDollarSign, LayoutDashboard, LogOut, Settings, ShieldCheck, Users } from "lucide-react";
import { Brand } from "../components/Brand";
import { ThemeToggle } from "../components/ThemeToggle";
import { EmptyState, SectionCard, StatCard } from "../components/DashboardLayout";
import { useStoredData } from "../hooks/useStoredData";
import { formatNaira, storage } from "../lib/storage";

const adminNav = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Travellers", icon: Users },
  { id: "organizers", label: "Organizers", icon: Building2 },
  { id: "trips", label: "All trips", icon: BusFront },
  { id: "earnings", label: "Earnings", icon: CircleDollarSign },
  { id: "settings", label: "Settings", icon: Settings },
];

export function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(() => sessionStorage.getItem(storage.keys.adminLoggedIn) === "true");
  const [active, setActive] = useState("dashboard");
  const [error, setError] = useState("");
  const [lastChecked, setLastChecked] = useState(() =>
    Number(localStorage.getItem("adminLastChecked")) || Date.now() - 24 * 60 * 60 * 1000,
  );
  const [notificationSnapshot, setNotificationSnapshot] = useState<{ time: number; description: string }[] | null>(null);
  const { users, trips, bookings } = useStoredData();

  const notifications = useMemo(() => {
    const items = [
      ...users.map((user) => ({ time: user.timestamp, description: `${user.role === "organizer" ? "Organizer" : "Traveller"} ${user.fullname} joined RouteLink.` })),
      ...trips.map((trip) => ({ time: Number(trip.id), description: `New trip published: ${trip.route}.` })),
      ...bookings.map((booking) => ({ time: booking.timestamp, description: `${booking.passengerName} booked ${booking.route}.` })),
    ];
    return items.filter((item) => item.time > lastChecked).sort((a, b) => b.time - a.time);
  }, [users, trips, bookings, lastChecked]);
  const revenue = bookings.reduce((sum, booking) => sum + Number(booking.totalAmount || 0), 0);

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    if (String(values.get("email")).trim().toLowerCase() !== "admin@routelink.com" || values.get("password") !== "1234") {
      setError("The email or password is incorrect.");
      return;
    }
    sessionStorage.setItem(storage.keys.adminLoggedIn, "true");
    if (values.get("remember")) localStorage.setItem("adminEmail", "admin@routelink.com");
    setError("");
    setLoggedIn(true);
  }

  function logout() {
    sessionStorage.removeItem(storage.keys.adminLoggedIn);
    setLoggedIn(false);
  }

  function openNotifications() {
    setNotificationSnapshot(notifications);
    setActive("notifications");
    const now = Date.now();
    localStorage.setItem("adminLastChecked", String(now));
    setLastChecked(now);
  }

  if (!loggedIn) return <div className="grid min-h-screen place-items-center bg-app px-4 py-10"><div className="surface-card relative w-full max-w-md p-7 sm:p-9"><div className="absolute right-6 top-6"><ThemeToggle /></div><Brand /><p className="eyebrow mt-9">ADMINISTRATOR ACCESS</p><h1 className="mt-2 font-display text-3xl font-bold">Welcome back.</h1><p className="mt-2 text-sm text-muted">Sign in to manage RouteLink.</p><form className="mt-7 space-y-4" onSubmit={login}><Field label="Email address" name="email" type="email" defaultValue={localStorage.getItem("adminEmail") ?? ""} required /><Field label="Password" name="password" type="password" required /><label className="flex items-center gap-2 text-sm text-muted"><input name="remember" type="checkbox" className="accent-orange" />Remember me</label>{error && <p role="alert" className="text-sm text-red-300">{error}</p>}<button className="button-primary w-full">Sign in to dashboard</button></form><p className="mt-5 rounded-xl bg-ink p-3 text-xs leading-5 text-muted">Demo access: <strong className="text-white">admin@routelink.com</strong> / <strong className="text-white">1234</strong></p><a className="mt-5 block text-center text-sm text-muted hover:text-orange" href="/">← Back to RouteLink</a></div></div>;

  return <div className="min-h-screen bg-app"><header className="sticky top-0 z-30 border-b border-white/10 bg-ink/90 backdrop-blur-xl"><div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-4"><Brand /><div className="flex items-center gap-2"><button type="button" className="relative icon-button" aria-label={`${notifications.length} new notifications`} onClick={openNotifications}><Bell size={18} />{notifications.length > 0 && <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-orange text-[9px] font-bold text-ink">{notifications.length}</span>}</button><ThemeToggle /><button type="button" className="button-secondary py-2.5 text-sm" onClick={logout}><LogOut size={15} />Sign out</button></div></div></header>
    <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-6"><aside className="dashboard-sidebar"><div className="hidden border-b border-white/10 p-5 lg:block"><p className="eyebrow">ADMIN CONSOLE</p><p className="mt-1 font-display text-xl font-bold">Management</p></div><nav className="flex gap-2 overflow-x-auto p-3 lg:block lg:space-y-1">{[...adminNav, { id: "notifications", label: "Activity", icon: Activity }].map(({ id, label, icon: Icon }) => <button type="button" key={id} className={`nav-button ${active === id ? "nav-button-active" : ""}`} onClick={() => setActive(id)}><Icon size={18} /><span>{label}</span></button>)}</nav></aside>
      <main className="min-w-0"><div className="mb-6"><p className="eyebrow">ROUTELINK ADMINISTRATION</p><h1 className="mt-1 font-display text-3xl font-bold">{active === "dashboard" ? "Platform overview" : adminNav.find((item) => item.id === active)?.label ?? "Activity notifications"}</h1></div>
        {active === "dashboard" && <div className="space-y-5"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Registered users" value={String(users.filter((user) => user.role === "traveller").length)} icon={Users} /><StatCard label="Organizers" value={String(users.filter((user) => user.role === "organizer").length)} icon={Building2} /><StatCard label="Active trips" value={String(trips.length)} icon={BusFront} /><StatCard label="Total revenue" value={formatNaira(revenue)} icon={CircleDollarSign} accent /></div><div className="grid gap-5 xl:grid-cols-2"><SectionCard title="Revenue by month" description="Confirmed booking totals for the last six months."><RevenueChart bookings={bookings} /></SectionCard><SectionCard title="Booking status" description="Current distribution of all bookings."><StatusChart confirmed={bookings.filter((booking) => booking.bookingStatus === "Confirmed").length} pending={bookings.filter((booking) => booking.bookingStatus !== "Confirmed").length} /></SectionCard></div><SectionCard title="Latest activity" action={<button type="button" onClick={openNotifications} className="text-sm font-semibold text-orange">View activity</button>}>{notifications.length ? <ul className="space-y-3">{notifications.slice(0, 4).map((item, index) => <li key={`${item.time}-${index}`} className="flex gap-3 text-sm"><span className="mt-1 size-2 shrink-0 rounded-full bg-orange" />{item.description}</li>)}</ul> : <p className="text-sm text-muted">You’re all caught up.</p>}</SectionCard></div>}
        {active === "users" && <UserTable users={users.filter((user) => user.role === "traveller")} />}
        {active === "organizers" && <OrganizerTable users={users.filter((user) => user.role === "organizer")} />}
        {active === "trips" && <TripsTable trips={trips} />}
        {active === "earnings" && <EarningsTable bookings={bookings} />}
        {active === "settings" && <SectionCard title="Platform settings" description="Local demonstration environment."><div className="flex gap-3 rounded-xl border border-white/10 bg-ink p-4"><ShieldCheck className="shrink-0 text-orange" /><div><p className="font-semibold">Local data storage</p><p className="mt-1 text-sm text-muted">Users, trips and bookings are stored in this browser. Connect a secure backend before using this app with real customer data.</p></div></div></SectionCard>}
        {active === "notifications" && <SectionCard title="Activity notifications" action={<button className="button-secondary text-sm" onClick={() => { const now = Date.now(); localStorage.setItem("adminLastChecked", String(now)); setNotificationSnapshot([]); setLastChecked(now); }}>Clear all</button>}>{(notificationSnapshot ?? notifications).length ? <ul className="space-y-4">{(notificationSnapshot ?? notifications).map((item, index) => <li className="flex gap-3 border-b border-white/10 pb-4 last:border-0" key={`${item.time}-${index}`}><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-orange/10 text-orange"><Bell size={16} /></span><div><p className="text-sm">{item.description}</p><p className="mt-1 text-xs text-muted">{new Date(item.time).toLocaleString()}</p></div></li>)}</ul> : <EmptyState title="No new notifications" message="New users, trips and bookings will show up here." />}</SectionCard>}
      </main>
    </div>
  </div>;
}

function Field({ label, name, type = "text", ...props }: { label: string; name: string; type?: string; required?: boolean; defaultValue?: string }) {
  return <label className="block space-y-2 text-sm font-medium">{label}<input className="field" name={name} type={type} {...props} /></label>;
}

function UserTable({ users }: { users: ReturnType<typeof storage.users> }) {
  return <SectionCard title="Traveller accounts">{users.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>#</th><th>Name</th><th>Email</th><th>Registered</th></tr></thead><tbody>{users.map((user, index) => <tr key={user.email}><td>{index + 1}</td><td>{user.fullname}</td><td>{user.email}</td><td>{user.registeredDate}</td></tr>)}</tbody></table></div> : <EmptyState title="No travellers yet" message="New traveller registrations will appear here." />}</SectionCard>;
}

function OrganizerTable({ users }: { users: ReturnType<typeof storage.users> }) {
  return <SectionCard title="Transport operators">{users.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Company</th><th>Email</th><th>Phone</th><th>License</th><th>Registered</th></tr></thead><tbody>{users.map((user) => <tr key={user.email}><td className="font-medium">{user.companyName ?? user.fullname}</td><td>{user.email}</td><td>{user.phone ?? "—"}</td><td>{user.license ?? "—"}</td><td>{user.registeredDate}</td></tr>)}</tbody></table></div> : <EmptyState title="No operators yet" message="New organizer accounts will appear here." />}</SectionCard>;
}

function TripsTable({ trips }: { trips: ReturnType<typeof storage.trips> }) {
  return <SectionCard title="Available trips">{trips.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Route</th><th>Date</th><th>Time</th><th>Operator</th><th>Price</th><th>Status</th></tr></thead><tbody>{trips.map((trip) => <tr key={trip.id}><td>{trip.route}</td><td>{trip.date}</td><td>{trip.time}</td><td>{trip.organizerId}</td><td>{formatNaira(trip.price)}</td><td><span className="status-pill">{trip.status}</span></td></tr>)}</tbody></table></div> : <EmptyState title="No trips listed" message="Published trips will appear here for platform oversight." />}</SectionCard>;
}

function EarningsTable({ bookings }: { bookings: ReturnType<typeof storage.bookings> }) {
  return <SectionCard title="Platform transactions" description={`Total gross booking value: ${formatNaira(bookings.reduce((sum, booking) => sum + Number(booking.totalAmount || 0), 0))}`}>{bookings.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Date</th><th>Passenger</th><th>Route</th><th>Reference</th><th>Amount</th><th>Status</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking.id}><td>{booking.bookingDate}</td><td>{booking.passengerName}</td><td>{booking.route}</td><td className="font-mono text-xs">{booking.bookingRef}</td><td>{formatNaira(booking.totalAmount)}</td><td><span className="status-pill">{booking.bookingStatus}</span></td></tr>)}</tbody></table></div> : <EmptyState title="No transactions yet" message="Confirmed passenger bookings will show here." />}</SectionCard>;
}

function RevenueChart({ bookings }: { bookings: ReturnType<typeof storage.bookings> }) {
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));
    const total = bookings.filter((booking) => {
      const timestamp = Number(booking.timestamp) || new Date(booking.bookingDate).getTime();
      const bookingDate = new Date(timestamp);
      return bookingDate.getMonth() === date.getMonth() && bookingDate.getFullYear() === date.getFullYear();
    }).reduce((sum, booking) => sum + Number(booking.totalAmount || 0), 0);
    return { label: date.toLocaleString("en-US", { month: "short" }), total };
  });
  const maximum = Math.max(1, ...months.map((item) => item.total));
  return <div className="flex h-52 items-end justify-around gap-3 pt-5">{months.map(({ label, total }) => <div key={label} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div className="w-full max-w-10 rounded-t-lg bg-gradient-to-t from-orange/50 to-orange" style={{ height: `${Math.max(5, total / maximum * 100)}%` }} title={formatNaira(total)} /><span className="text-xs text-muted">{label}</span></div>)}</div>;
}

function StatusChart({ confirmed, pending }: { confirmed: number; pending: number }) {
  const total = confirmed + pending;
  const ratio = total === 0 ? 0 : confirmed / total * 100;
  return <div className="flex min-h-52 flex-col justify-center"><div className="h-4 overflow-hidden rounded-full bg-amber-300/20"><div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${ratio}%` }} /></div><div className="mt-6 grid grid-cols-2 gap-3"><div className="rounded-xl bg-ink p-4"><p className="text-xs text-muted">Confirmed</p><p className="mt-1 font-display text-2xl font-bold text-emerald-300">{confirmed}</p></div><div className="rounded-xl bg-ink p-4"><p className="text-xs text-muted">Pending / other</p><p className="mt-1 font-display text-2xl font-bold text-amber-200">{pending}</p></div></div><p className="mt-4 flex items-center gap-2 text-xs text-muted"><BarChart3 size={14} />{total} booking{total === 1 ? "" : "s"} recorded</p></div>;
}
