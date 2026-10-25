import { useMemo, useState } from "react";
import { CalendarDays, CreditCard, LayoutDashboard, ListChecks, Search, Ticket, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout, EmptyState, SectionCard } from "../components/DashboardLayout";
import { AuthModal } from "../components/AuthModal";
import { useAuth } from "../context/AuthContext";
import { storage, formatNaira } from "../lib/storage";
import { useStoredData } from "../hooks/useStoredData";
import type { Booking, Trip } from "../types";

const navigation = [
  { id: "available", label: "Available trips", icon: LayoutDashboard },
  { id: "my-trips", label: "My trips", icon: ListChecks },
  { id: "bookings", label: "My bookings", icon: Ticket },
  { id: "payments", label: "Payment methods", icon: CreditCard },
  { id: "profile", label: "Profile", icon: UserRound },
];
type SearchPreset = { from?: string; to?: string; date?: string };

export function TravellerPage() {
  const { user } = useAuth();
  const { trips, bookings, refresh } = useStoredData();
  const navigate = useNavigate();
  const preset = useMemo<SearchPreset>(() => {
    const stored = sessionStorage.getItem("routelinkSearch");
    if (!stored) return {};
    sessionStorage.removeItem("routelinkSearch");
    try { return JSON.parse(stored) as SearchPreset; }
    catch (error) { console.error("Unable to read saved trip search.", error); return {}; }
  }, []);
  const [active, setActive] = useState("available");
  const [showAuth, setShowAuth] = useState(false);
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState(preset.from ?? "");
  const [to, setTo] = useState(preset.to ?? "");
  const [date, setDate] = useState(preset.date ?? "");
  const mine = bookings.filter((booking) => !user || booking.passengerEmail?.toLowerCase() === user.email.toLowerCase());
  const visibleTrips = trips.filter((trip) =>
    Boolean(trip.organizerId) &&
    `${trip.route} ${trip.from} ${trip.to}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!from || trip.from?.toLowerCase() === from.toLowerCase()) &&
    (!to || trip.to?.toLowerCase() === to.toLowerCase()) &&
    (!date || trip.date === date),
  );
  const headings: Record<string, string> = { available: "Available trips", "my-trips": "My trips", bookings: "My bookings", payments: "Payment methods", profile: "Your profile" };

  function startBooking(trip: Trip) {
    if (!user) {
      setShowAuth(true);
      return;
    }
    storage.setSelectedTrip(trip);
    navigate("/booking");
  }

  function cancelBooking(id: number) {
    if (!window.confirm("Cancel this booking?")) return;
    storage.setBookings(storage.bookings().filter((booking) => booking.id !== id));
    refresh();
  }

  return (
    <DashboardLayout title={headings[active]} navigation={navigation} active={active} onNavigate={setActive}>
      {active === "available" && <section>
        <SectionCard title="Find your next ride" description="Browse trips shared by verified RouteLink operators.">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="relative"><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input className="field pl-11" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search city or route" aria-label="Search trips" /></label>
            <span className="flex items-center justify-center rounded-xl border border-white/10 px-4 text-sm text-muted">{visibleTrips.length} trips available</span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <input className="field" value={from} onChange={(event) => setFrom(event.target.value)} placeholder="From city" aria-label="Filter by departure city" />
            <input className="field" value={to} onChange={(event) => setTo(event.target.value)} placeholder="To city" aria-label="Filter by destination" />
            <input className="field" value={date} onChange={(event) => setDate(event.target.value)} type="date" aria-label="Filter by date" />
          </div>
        </SectionCard>
        {visibleTrips.length ? <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visibleTrips.map((trip) => <TripCard key={trip.id} trip={trip} onBook={() => startBooking(trip)} />)}</div> : <div className="mt-5"><EmptyState title="No trips found" message="Try adjusting your filters or check back when operators publish new journeys." /></div>}
      </section>}
      {active === "my-trips" && <BookingList bookings={mine} cancelBooking={cancelBooking} />}
      {active === "bookings" && <BookingList bookings={mine} cancelBooking={cancelBooking} />}
      {active === "payments" && <SectionCard title="Payment methods" description="Choose a payment option when you confirm a trip."><div className="grid gap-3 sm:grid-cols-3"><PaymentCard title="Debit or credit card" detail="Visa, Mastercard" /><PaymentCard title="Bank transfer" detail="Direct transfer" /><PaymentCard title="Mobile money" detail="Pay from your phone" /></div><p className="mt-5 text-xs leading-5 text-muted">Payment methods are demonstration options in this prototype. No card details are stored.</p></SectionCard>}
      {active === "profile" && <SectionCard title="Account details"><Profile label="Full name" value={user?.fullname ?? "Guest traveller"} /><Profile label="Email address" value={user?.email ?? "Not signed in"} /><Profile label="Member since" value={user?.registeredDate ?? "—"} /></SectionCard>}
      <AuthModal open={showAuth} initialMode="login" onClose={() => setShowAuth(false)} />
    </DashboardLayout>
  );
}

function TripCard({ trip, onBook }: { trip: Trip; onBook: () => void }) {
  return <article className="surface-card flex flex-col">
    <div className="flex items-center justify-between gap-3"><span className="rounded-full bg-orange/10 px-3 py-1 text-xs font-semibold text-orange">{trip.busType || "Verified operator"}</span><span className="flex items-center gap-1.5 text-xs text-muted"><CalendarDays size={14} />{trip.date || "Date to be confirmed"}</span></div>
    <div className="my-6"><h3 className="font-display text-xl font-bold">{trip.from || trip.route.split(" to ")[0]} <span className="text-orange">→</span> {trip.to || trip.route.split(" to ")[1]}</h3><p className="mt-2 text-sm text-muted">Departure {trip.time || "—"} · {trip.seats || "—"} seats listed</p></div>
    <div className="mt-auto flex items-end justify-between gap-4 border-t border-white/10 pt-4"><div><p className="text-xs text-muted">Price per seat</p><p className="mt-1 font-display text-xl font-bold">{formatNaira(trip.price)}</p></div><button type="button" className="button-primary py-2.5 text-sm" onClick={onBook}>Book now</button></div>
  </article>;
}

function BookingList({ bookings, cancelBooking }: { bookings: Booking[]; cancelBooking: (id: number) => void }) {
  if (!bookings.length) return <EmptyState title="Your trip list is waiting" message="Trips you book and their confirmation details will appear here." />;
  return <div className="grid gap-4 md:grid-cols-2">{bookings.map((booking) => <article className="surface-card" key={booking.id}><div className="flex items-start justify-between gap-3"><div><p className="font-display text-lg font-bold">{booking.route}</p><p className="mt-1 text-sm text-muted">{booking.time} · {booking.bookingDate}</p></div><span className="status-pill">{booking.bookingStatus}</span></div><div className="mt-5 grid grid-cols-2 gap-4 border-y border-white/10 py-4 text-sm"><div><p className="text-xs text-muted">Reference</p><p className="mt-1 font-mono">{booking.bookingRef}</p></div><div><p className="text-xs text-muted">Total</p><p className="mt-1 font-semibold">{formatNaira(booking.totalAmount)}</p></div></div><div className="mt-4 flex justify-between text-xs text-muted"><span>{booking.seatCount} seat{booking.seatCount === 1 ? "" : "s"} · {booking.seatPreference}</span><button type="button" className="text-red-300 hover:text-red-200" onClick={() => cancelBooking(booking.id)}>Cancel booking</button></div></article>)}</div>;
}

function PaymentCard({ title, detail }: { title: string; detail: string }) {
  return <div className="rounded-xl border border-white/10 bg-ink p-4"><CreditCard size={19} className="text-orange" /><p className="mt-4 text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-muted">{detail}</p></div>;
}

function Profile({ label, value }: { label: string; value: string }) {
  return <div className="border-b border-white/10 py-4 last:border-0"><p className="text-xs text-muted">{label}</p><p className="mt-1 font-medium">{value}</p></div>;
}
