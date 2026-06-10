import { useState } from "react";
import { MessageCircle, Phone, Facebook, Plus, X, Send } from "lucide-react";
import { settings } from "@/data/rcContent";

export default function StickyContact() {
  const [open, setOpen] = useState(false);

  const actions = [
    {
      href: `https://wa.me/${settings.whatsapp}`,
      label: "WhatsApp",
      icon: MessageCircle,
      className: "bg-green-500 text-white",
      external: true,
    },
    {
      href: settings.messengerUrl,
      label: "Messenger",
      icon: Send,
      className: "bg-[#0084FF] text-white",
      external: true,
    },
    {
      href: settings.facebookUrl,
      label: "Facebook",
      icon: Facebook,
      className: "bg-[#1877F2] text-white",
      external: true,
    },
    {
      href: `tel:${settings.phone}`,
      label: "Call",
      icon: Phone,
      className: "bg-primary text-primary-foreground",
      external: false,
    },
  ];

  return (
    <div className="fixed bottom-20 md:bottom-4 right-4 z-30 flex flex-col items-end gap-2">
      {actions.map((a, i) => {
        const Icon = a.icon;
        return (
          <a
            key={a.label}
            href={a.href}
            target={a.external ? "_blank" : undefined}
            rel={a.external ? "noopener noreferrer" : undefined}
            aria-label={a.label}
            className={`flex h-11 w-11 items-center justify-center rounded-full shadow-elevated transition-all duration-300 hover:scale-105 ${a.className} ${
              open
                ? "opacity-100 translate-y-0 pointer-events-auto"
                : "opacity-0 translate-y-2 pointer-events-none"
            }`}
            style={{ transitionDelay: open ? `${i * 40}ms` : "0ms" }}
          >
            <Icon className="h-5 w-5" />
          </a>
        );
      })}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close contact options" : "Open contact options"}
        aria-expanded={open}
        className="flex h-13 w-13 h-13 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-elevated hover:scale-105 transition-transform"
        style={{ height: 52, width: 52 }}
      >
        {open ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
      </button>
    </div>
  );
}
