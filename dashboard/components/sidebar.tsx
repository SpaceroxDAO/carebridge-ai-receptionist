"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Phone,
  MessageSquare,
  CalendarDays,
  Users,
  FileText,
  Pill,
  FlaskConical,
  CreditCard,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";

const sections = [
  {
    label: "AI Receptionist",
    items: [
      { href: "/overview", label: "Dashboard", icon: LayoutDashboard },
      { href: "/calls", label: "Call Log", icon: Phone },
      { href: "/messages", label: "Messages", icon: MessageSquare },
      { href: "/appointments", label: "Appointments", icon: CalendarDays },
    ],
  },
  {
    label: "Clinical",
    items: [
      { href: "/patients", label: "Patients", icon: Users },
      { href: "/encounters", label: "Encounters", icon: FileText },
      { href: "/medications", label: "Medications", icon: Pill },
      { href: "/labs", label: "Lab Results", icon: FlaskConical },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/billing", label: "Billing", icon: CreditCard },
      { href: "/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-60 flex-col bg-[var(--sidebar)] text-[var(--sidebar-foreground)]">
      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-[var(--sidebar-border)] px-5 py-5">
        <Image
          src="https://cdn.prod.website-files.com/65f40c621ca16e97618d8174/65f44aa6ae88ff895d9954f7_CAREBRIDGE.png"
          alt="Carebridge"
          width={140}
          height={48}
          className="brightness-0 invert"
          priority
        />
      </div>

      {/* Emma badge */}
      <div className="mx-5 mt-4 mb-1 flex items-center gap-2 rounded-md bg-[var(--sidebar-accent)] px-3 py-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--cb-sky)]">
          <span className="text-[10px] font-bold text-white">AI</span>
        </div>
        <div>
          <p className="text-xs font-medium text-white">Emma</p>
          <p className="text-[10px] text-[var(--sidebar-foreground)] opacity-60">
            AI Receptionist
          </p>
        </div>
        <span className="ml-auto h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.5)]" />
      </div>

      {/* Navigation sections */}
      <nav className="mt-3 flex-1 space-y-4 overflow-y-auto px-3 pb-4">
        {sections.map((section) => (
          <div key={section.label}>
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-[var(--sidebar-foreground)] opacity-40">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map(({ href, label, icon: Icon }) => {
                const active =
                  pathname === href || (href !== "/overview" && pathname.startsWith(href));
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all duration-150",
                      active
                        ? "bg-[var(--cb-blue)] text-white shadow-md shadow-[var(--cb-blue)]/20"
                        : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-[var(--sidebar-border)] px-5 py-3">
        <p className="text-[10px] text-[var(--sidebar-foreground)] opacity-40">
          Carebridge Health Systems
        </p>
        <p className="text-[10px] text-[var(--sidebar-foreground)] opacity-30">
          150+ Hospitals &middot; 22 States
        </p>
      </div>
    </aside>
  );
}
