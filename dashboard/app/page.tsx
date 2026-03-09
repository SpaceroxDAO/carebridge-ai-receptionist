"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Phone,
  Shield,
  Clock,
  Heart,
  Building2,
  Users,
  Stethoscope,
  Calendar,
  FlaskConical,
  ArrowRight,
  MapPin,
  Mail,
} from "lucide-react";
import { VapiChat } from "@/components/vapi-chat";

export default function LandingPage() {

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <Image
              src="https://cdn.prod.website-files.com/65f40c621ca16e97618d8174/65f44aa6ae88ff895d9954f7_CAREBRIDGE.png"
              alt="Carebridge Health Systems"
              width={160}
              height={48}
              priority
            />
          </div>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#services" className="text-[13px] font-medium text-gray-600 hover:text-[var(--cb-navy)] transition-colors">
              Services
            </a>
            <a href="#locations" className="text-[13px] font-medium text-gray-600 hover:text-[var(--cb-navy)] transition-colors">
              Locations
            </a>
            <a href="#about" className="text-[13px] font-medium text-gray-600 hover:text-[var(--cb-navy)] transition-colors">
              About Us
            </a>
            <a href="tel:1-800-CARE-NOW" className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--cb-blue)]">
              <Phone className="h-3.5 w-3.5" />
              1-800-CARE-NOW
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/overview"
              className="rounded-lg border border-[var(--cb-blue)] px-4 py-2 text-[13px] font-semibold text-[var(--cb-blue)] transition-colors hover:bg-[var(--cb-ice)]"
            >
              Provider Login
            </Link>
            <Link
              href="/overview"
              className="rounded-lg bg-[var(--cb-blue)] px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[var(--cb-navy)]"
            >
              Patient Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[var(--cb-navy)] via-[var(--cb-navy)] to-[var(--cb-blue)]">
        <div className="absolute inset-0 opacity-[0.03]">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        <div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[12px] font-medium text-[var(--cb-sky)]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
              150+ Hospitals &middot; 1,800 Clinics &middot; 22 States
            </div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white md:text-5xl lg:text-6xl">
              Your health,{" "}
              <span className="text-[var(--cb-sky)]">our commitment.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/60">
              Carebridge Health Systems provides comprehensive, compassionate care across America. From primary care to specialized treatments, we&rsquo;re here for you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="tel:1-800-CARE-NOW"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-[14px] font-semibold text-[var(--cb-navy)] shadow-lg transition-transform hover:scale-[1.02]"
              >
                <Phone className="h-4 w-4 text-[var(--cb-blue)]" />
                Schedule an Appointment
              </a>
              <a
                href="#services"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-[14px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10"
              >
                Explore Services
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
        {/* Decorative arc */}
        <svg className="absolute -right-10 bottom-0 h-64 w-[500px] text-white/[0.03]" viewBox="0 0 400 200" fill="none">
          <path d="M20 180 Q200 -40 380 180" stroke="currentColor" strokeWidth="4" fill="none"/>
          <line x1="80" y1="180" x2="100" y2="56" stroke="currentColor" strokeWidth="2"/>
          <line x1="140" y1="180" x2="147" y2="20" stroke="currentColor" strokeWidth="2"/>
          <line x1="200" y1="180" x2="200" y2="8" stroke="currentColor" strokeWidth="2"/>
          <line x1="260" y1="180" x2="253" y2="20" stroke="currentColor" strokeWidth="2"/>
          <line x1="320" y1="180" x2="300" y2="56" stroke="currentColor" strokeWidth="2"/>
        </svg>
      </section>

      {/* Quick stats */}
      <section className="border-b border-gray-100 bg-[var(--surface)]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-6 py-8 sm:grid-cols-4">
          {[
            { value: "150+", label: "Hospitals", icon: Building2 },
            { value: "12,800+", label: "Physicians", icon: Users },
            { value: "4.8★", label: "Patient Rating", icon: Heart },
            { value: "22", label: "States", icon: MapPin },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cb-ice text-cb-blue">
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-bold text-cb-navy">{stat.value}</p>
                <p className="text-[12px] text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Login portals */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-cb-navy md:text-3xl">
            Access Your Account
          </h2>
          <p className="mt-2 text-[15px] text-muted-foreground">
            Choose your portal to manage appointments, records, and more.
          </p>
        </div>
        <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2">
          {/* Patient Portal */}
          <Link
            href="/overview"
            className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition-all hover:shadow-lg hover:border-[var(--cb-sky)]/30"
          >
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-[var(--cb-sky)]/10 to-[var(--cb-blue)]/5 transition-transform group-hover:scale-150" />
            <div className="relative">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--cb-blue)] to-[var(--cb-sky)] text-white shadow-lg shadow-[var(--cb-blue)]/20">
                <Heart className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-cb-navy">Patient Portal</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                View upcoming appointments, access lab results, manage prescriptions, request refills, and message your care team.
              </p>
              <div className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--cb-blue)] group-hover:gap-2.5 transition-all">
                Sign In <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </Link>

          {/* Provider Portal */}
          <Link
            href="/overview"
            className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition-all hover:shadow-lg hover:border-[var(--cb-navy)]/20"
          >
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-[var(--cb-navy)]/10 to-[var(--cb-navy)]/5 transition-transform group-hover:scale-150" />
            <div className="relative">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--cb-navy)] to-[var(--cb-blue)] text-white shadow-lg shadow-[var(--cb-navy)]/20">
                <Stethoscope className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-cb-navy">Provider Login</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                Access patient charts, manage schedules, review lab results, place orders, and coordinate care across departments.
              </p>
              <div className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--cb-navy)] group-hover:gap-2.5 transition-all">
                Sign In <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="bg-[var(--surface)] py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-cb-navy md:text-3xl">
              Our Services
            </h2>
            <p className="mt-2 text-[15px] text-muted-foreground">
              Comprehensive care for every stage of life.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: "Primary Care", desc: "Annual exams, chronic disease management, and preventive care.", icon: Heart },
              { name: "Urgent Care", desc: "Walk-in care for non-emergency illnesses and injuries.", icon: Clock },
              { name: "Specialist Referrals", desc: "Cardiology, neurology, orthopedics, and 40+ specialties.", icon: Stethoscope },
              { name: "Lab & Diagnostics", desc: "On-site labs, imaging, and same-day results.", icon: FlaskConical },
              { name: "Telehealth", desc: "Virtual visits from home — available 7 days a week.", icon: Phone },
              { name: "Mental Health", desc: "Counseling, psychiatry, and behavioral health services.", icon: Shield },
              { name: "Physical Therapy", desc: "Rehabilitation programs for recovery and mobility.", icon: Users },
              { name: "Scheduling", desc: "Book appointments online, by phone, or with our AI assistant.", icon: Calendar },
            ].map((svc) => (
              <div
                key={svc.name}
                className="rounded-xl bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-cb-ice text-cb-blue">
                  <svc.icon className="h-5 w-5" />
                </div>
                <h3 className="text-[14px] font-semibold text-cb-navy">{svc.name}</h3>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  {svc.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Assistant promo */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--cb-navy)] to-[var(--cb-blue)] p-8 md:p-12">
          <div className="flex flex-col items-start gap-8 md:flex-row md:items-center">
            <div className="flex-1">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-[var(--cb-sky)]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
                AI-Powered
              </div>
              <h2 className="text-2xl font-bold text-white md:text-3xl">
                Meet Emma, your AI health assistant
              </h2>
              <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-white/60">
                Need to schedule an appointment, ask about our services, or get quick answers? Emma is available 24/7 — just click the chat button in the bottom-right corner to get started.
              </p>
              <ul className="mt-5 space-y-2 text-[13px] text-white/70">
                <li className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[var(--cb-sky)]" />
                  Book, reschedule, or cancel appointments
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[var(--cb-sky)]" />
                  Check availability in real-time
                </li>
                <li className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-[var(--cb-sky)]" />
                  Get answers about services, insurance, and prep instructions
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[var(--cb-sky)]" />
                  Leave a message for your care team
                </li>
              </ul>
            </div>
            <div className="flex h-48 w-48 shrink-0 items-center justify-center rounded-3xl bg-white/10 backdrop-blur-sm">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[var(--cb-sky)] shadow-2xl shadow-[var(--cb-sky)]/30">
                <span className="text-3xl font-bold text-white">AI</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-[var(--cb-navy)] text-white/60">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <Image
                src="https://cdn.prod.website-files.com/65f40c621ca16e97618d8174/65f44aa6ae88ff895d9954f7_CAREBRIDGE.png"
                alt="Carebridge"
                width={130}
                height={40}
                className="brightness-0 invert mb-3"
              />
              <p className="text-[12px] leading-relaxed">
                Delivering exceptional healthcare across 22 states. Your health, our commitment.
              </p>
            </div>
            <div>
              <h4 className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-white/40">
                For Patients
              </h4>
              <ul className="space-y-1.5 text-[12px]">
                <li><Link href="/overview" className="hover:text-white transition-colors">Patient Portal</Link></li>
                <li><a href="#" className="hover:text-white transition-colors">Find a Doctor</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Billing & Insurance</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Visitor Information</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-white/40">
                For Providers
              </h4>
              <ul className="space-y-1.5 text-[12px]">
                <li><Link href="/overview" className="hover:text-white transition-colors">Provider Login</Link></li>
                <li><a href="#" className="hover:text-white transition-colors">Refer a Patient</a></li>
                <li><a href="#" className="hover:text-white transition-colors">CME Programs</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-white/40">
                Contact
              </h4>
              <ul className="space-y-1.5 text-[12px]">
                <li className="flex items-center gap-1.5"><Phone className="h-3 w-3" /> 1-800-CARE-NOW</li>
                <li className="flex items-center gap-1.5"><Mail className="h-3 w-3" /> info@carebridge.health</li>
                <li className="flex items-center gap-1.5"><MapPin className="h-3 w-3" /> Princeton, NJ 08540</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-white/10 pt-6 text-center text-[11px] text-white/30">
            &copy; {new Date().getFullYear()} Carebridge Health Systems. All rights reserved. &middot; Privacy Policy &middot; Terms of Service &middot; HIPAA Notice
          </div>
        </div>
      </footer>

      {/* Vapi Chat Widget */}
      <VapiChat />
    </div>
  );
}
