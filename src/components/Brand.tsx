import { BusFront } from "lucide-react";
import { Link } from "react-router-dom";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 text-orange" aria-label="RouteLink home">
      <span className="grid size-10 place-items-center rounded-xl bg-orange text-ink">
        <BusFront size={22} strokeWidth={2.4} />
      </span>
      {!compact && <span className="font-display text-xl font-extrabold tracking-tight">Route<span className="text-white">Link</span></span>}
    </Link>
  );
}
