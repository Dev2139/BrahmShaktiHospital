import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  HelpCircle,
  ChevronDown,
  Droplets,
  Search,
  PhoneCall,
  Mail,
  CheckCircle2,
  Clock,
  ArrowRight,
  Plus,
  Activity
} from 'lucide-react';

const FAQS = [
  {
    category: 'Donating',
    q: 'Does submitting the online form mean I am approved to donate?',
    a: 'No. The form registers your intent and a health self-declaration. Final eligibility is decided only by our qualified blood bank medical team after an on-site vitals and haemoglobin check.'
  },
  {
    category: 'Donating',
    q: 'How long does the whole donation take?',
    a: 'The actual donation is about 8–10 minutes. Including registration, screening, and rest, plan for roughly 45 minutes to an hour.'
  },
  {
    category: 'Donating',
    q: 'How often can I donate whole blood?',
    a: 'At least 90 days must pass between whole-blood donations, subject to your health and staff clearance.'
  },
  {
    category: 'Donating',
    q: 'Is there a cost or compensation for donating?',
    a: 'Donation is completely voluntary and free of charge. We do not pay donors; you receive a donor certificate and a free health screening.'
  },
  {
    category: 'Requesting',
    q: 'What happens after I submit a blood request?',
    a: 'Your request enters a reviewed lifecycle: Submitted → Under Review → Approved → Available/Issued → Completed. Our team verifies details and calls you with availability and collection steps.'
  },
  {
    category: 'Requesting',
    q: 'Can I see exactly how many units are in stock?',
    a: 'The live availability page shows current, component-wise stock drawn from our inventory. Donor identities are never shown publicly, and expired units are never issued.'
  },
  {
    category: 'Requesting',
    q: 'This is an emergency — what should I do?',
    a: 'Submit the request form for records, but always call our 24x7 blood desk at +91-7982897603 so the team can act immediately.'
  },
  {
    category: 'General',
    q: 'Is the blood screened for infections?',
    a: 'Yes. Every unit is tested for HIV, Hepatitis B & C, syphilis, and malaria as per licensed blood bank regulations before release.'
  }
];

const CATEGORIES = ['All Categories', 'Donating', 'Requesting', 'General'];

