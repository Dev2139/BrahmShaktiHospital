import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  HeartHandshake,
  ArrowRight,
  Scale,
  Activity,
  Calendar,
  AlertTriangle,
  Plus
} from 'lucide-react';

const CAN_DONATE = [
  'You are between 18 and 65 years of age',
  'You weigh at least 45 kg (100 lbs)',
  'Your haemoglobin is ≥ 12.5 g/dL (checked free on site)',
  'You are in good general health with no active infection',
  'At least 90 days have passed since your last whole-blood donation',
  'At least 7 days since any vaccination, with no fever',
  'You are not pregnant or breastfeeding (or ≥ 1 year post-delivery)'
];

const CANNOT_DONATE = [
  'You had a fever, infection, or antibiotics in the last 2 weeks',
  'Major surgery or blood transfusion within the last 6 months',
  'History of HIV, Hepatitis B/C, syphilis, or malaria (recent)',
  'Uncontrolled high blood pressure, heart disease, epilepsy, or cancer',
  'Recent tattoo or body piercing (within 6 months)',
  'Significant unexplained weight loss or fainting episodes'
];

const STEPS = [
  {
    icon: HeartHandshake,
    title: 'Register',
    text: 'Submit your donation application online with basic details and a health self-declaration.'
  },
  {
    icon: Calendar,
    title: 'Screening Call',
    text: 'Our blood bank counselor contacts you to schedule a convenient donation slot.'
  },
  {
    icon: Activity,
    title: 'On-site Check',
    text: 'Vitals and a free haemoglobin test are performed by qualified personnel.'
  },
  {
    icon: ShieldCheck,
    title: 'Decision',
    text: 'Only our medical team confirms eligibility. A "yes" here means you are cleared to donate.'
  }
];

export const BloodEligibilityPage = () => {
  return (
    <div className="min-h-screen bg-[#F0FBFC] space-y-5 pb-10 w-full max-w-full overflow-x-clip min-w-0">
      {/* 1. Compact Full-Width Hero Header */}
      <section className="relative bg-gradient-to-r from-[#E0F8FC] via-[#F0FBFC] to-[#CBEFF8] border-b border-slate-200/60 py-6 sm:py-7 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Right-side subtle medical graphics */}
        <div className="hidden md:flex items-center gap-4 absolute right-8 lg:right-16 top-1/2 -translate-y-1/2 opacity-25 pointer-events-none select-none">
          <div className="w-16 h-16 rounded-full bg-white/80 flex items-center justify-center shadow-sm">
            <Plus className="w-9 h-9 text-[#018AAE] stroke-[3]" />
          </div>
          <Activity className="w-20 h-20 text-[#018AAE] stroke-[2]" />
        </div>

        <div className="max-w-7xl mx-auto space-y-1.5 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#018AAE]/10 border border-[#018AAE]/20 text-[#018AAE] text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Donor Eligibility</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Who Can Donate Blood?
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Understanding eligibility keeps every unit safe for recipients. The guidelines below are indicative — your final eligibility is always decided by our qualified medical team in person.
          </p>
        </div>
      </section>

      {/* 2. Eligibility Cards + Notice + 4-Step Path + CTA (Full max-w-7xl, Compact Spacing) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {/* Two-column Eligibility Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-black text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>You can likely donate if…</span>
            </h2>
            <div className="space-y-2">
              {CAN_DONATE.map((c, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700 leading-snug">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-black text-rose-600 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
              <span>Please defer if…</span>
            </h2>
            <div className="space-y-2">
              {CANNOT_DONATE.map((c, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700 leading-snug">
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Full-Width Amber Notice Bar */}
        <div className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-amber-50 text-amber-900 text-xs font-medium border border-amber-200/70">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            Submitting the online form does <strong>not</strong> confirm your eligibility. It only starts the process — a qualified professional makes the final medical decision after on-site screening.
          </span>
        </div>

        {/* What happens after you apply */}
        <div className="pt-1 space-y-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#018AAE] shrink-0" />
              <span>What happens after you apply</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              A clear, four-stage path from registration to a safe donation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {STEPS.map((s, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-[#E6F7FA] text-[#018AAE] flex items-center justify-center">
                    <s.icon className="w-4 h-4" />
                  </span>
                  <span className="text-2xl font-black text-slate-200">{i + 1}</span>
                </div>
                <div className="text-sm font-bold text-slate-900">{s.title}</div>
                <div className="text-[11px] text-slate-500 leading-relaxed">{s.text}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Ready to Register CTA Banner */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              Ready to register as a donor?
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              It takes about two minutes. Our team will take it from there.
            </p>
          </div>
          <Link
            to="/blood-bank/donate"
            className="px-6 py-2.5 rounded-xl bg-[#018AAE] hover:bg-[#007595] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shrink-0 shadow-xs transition-all"
          >
            <span>Register to Donate</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Footer Quick Links */}
        <div className="flex flex-wrap items-center gap-4 justify-center text-xs pt-1">
          <Link
            to="/blood-bank/faq"
            className="font-bold text-[#018AAE] hover:underline"
          >
            Read the donation FAQ
          </Link>
          <span className="text-slate-300">|</span>
          <Link
            to="/blood-bank/availability"
            className="font-bold text-slate-700 hover:text-[#018AAE] hover:underline"
          >
            View live availability
          </Link>
        </div>
      </section>
    </div>
  );
};

export default BloodEligibilityPage;
