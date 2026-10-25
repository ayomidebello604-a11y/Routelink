import { useMemo, useState, type FormEvent } from "react";
import { BusFront, CalendarDays, CircleDollarSign, Eye, LayoutDashboard, Ticket, Trash2, Users } from "lucide-react";
import { DashboardLayout, EmptyState, SectionCard, StatCard } from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { useStoredData } from "../hooks/useStoredData";
import { formatNaira, storage } from "../lib/storage";
import type { Booking, Trip } from "../types";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "trips", label: "My trips", icon: BusFront },
  { id: "bookings", label: "Bookings", icon: Ticket },
  { id: "earnings", label: "Earnings", icon: CircleDollarSign },
];

export function OrganizerPage() {
  const { user } = useAuth();
  const { trips: allTrips, bookings, refresh } = useStoredData();
  const [active, setActive] = useState("overview");
  const [selectedTrip, setSelectedTrip] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const ownTrips = allTrips.filter((trip) => !user || trip.organizerId === user.email);
  const ownBookings = bookings.filter((booking) => ownTrips.some((trip) => trip.id === booking.tripId || (trip.route === booking.route && trip.time === booking.time)));
  const revenue = ownBookings.filter((booking) => booking.bookingStatus === "Confirmed").reduce((sum, booking) => sum + Number(booking.totalAmount || 0), 0);
  const titles: Record<string, string> = { overview: "Dashboard overview", trips: "Manage trips", bookings: "Passenger bookings", earnings: "Earnings" };

  function addTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const from = String(form.get("from") ?? "");
    const to = String(form.get("to") ?? "");
    const trip: Trip = {
      id: String(Date.now()),
      organizerId: user?.email ?? "organizer@local",
      organizer: user?.email ?? "organizer@local",
      route: `${from} to ${to}`,
      from,
      to,
      date: String(form.get("date") ?? ""),
      time: String(form.get("time") ?? ""),
      busType: String(form.get("busType") ?? ""),
      seats: String(form.get("seats") ?? ""),
      price: String(form.get("price") ?? ""),
      status: "Active",
    };
    storage.setTrips([...storage.trips(), trip]);
    refresh();
    setNotice("Trip published successfully.");
    event.currentTarget.reset();
  }

  function deleteTrip(id: string) {
    if (!window.confirm("Remove this trip from the available trips?")) return;
    storage.setTrips(storage.trips().filter((trip) => trip.id !== id));
    refresh();
  }

  const monthRevenue = useMemo(() => {
    const now = new Date();
    return ownBookings.filter((booking) => {
      const date = new Date(booking.timestamp);
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear() && booking.bookingStatus === "Confirmed";
    }).reduce((sum, booking) => sum + Number(booking.totalAmount || 0), 0);
  }, [ownBookings]);

  return <DashboardLayout title={titles[active]} navigation={navigation} active={active} onNavigate={setActive}>
    {active === "overview" && <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><StatCard label="Active trips" value={String(ownTrips.length)} icon={BusFront} /><StatCard label="Bookings" value={String(ownBookings.length)} icon={Users} /><StatCard label="Confirmed revenue" value={formatNaira(revenue)} icon={CircleDollarSign} accent /></div>
      <TripForm onSubmit={addTrip} notice={notice} />
      <SectionCard title="Recent bookings" description="A quick look at reservations for your trips."><BookingTable bookings={ownBookings.slice(-5).reverse()} /></SectionCard>
    </div>}
    {active === "trips" && <SectionCard title="Your published trips" description={`${ownTrips.length} trip${ownTrips.length === 1 ? "" : "s"} currently listed.`}>
      {ownTrips.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Route</th><th>Date</th><th>Time</th><th>Price</th><th>Seats</th><th>Status</th><th>Actions</th></tr></thead><tbody>{ownTrips.map((trip) => <tr key={trip.id}><td className="font-medium">{trip.route}</td><td>{trip.date}</td><td>{trip.time}</td><td>{formatNaira(trip.price)}</td><td>{trip.seats}</td><td><span className="status-pill">{trip.status}</span></td><td><div className="flex gap-2"><button type="button" className="icon-button size-8" aria-label={`View bookings for ${trip.route}`} onClick={() => setSelectedTrip(trip.id)}><Eye size={15} /></button><button type="button" className="icon-button size-8 text-red-300" aria-label={`Delete ${trip.route}`} onClick={() => deleteTrip(trip.id)}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div> : <EmptyState title="No trips published yet" message="Add a route and publish it to make it available to travellers." action={<button className="button-primary" onClick={() => setActive("overview")}>Add a trip</button>} />}
    </SectionCard>}
    {active === "bookings" && <SectionCard title="All bookings" description="Passenger reservations across your trips."><BookingTable bookings={[...ownBookings].reverse()} /></SectionCard>}
    {active === "earnings" && <div className="space-y-5"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><StatCard label="Total confirmed revenue" value={formatNaira(revenue)} icon={CircleDollarSign} accent /><StatCard label="Confirmed bookings" value={String(ownBookings.filter((booking) => booking.bookingStatus === "Confirmed").length)} icon={Ticket} /><StatCard label="This month" value={formatNaira(monthRevenue)} icon={CalendarDays} /></div><SectionCard title="Earnings statement"><BookingTable bookings={[...ownBookings].reverse()} showAmount /></SectionCard></div>}
    {selectedTrip && <div className="fixed inset-0 z-40 grid place-items-center bg-black/70 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedTrip(null); }}><div className="surface-card w-full max-w-2xl"><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-xl font-bold">Trip bookings</h2><button type="button" className="button-secondary" onClick={() => setSelectedTrip(null)}>Close</button></div><BookingTable bookings={ownBookings.filter((booking) => booking.tripId === selectedTrip)} /></div></div>}
  </DashboardLayout>;
}

function TripForm({ onSubmit, notice }: { onSubmit: (event: FormEvent<HTMLFormElement>) => void; notice: string }) {
  return <SectionCard title="Add a new trip" description="Publish your next departure for travellers to discover.">
    {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">{notice}</p>}
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Field label="From" name="from" required placeholder="Departure city" />
      <Field label="To" name="to" required placeholder="Destination city" />
      <Field label="Date" name="date" required type="date" min={new Date().toISOString().slice(0, 10)} />
      <Field label="Departure time" name="time" required type="time" />
      <label className="block space-y-2 text-sm font-medium">Bus type<select name="busType" defaultValue="" required className="field"><option value="" disabled>Choose a type</option><option>Standard</option><option>Luxury</option><option>Executive</option></select></label>
      <Field label="Available seats" name="seats" required type="number" min="1" placeholder="e.g. 14" />
      <Field label="Price per seat (₦)" name="price" required type="number" min="1" placeholder="e.g. 15000" />
      <div className="flex items-end"><button type="submit" className="button-primary w-full">Publish trip</button></div>
    </form>
  </SectionCard>;
}

function Field({ label, name, type = "text", ...props }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string; min?: string }) {
  return <label className="block space-y-2 text-sm font-medium">{label}<input className="field" name={name} type={type} {...props} /></label>;
}

function BookingTable({ bookings, showAmount = false }: { bookings: Booking[]; showAmount?: boolean }) {
  if (!bookings.length) return <EmptyState title="No bookings yet" message="Once passengers reserve seats, their booking details will appear here." />;
  return <div className="table-wrap"><table className="data-table"><thead><tr><th>Passenger</th><th>Route</th><th>Departure</th><th>Reference</th>{showAmount && <th>Amount</th>}<th>Status</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking.id}><td><p className="font-medium">{booking.passengerName}</p><p className="mt-1 text-xs text-muted">{booking.passengerEmail}</p></td><td>{booking.route}</td><td>{booking.time}</td><td className="font-mono text-xs">{booking.bookingRef}</td>{showAmount && <td>{formatNaira(booking.totalAmount)}</td>}<td><span className="status-pill">{booking.bookingStatus}</span></td></tr>)}</tbody></table></div>;
}