export const BloodFaqPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndex, setOpenIndex] = useState(0);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQS.filter((item) => {
      const matchesCat =
        selectedCategory === 'All Categories' || item.category === selectedCategory;
      const matchesSearch =
        !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#F0FBFC] pb-12 w-full max-w-full overflow-x-clip min-w-0">
      {/* 1. Hero Header with Subtle Medical Cross & Pulse Accents */}
      <section className="relative bg-gradient-to-r from-[#E0F8FC] via-[#F0FBFC] to-[#CBEFF8] border-b border-slate-200/60 py-7 sm:py-9 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Right-side subtle medical graphics */}
        <div className="hidden md:flex items-center gap-4 absolute right-8 lg:right-16 top-1/2 -translate-y-1/2 opacity-25 pointer-events-none select-none">
          <div className="w-16 h-16 rounded-full bg-white/80 flex items-center justify-center shadow-sm">
            <Plus className="w-9 h-9 text-[#018AAE] stroke-[3]" />
          </div>
          <Activity className="w-20 h-20 text-[#018AAE] stroke-[2]" />
        </div>

        <div className="max-w-7xl mx-auto space-y-1.5 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#018AAE]/10 border border-[#018AAE]/20 text-[#018AAE] text-[11px] font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Help Centre</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Blood Bank FAQ
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Answers to the most common questions about donating and requesting blood at Brahm Shakti Hospital.
          </p>
        </div>
      </section>

      {/* 2. Main 2-Column Layout Matching Reference */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* LEFT COLUMN: Blood Donor Department Contact & Quick Actions */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/90 shadow-xs p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center shrink-0">
                  <Droplets className="w-5 h-5 text-rose-500 fill-rose-500" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                    Blood Donor Department
                  </h2>
                  <p className="text-[11px] text-slate-500">Have any query? Call us directly!</p>
                </div>
              </div>

              {/* Helpline Button */}
              <a
                href="tel:7982897603"
                className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl bg-[#E9F8FA] border border-[#B6EEF6] hover:border-[#018AAE] transition-colors text-center"
              >
                <PhoneCall className="w-4 h-4 text-[#0B2545] shrink-0" />
                <div>
                  <div className="text-sm font-black text-[#0B2545] leading-tight">
                    +91-7982897603
                  </div>
                  <div className="text-[10px] font-medium text-slate-600">
                    (Blood Donor Helpline)
                  </div>
                </div>
              </a>

              {/* OR Divider */}
              <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <div className="flex-1 h-px bg-slate-200" />
                <span>OR</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              {/* Email Box */}
              <a
                href="mailto:blood.donation@brahmshaktihospital.com"
                className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-[#018AAE] text-[11px] font-semibold text-slate-700 transition-colors truncate"
              >
                <Mail className="w-3.5 h-3.5 text-[#018AAE] shrink-0" />
                <span className="truncate">blood.donation@brahmshaktihospital.com</span>
              </a>

              {/* Our Services */}
              <div className="space-y-2 pt-1">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Our Services
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700 font-medium">
                  {[
                    'Blood Donation',
                    'Blood Request',
                    'Blood Bank Support',
                    '24×7 Blood Desk'
                  ].map((service) => (
                    <li key={service} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 24x7 Blood Desk Highlight Box */}
              <div className="p-3.5 rounded-2xl bg-[#F0FBFC] border border-[#B6EEF6] flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white border border-[#B6EEF6] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-[#018AAE]" />
                </div>
                <div className="text-xs">
                  <div className="font-black text-slate-900">24×7 Blood Desk</div>
                  <div className="text-[11px] text-slate-500 leading-snug">
                    For any assistance or query, call us anytime.
                  </div>
                  <a
                    href="tel:7982897603"
                    className="font-black text-[#0B2545] hover:text-[#018AAE] mt-0.5 inline-block"
                  >
                    +91-7982897603
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom 2 Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/blood-bank/donate"
                className="px-3 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all text-center"
              >
                <Droplets className="w-3.5 h-3.5 shrink-0" />
                <span>Register to Donate</span>
              </Link>
              <Link
                to="/blood-bank/request"
                className="px-3 py-2.5 rounded-xl bg-[#018AAE] hover:bg-[#007595] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all text-center"
              >
                <span>Request Blood</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>
          </div>

          {/* RIGHT COLUMN: Search + Category Dropdown + Scrollable FAQ Accordion */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/90 shadow-xs p-4 sm:p-5 flex flex-col space-y-4">
            {/* Search Bar & Category Filter Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setOpenIndex(0);
                  }}
                  placeholder="Search FAQs..."
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 bg-white focus:border-[#018AAE] focus:outline-hidden transition-colors"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setOpenIndex(0);
                }}
                aria-label="Filter FAQ category"
                className="sm:w-44 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 bg-white focus:border-[#018AAE] focus:outline-hidden transition-colors cursor-pointer"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Scrollable FAQ Accordion List (Fixed max height so page height never bloats) */}
            <div className="max-h-[430px] overflow-y-auto pr-1.5 space-y-2.5">
              {filteredFaqs.length === 0 ? (
                <div className="text-center py-12 px-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <p className="text-sm font-bold text-slate-700">No matching questions found.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All Categories');
                      setSearchQuery('');
                    }}
                    className="mt-2 text-xs font-bold text-[#018AAE] hover:underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                filteredFaqs.map((f, i) => {
                  const isOpen = openIndex === i;
                  return (
                    <div
                      key={f.q}
                      className={`rounded-2xl border transition-all overflow-hidden ${
                        isOpen
                          ? 'bg-[#F0FBFC]/50 border-[#018AAE]/50 shadow-2xs'
                          : 'bg-white border-slate-200/90 hover:border-[#73E0EF]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenIndex(isOpen ? -1 : i)}
                        className="w-full flex items-center justify-between gap-3 p-3.5 sm:p-4 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E6F7FA] border border-[#B6EEF6] text-[#018AAE] text-[10px] font-black uppercase tracking-wider shrink-0">
                            {f.category}
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                            {f.q}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 sm:w-5 sm:h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#018AAE]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 sm:px-5 pb-3.5 sm:pb-4 text-xs sm:text-[13px] text-slate-600 leading-relaxed border-t border-slate-100/80 pt-2.5 sm:pl-[5.75rem]">
                          {f.a}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BloodFaqPage;
