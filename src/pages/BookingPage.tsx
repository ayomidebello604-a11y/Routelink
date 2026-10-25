import { useState, type FormEvent } from "react";
import { ArrowLeft, BusFront, CheckCircle2, CreditCard, Smartphone, University } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { formatNaira, storage } from "../lib/storage";
import type { Booking } from "../types";

type PaymentMethod = "card" | "bank" | "mobile";

export function BookingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const trip = storage.selectedTrip();
  const [seats, setSeats] = useState(1);
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  const unitPrice = Number(String(trip?.price ?? "0").replace(/,/g, "")) || 0;

  function confirmBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!trip) return;
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const id = Date.now();
    const booking: Booking = {
      id,
      tripId: trip.id ?? null,
      route: trip.route,
      time: trip.time,
      price: trip.price,
      totalAmount: String(unitPrice * seats),
      seatCount: seats,
      seatPreference: String(form.get("preference") ?? "any"),
      passengerName: String(form.get("name") ?? "").trim(),
      passengerEmail: String(form.get("email") ?? "").trim(),
      passengerPhone: String(form.get("phone") ?? "").trim(),
      paymentMethod: method,
      bookingDate: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" }),
      timestamp: id,
      bookingStatus: "Confirmed",
      bookingRef: `BK${String(id).slice(-6)}`,
    };
    try {
      storage.setBookings([...storage.bookings(), booking]);
      setCompleted(booking);
      storage.clearSelectedTrip();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't save your booking.");
    } finally {
      setBusy(false);
    }
  }

  if (completed) return <><PageHeader /><main className="mx-auto max-w-xl px-5 py-16"><div className="surface-card text-center"><CheckCircle2 className="mx-auto text-emerald-400" size={48} /><p className="eyebrow mt-5">BOOKING CONFIRMED</p><h1 className="mt-2 font-display text-3xl font-bold">You're all set.</h1><p className="mt-3 text-muted">Your journey is reserved. Keep this reference handy for your trip.</p><div className="my-7 rounded-2xl border border-white/10 bg-ink p-5"><p className="text-xs text-muted">BOOKING REFERENCE</p><p className="mt-2 font-mono text-2xl font-bold text-orange">{completed.bookingRef}</p><p className="mt-4 text-sm">{completed.route} · {completed.seatCount} seat(s)</p><p className="mt-1 text-sm text-muted">{formatNaira(completed.totalAmount)} · {completed.passengerEmail}</p></div><button className="button-primary w-full" onClick={() => navigate("/traveller")}>Go to my trips</button></div></main></>;

  if (!trip) return <><PageHeader /><main className="mx-auto max-w-2xl px-5 py-20 text-center"><div className="surface-card"><BusFront className="mx-auto text-orange" size={30} /><h1 className="mt-5 font-display text-2xl font-bold">No trip selected</h1><p className="mt-2 text-muted">Choose a trip first and we’ll bring you back here to book it.</p><Link to="/traveller" className="button-primary mt-6">Browse trips</Link></div></main></>;

  return <><PageHeader /><main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12"><Link to="/traveller" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-orange"><ArrowLeft size={16} /> Back to trips</Link><div className="mb-8"><p className="eyebrow">COMPLETE YOUR RESERVATION</p><h1 className="mt-2 font-display text-3xl font-bold">Book your trip</h1></div>
    <form onSubmit={confirmBooking} className="grid gap-5 lg:grid-cols-[.85fr_1.15fr]">
      <section className="surface-card h-fit"><h2 className="font-display text-lg font-bold">Trip details</h2><div className="my-5 rounded-2xl bg-ink p-5"><div className="flex items-center gap-2 text-sm text-muted"><BusFront size={16} className="text-orange" />{trip.busType || "RouteLink operator"}</div><h3 className="mt-4 font-display text-xl font-bold">{trip.route}</h3><p className="mt-2 text-sm text-muted">{trip.date} · {trip.time}</p></div><div className="flex items-center justify-between py-2"><span className="text-sm text-muted">Price per seat</span><strong>{formatNaira(unitPrice)}</strong></div><div className="flex items-center justify-between py-2"><label htmlFor="seat-count" className="text-sm text-muted">Number of seats</label><div className="flex items-center gap-3"><button type="button" className="icon-button size-8" onClick={() => setSeats((value) => Math.max(1, value - 1))}>−</button><span id="seat-count" className="w-5 text-center">{seats}</span><button type="button" className="icon-button size-8" onClick={() => setSeats((value) => Math.min(10, value + 1))}>+</button></div></div><div className="mt-4 flex items-center justify-between border-t border-white/10 pt-5"><span className="font-semibold">Total amount</span><span className="font-display text-2xl font-bold text-orange">{formatNaira(unitPrice * seats)}</span></div></section>
      <div className="space-y-5"><section className="surface-card"><h2 className="font-display text-lg font-bold">Passenger information</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Full name" name="name" defaultValue={user?.fullname ?? ""} required /><Field label="Email address" name="email" type="email" defaultValue={user?.email ?? ""} required /><Field label="Phone number" name="phone" type="tel" required /><label className="block space-y-2 text-sm font-medium">Seat preference<select className="field" name="preference" required defaultValue=""><option disabled value="" className="bg-panel">Select a preference</option><option value="window" className="bg-panel">Window seat</option><option value="aisle" className="bg-panel">Aisle seat</option><option value="any" className="bg-panel">Any seat</option></select></label></div></section>
        <section className="surface-card"><h2 className="font-display text-lg font-bold">Payment method</h2><div className="mt-4 grid gap-2 sm:grid-cols-3">{([["card", "Card", CreditCard], ["bank", "Bank transfer", University], ["mobile", "Mobile money", Smartphone]] as const).map(([value, label, Icon]) => <button type="button" key={value} onClick={() => setMethod(value)} className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-sm transition ${method === value ? "border-orange/60 bg-orange/10 text-orange" : "border-white/10 bg-ink text-muted hover:border-white/20"}`}><Icon size={16} />{label}</button>)}</div><div className="mt-4 rounded-xl border border-white/10 bg-ink p-4 text-sm text-muted">{method === "card" ? <div className="grid gap-3 sm:grid-cols-[1fr_100px_80px]"><input className="field" aria-label="Card number" placeholder="Card number" inputMode="numeric" maxLength={19} /><input className="field" aria-label="Expiry date" placeholder="MM/YY" maxLength={5} /><input className="field" aria-label="CVV" placeholder="CVV" maxLength={3} /></div> : method === "bank" ? <><p className="font-semibold text-white">RouteLink Bank</p><p className="mt-2">Account number: 1234567890</p><p>Account name: RouteLink Travels</p></> : <input className="field" aria-label="Mobile money number" placeholder="Mobile money number" type="tel" required />}</div></section>
        {error && <p role="alert" className="rounded-xl bg-red-400/10 p-4 text-sm text-red-200">{error}</p>}
        <button type="submit" disabled={busy} className="button-primary w-full py-4">{busy ? "Confirming booking..." : `Confirm and pay ${formatNaira(unitPrice * seats)}`}</button></div>
    </form>
  </main></>;
}

function Field({ label, name, type = "text", ...props }: { label: string; name: string; type?: string; defaultValue?: string; required?: boolean }) {
  return <label className="block space-y-2 text-sm font-medium">{label}<input className="field" name={name} type={type} {...props} /></label>;
}
