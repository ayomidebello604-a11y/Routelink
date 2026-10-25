import { motion } from "motion/react";
import { ArrowDown, ArrowRight, BusFront, CalendarDays, Check, CreditCard, MapPin, Menu, ShieldCheck, TicketCheck, X } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthModal } from "../components/AuthModal";
import { Brand } from "../components/Brand";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../context/AuthContext";

const cities = ["IBADAN", "MINNA", "ILORIN", "LAGOS", "ABUJA", "PORT HARCOURT"];

export function HomePage() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [mobileMenu, setMobileMenu] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  function openAuth(mode: "login" | "register") {
    setAuthMode(mode);
    setAuthOpen(true);
  }

  function searchTrips(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    sessionStorage.setItem("routelinkSearch", JSON.stringify({
      from: String(form.get("from") ?? ""),
      to: String(form.get("to") ?? ""),
      date: String(form.get("date") ?? ""),
    }));
    navigate("/traveller");
  }

  return (
    <div className="min-h-screen overflow-hidden bg-ink text-white">
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
        <Brand />
        <nav className={`absolute left-4 right-4 top-[76px] flex-col gap-1 rounded-2xl border border-white/10 bg-panel p-3 shadow-2xl md:static md:flex md:flex-row md:items-center md:gap-7 md:border-0 md:bg-transparent md:p-0 md:shadow-none ${mobileMenu ? "flex" : "hidden"}`}>
          <a className="rounded-lg px-3 py-2 text-sm text-muted hover:text-white" href="#">Home</a>
          <a className="rounded-lg px-3 py-2 text-sm text-muted hover:text-white" href="#how-it-works">How it works</a>
          <a className="rounded-lg px-3 py-2 text-sm text-muted hover:text-white" href="#about">About us</a>
          <Link className="rounded-lg px-3 py-2 text-sm text-muted hover:text-white" to="/admin">Admin</Link>
          {user
            ? <Link className="button-primary py-2.5 text-sm" to={user.role === "organizer" ? "/organizer" : "/traveller"}>Open dashboard</Link>
            : <div className="flex items-center gap-2 px-2 py-2 md:px-0 md:py-0">
              <button type="button" className="button-secondary py-2.5 text-sm" onClick={() => openAuth("login")}>Sign in</button>
              <button type="button" className="button-primary py-2.5 text-sm" onClick={() => openAuth("register")}>Get started</button>
            </div>}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button type="button" className="icon-button md:hidden" aria-label={mobileMenu ? "Close menu" : "Open menu"} onClick={() => setMobileMenu((open) => !open)}>{mobileMenu ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
      </header>

      <main>
        <section className="relative mx-auto max-w-7xl px-5 pb-20 pt-16 lg:px-8 lg:pb-32 lg:pt-24">
          <div className="pointer-events-none absolute -right-24 top-0 size-[500px] rounded-full bg-orange/10 blur-[120px]" />
          <div className="relative grid items-center gap-14 lg:grid-cols-[1.02fr_.98fr]">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange/20 bg-orange/10 px-3 py-1.5 text-xs font-semibold text-orange"><span className="size-1.5 rounded-full bg-orange" /> YOUR NEXT JOURNEY STARTS HERE</div>
              <h1 className="max-w-2xl font-display text-5xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">Travel smart.<br /><span className="text-orange">Travel easy.</span></h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg">Book verified buses across Nigeria. Find your route, reserve your seat, and get moving — without the guesswork.</p>
              <form onSubmit={searchTrips} className="mt-9 grid gap-3 rounded-3xl border border-white/10 bg-panel p-4 shadow-2xl shadow-black/20 sm:grid-cols-2 sm:p-5 xl:grid-cols-[1fr_1fr_.9fr_auto]">
                <SelectField icon={<MapPin size={16} />} label="Leaving from" name="from" options={cities} />
                <SelectField icon={<MapPin size={16} />} label="Going to" name="to" options={cities} />
                <label className="block min-w-0 rounded-xl bg-ink px-4 py-3">
                  <span className="mb-1 flex items-center gap-2 text-xs text-muted"><CalendarDays size={15} /> Travel date</span>
                  <input name="date" type="date" min={new Date().toISOString().slice(0, 10)} className="w-full bg-transparent text-sm text-white outline-none" />
                </label>
                <button type="submit" className="button-primary min-h-14 sm:col-span-2 xl:col-span-1"><span className="xl:hidden">Find a trip</span><span className="hidden xl:block">Search trips</span><ArrowRight size={18} /></button>
              </form>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted"><span className="flex items-center gap-2"><Check size={14} className="text-orange" /> Verified operators</span><span className="flex items-center gap-2"><Check size={14} className="text-orange" /> Secure checkout</span><span className="flex items-center gap-2"><Check size={14} className="text-orange" /> Instant confirmation</span></div>
            </motion.div>
            <motion.div className="relative mx-auto w-full max-w-xl lg:max-w-none" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .6, delay: .12 }}>
              <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-orange/20 via-transparent to-indigo-500/10 blur-2xl" />
              <div className="relative aspect-[1.18] overflow-hidden rounded-[2rem] border border-white/10 bg-panel">
                <img src="/images/hero.img.jpg" alt="A RouteLink passenger bus ready for a journey" className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-black/5" />
                <div className="absolute left-5 top-5 rounded-2xl border border-white/15 bg-ink/60 px-4 py-3 backdrop-blur-md sm:left-7 sm:top-7">
                  <p className="text-xs text-white/60">Trusted travel, made simple</p>
                  <p className="mt-1 font-display text-lg font-bold">Go further together.</p>
                </div>
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 sm:bottom-7 sm:left-7 sm:right-7">
                  <div><p className="text-xs uppercase tracking-[.2em] text-orange">A better way to go</p><p className="mt-2 font-display text-2xl font-bold sm:text-3xl">Nigeria is yours.</p></div>
                  <div className="grid size-12 shrink-0 place-items-center rounded-full bg-orange text-ink"><ArrowDown size={20} /></div>
                </div>
              </div>
              <div className="absolute -bottom-5 -left-2 hidden rounded-2xl border border-white/10 bg-panel p-4 shadow-xl sm:block sm:-left-6"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300"><ShieldCheck size={20} /></span><div><p className="text-sm font-semibold">Ride with confidence</p><p className="mt-0.5 text-xs text-muted">Every operator verified</p></div></div></div>
            </motion.div>
          </div>
        </section>

        <section id="how-it-works" className="border-y border-white/[0.06] bg-white/[0.02] px-5 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-xl text-center"><p className="eyebrow">A FEW SIMPLE STEPS</p><h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">From here to there,<br className="sm:hidden" /> made simple.</h2><p className="mt-4 text-muted">Your entire trip, taken care of in a few taps.</p></div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              <Step number="01" icon={<MapPin size={21} />} title="Find your ride" text="Choose where you're headed and compare available trips from verified operators." />
              <Step number="02" icon={<CreditCard size={21} />} title="Reserve your seat" text="Add passenger details, pick a seat preference, and complete your booking." />
              <Step number="03" icon={<TicketCheck size={21} />} title="Travel easy" text="Your booking reference is ready. Head to the terminal and enjoy the journey." />
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
            <div><p className="eyebrow">THE ROUTELINK DIFFERENCE</p><h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Good journeys<br />start with trust.</h2><p className="mt-4 max-w-md leading-7 text-muted">We bring passengers and trusted operators together, so every trip feels a little more certain from the moment you book.</p><button type="button" onClick={() => openAuth("register")} className="button-primary mt-7">Join RouteLink <ArrowRight size={17} /></button></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Feature icon={<ShieldCheck size={21} />} title="Verified operators" text="Every bus company is screened before joining the platform." />
              <Feature icon={<CreditCard size={21} />} title="Secure payment" text="Book with confidence through a clear, secure checkout." />
              <Feature icon={<TicketCheck size={21} />} title="Instant receipt" text="Your booking reference is ready as soon as you confirm." />
              <Feature icon={<BusFront size={21} />} title="Made for Nigeria" text="Discover routes connecting cities and communities across the country." />
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-white/10 bg-panel px-5 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><Brand /><p className="text-sm text-muted">© {new Date().getFullYear()} RouteLink. Travel smart. Travel easy.</p><div className="flex gap-5 text-sm text-muted"><a href="#how-it-works" className="hover:text-orange">How it works</a><a href="#about" className="hover:text-orange">About</a><Link to="/admin" className="hover:text-orange">Admin</Link></div></div>
      </footer>
      <AuthModal key={authMode} open={authOpen} initialMode={authMode} onClose={() => setAuthOpen(false)} />
    </div>
  );
}

function SelectField({ label, name, options, icon }: { label: string; name: string; options: string[]; icon: ReactNode }) {
  return <label className="block min-w-0 rounded-xl bg-ink px-4 py-3"><span className="mb-1 flex items-center gap-2 text-xs text-muted">{icon}{label}</span><select name={name} defaultValue="" className="w-full appearance-none bg-transparent text-sm text-white outline-none"><option value="" className="bg-panel">City or terminal</option>{options.map((option) => <option value={option} key={option} className="bg-panel">{option}</option>)}</select></label>;
}

function Step({ number, icon, title, text }: { number: string; icon: ReactNode; title: string; text: string }) {
  return <motion.article className="surface-card relative overflow-hidden" whileHover={{ y: -4 }} transition={{ duration: .18 }}><span className="absolute right-5 top-4 font-display text-5xl font-bold text-white/[0.035]">{number}</span><span className="grid size-12 place-items-center rounded-2xl bg-orange/10 text-orange">{icon}</span><h3 className="mt-6 font-display text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{text}</p></motion.article>;
}

function Feature({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return <div className="rounded-2xl border border-white/[0.08] bg-panel p-5"><span className="text-orange">{icon}</span><h3 className="mt-4 font-display font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{text}</p></div>;
}
