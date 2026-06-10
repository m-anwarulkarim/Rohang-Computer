import { ShieldCheck, Truck, Wallet, BadgeCheck } from "lucide-react";

const partners = [
  { name: "bKash", color: "#E2136E", letter: "b" },
  { name: "Nagad", color: "#F37021", letter: "N" },
  { name: "Rocket", color: "#8C3494", letter: "R" },
  { name: "Steadfast", color: "#1F2A44", letter: "S" },
  { name: "Pathao", color: "#E53935", letter: "P" },
  { name: "RedX", color: "#D71920", letter: "X" },
];

const promises = [
  { icon: Truck, label: "Fast Delivery" },
  { icon: Wallet, label: "Money Back" },
  { icon: ShieldCheck, label: "Secure Payment" },
  { icon: BadgeCheck, label: "Verified Quality" },
];

export default function PaymentBadges() {
  return (
    <section className="bg-card border-y border-border py-5">
      <div className="container-page">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4 md:gap-x-10">
          {/* Payment / Courier "logos" (text fallback styled like chips) */}
          {partners.map((p) => (
            <div
              key={p.name}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-background border border-border shadow-soft hover:shadow-card transition-shadow"
              title={p.name}
            >
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-white text-[11px] font-extrabold"
                style={{ background: p.color }}
              >
                {p.letter}
              </span>
              <span className="text-xs font-bold text-foreground/80">{p.name}</span>
            </div>
          ))}

          {/* Divider */}
          <span className="hidden md:inline-block h-6 w-px bg-border" />

          {/* Promises */}
          {promises.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.label} className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/75">
                <Icon className="h-4 w-4 text-primary" />
                {p.label}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
