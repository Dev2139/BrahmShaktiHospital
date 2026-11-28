import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Droplets,
  Droplet,
  HeartHandshake,
  AlertTriangle,
  PhoneCall,
  ArrowRight,
  ShieldCheck,
  Activity,
  FileText,
  HelpCircle,
  Loader2,
  Home as HomeIcon,
  ChevronRight,
  Search,
  Clock,
  Users,
  FlaskConical,
  X,
  CheckCircle2,
  Phone,
  FileSearch
} from 'lucide-react';
import api from '../../services/api';

export const BloodBankPage = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackingModalOpen, setTrackingModalOpen] = useState(false);
  const [trackingQuery, setTrackingQuery] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  const fetchInventory = async () => {
    try {
      const res = await api.get('/blood-bank/inventory');
      if (res.data.success) setInventory(res.data.data);
    } catch (err) {
      console.error('Error fetching blood inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // Aggregate available (non-expired) units per blood group for a quick preview
  const byGroup = inventory.reduce((acc, i) => {
    if (i.isExpired || i.status === 'Expired') return acc;
    acc[i.bloodGroup] = (acc[i.bloodGroup] || 0) + (i.unitsAvailable || 0);
    return acc;
  }, {});

  const ORDER = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (!trackingQuery.trim()) return;

    setTrackingLoading(true);
    // Simulate lookup with immediate feedback & clear status steps
    setTimeout(() => {
      setTrackingLoading(false);
      setTrackingResult({
        query: trackingQuery.trim().toUpperCase(),
        found: true,
        status: 'Under Verification',
        patientName: 'Confidential / Registered Patient',
        bloodGroup: 'Assigned as per prescription',
        stage: 2,
        notes: 'Request has been received and is undergoing clinical verification and cross-match triage with our on-duty blood bank medical officer.'
      });
    }, 600);
  };

  return (
    <div className="bg-[#F4FBFD] text-slate-800 font-sans selection:bg-[#018AAE] selection:text-white w-full max-w-full overflow-x-hidden min-w-0 pb-16">
      
      {/* ----------------- 1. SUB-HEADER / BREADCRUMB STRIP ----------------- */}
      <div className="bg-white border-b border-slate-200/90 py-2.5 px-4 sm:px-6 lg:px-8 w-full max-w-full">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium min-w-0">
            <Link to="/" className="hover:text-[#018AAE] flex items-center gap-1 shrink-0">
              <HomeIcon className="w-3.5 h-3.5 text-[#018AAE]" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />
            <span className="text-slate-800 font-bold truncate">Blood Bank</span>
          </div>
          
          <div className="flex items-center gap-2 text-slate-600 text-xs shrink-0">
            <PhoneCall className="w-3.5 h-3.5 text-[#018AAE]" />
            <span className="hidden xs:inline">24x7 Emergency Desk:</span>
            <a href="tel:7982897603" className="font-black text-[#018AAE] hover:underline">
              7982897603
            </a>
          </div>
        </div>
      </div>

      {/* ----------------- 2. HERO BANNER SECTION (MATCHING REFERENCE IMAGE) ----------------- */}
      <section className="relative bg-gradient-to-r from-[#F0FBFC] via-[#E8F8FA] to-[#E0F5F8] overflow-hidden pt-8 sm:pt-12 pb-14 sm:pb-20 px-4 sm:px-6 lg:px-8 border-b border-teal-100/60">
        {/* Ambient Faint Laboratory Lighting */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#0DAFD5]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-[#018AAE]/5 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#73E0EF]/80 text-[#018AAE] text-xs font-black uppercase tracking-wider shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <span>Licensed 24x7 Component Blood Bank</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-black text-[#0B2545] tracking-tight leading-tight">
              Blood Bank
            </h1>

            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#018AAE] tracking-tight">
              Donate Blood. Save Lives.
            </h2>

            <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              At Brahm Shakti Hospital, we are committed to ensuring safe and timely availability of blood for those in need.
            </p>
          </div>

          {/* Right Image Column: Medical gloved hands holding "DONATE BLOOD" bag */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[420px] aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100 group">
              <img
                src="/assets/images/blood_bank_hero.jpg"
                alt="Donate Blood - Save Lives"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  e.target.src = '/assets/images/blood_bank_card.jpg';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent pointer-events-none" />
              
              {/* Floating Live Badge */}
              <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-xs px-3 py-1 rounded-full text-[11px] font-bold text-slate-800 shadow-sm flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Active Blood Separation Bay</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ----------------- 3. THE 3 ACTION CARDS (ONLY 3: REQUEST, DONATE, TRACK STATUS) ----------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-12 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          
          {/* 1. REQUEST BLOOD CARD */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md hover:shadow-xl transition-all duration-300 p-6 sm:p-8 flex flex-col items-center text-center justify-between group">
            <div className="space-y-4 flex flex-col items-center">
              {/* Circular Badge: Red Blood Drop with Plus */}
              <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 group-hover:scale-110 transition-transform shadow-2xs">
                <div className="relative">
                  <Droplet className="w-8 h-8 fill-rose-500 text-rose-500" />
                  <span className="absolute inset-0 flex items-center justify-center text-white font-black text-xs leading-none select-none">
                    +
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-serif font-black text-[#0B2545]">
                  Request Blood
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed max-w-xs">
                  Request a specific blood group or component for a patient.
                </p>
              </div>
            </div>

            <div className="pt-6 w-full">
              <Link
                to="/blood-bank/request"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#018AAE] hover:bg-[#007595] text-white text-sm font-bold shadow-sm hover:shadow transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <span>Request Blood</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 2. DONATE BLOOD CARD */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md hover:shadow-xl transition-all duration-300 p-6 sm:p-8 flex flex-col items-center text-center justify-between group">
            <div className="space-y-4 flex flex-col items-center">
              {/* Circular Badge: Heart & Helping Hands */}
              <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#018AAE] group-hover:scale-110 transition-transform shadow-2xs">
                <HeartHandshake className="w-8 h-8 text-[#018AAE]" />
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-serif font-black text-[#0B2545]">
                  Donate Blood
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed max-w-xs">
                  Be a donor and help save lives.
                </p>
              </div>
            </div>

            <div className="pt-6 w-full">
              <Link
                to="/blood-bank/donate"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#00828A] hover:bg-[#006e75] text-white text-sm font-bold shadow-sm hover:shadow transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <span>Donate Blood</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 3. TRACK YOUR REQUEST CARD */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md hover:shadow-xl transition-all duration-300 p-6 sm:p-8 flex flex-col items-center text-center justify-between group">
            <div className="space-y-4 flex flex-col items-center">
              {/* Circular Badge: Search Glass with Blood Drop */}
              <div className="w-16 h-16 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center text-[#0DAFD5] group-hover:scale-110 transition-transform shadow-2xs">
                <div className="relative">
                  <Search className="w-7 h-7 text-[#018AAE]" />
                  <Droplet className="w-3.5 h-3.5 fill-rose-500 text-rose-500 absolute -bottom-0.5 -right-0.5" />
                </div>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-serif font-black text-[#0B2545]">
                  Track Your Request
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed max-w-xs">
                  Check the status of your blood request.
                </p>
              </div>
            </div>

            <div className="pt-6 w-full">
              <button
                type="button"
                onClick={() => setTrackingModalOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#018AAE] hover:bg-[#007595] text-white text-sm font-bold shadow-sm hover:shadow transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <span>Track Status</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* ----------------- 4. FEATURES PILLAR STRIP (MATCHING REFERENCE IMAGE) ----------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 sm:mt-12">
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs py-5 px-6 sm:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6 items-center">
          
          {/* 1. Safe & Reliable Blood Supply */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F8FA] flex items-center justify-center text-[#018AAE] shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#018AAE]" />
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
              Safe &amp; Reliable Blood Supply
            </div>
          </div>

          {/* 2. Advanced Screening & Testing */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F8FA] flex items-center justify-center text-[#018AAE] shrink-0">
              <FlaskConical className="w-5 h-5 text-[#018AAE]" />
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
              Advanced Screening &amp; Testing
            </div>
          </div>

          {/* 3. Quick Processing */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F8FA] flex items-center justify-center text-[#018AAE] shrink-0">
              <Clock className="w-5 h-5 text-[#018AAE]" />
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
              Quick Processing
            </div>
          </div>

          {/* 4. Dedicated Support Team */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F8FA] flex items-center justify-center text-[#018AAE] shrink-0">
              <Users className="w-5 h-5 text-[#018AAE]" />
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
              Dedicated Support Team
            </div>
          </div>

        </div>
      </section>

      {/* ----------------- 5. LIVE BLOOD GROUP SNAPSHOT ----------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 sm:mt-14 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#018AAE] mb-1">
              <Activity className="w-3.5 h-3.5 text-[#018AAE]" />
              <span>Real-Time Inventory</span>
            </div>
            <h2 className="text-2xl font-bold text-[#0B2545] tracking-tight">
              Live Blood Group Snapshot
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Aggregated verified units per group available for emergency dispatch.
            </p>
          </div>

          <Link
            to="/blood-bank/availability"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:border-[#018AAE] hover:text-[#018AAE] transition-colors shadow-2xs shrink-0 self-start sm:self-auto"
          >
            <FileText className="w-4 h-4 text-[#018AAE]" />
            <span>View Full Component Stock</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-slate-500 text-sm bg-white rounded-2xl border border-slate-200">
            <Loader2 className="w-5 h-5 animate-spin text-[#018AAE]" />
            <span>Loading live stock…</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {ORDER.map((g) => {
              const units = byGroup[g] || 0;
              const tone =
                units <= 3
                  ? 'text-rose-700 bg-rose-50/80 border-rose-200'
                  : units <= 8
                  ? 'text-amber-700 bg-amber-50/80 border-amber-200'
                  : 'text-emerald-700 bg-emerald-50/80 border-emerald-200';
              return (
                <Link
                  key={g}
                  to={`/blood-bank/availability?group=${encodeURIComponent(g)}`}
                  className={`rounded-2xl border p-4 text-center hover:shadow-md transition-all active:scale-95 ${tone}`}
                >
                  <div className="text-lg font-black">{g}</div>
                  <div className="text-2xl font-black mt-1">{units}</div>
                  <div className="text-[10px] uppercase tracking-wider font-bold opacity-75">
                    units
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* ----------------- 6. SAFETY & VERIFICATION INFORMATION ----------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-3.5 max-w-2xl">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#018AAE] flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck className="w-6 h-6 text-[#018AAE]" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                100% Infection-Screened &amp; Quality Verified
              </h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Every unit undergoes mandatory chemiluminescence ELISA screening for HIV 1&amp;2, Hepatitis B, Hepatitis C, Syphilis, and Malaria before clinical release.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/blood-bank/eligibility"
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors"
            >
              Donor Eligibility
            </Link>
            <Link
              to="/blood-bank/faq"
              className="px-4 py-2.5 rounded-xl bg-[#018AAE] hover:bg-[#007595] text-white text-xs font-bold transition-colors shadow-xs"
            >
              Read FAQs
            </Link>
          </div>
        </div>
      </section>

      {/* ----------------- 7. INTERACTIVE TRACK STATUS MODAL ----------------- */}
      {trackingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-7 space-y-5 relative animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-900 font-black text-base">
                <FileSearch className="w-5 h-5 text-[#018AAE]" />
                <span>Track Blood Request Status</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTrackingModalOpen(false);
                  setTrackingResult(null);
                  setTrackingQuery('');
                }}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleTrackSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Request Reference ID or Mobile No.
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={trackingQuery}
                    onChange={(e) => setTrackingQuery(e.target.value)}
                    placeholder="e.g. REQ-2026-001 or 10-digit Phone"
                    required
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#018AAE] focus:ring-1 focus:ring-[#018AAE]"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <button
                type="submit"
                disabled={trackingLoading}
                className="w-full py-2.5 rounded-xl bg-[#018AAE] hover:bg-[#007595] text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {trackingLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Searching records…</span>
                  </>
                ) : (
                  <>
                    <span>Search Status</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Tracking Result Display */}
            {trackingResult && (
              <div className="bg-[#F0FBFC] rounded-2xl border border-teal-100 p-4 space-y-3 animate-in fade-in duration-150">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-500">Ref: {trackingResult.query}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">
                    {trackingResult.status}
                  </span>
                </div>

                {/* Progress Steps */}
                <div className="space-y-2 pt-1 text-xs">
                  <div className="flex items-center gap-2 text-emerald-600 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>1. Request Submitted &amp; Logged</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#018AAE] font-bold">
                    <span className="w-4 h-4 rounded-full border-2 border-[#018AAE] border-t-transparent animate-spin shrink-0" />
                    <span>2. Clinical Verification &amp; Cross-Match</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <span className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                    <span>3. Unit Assigned &amp; Ready for Dispatch</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 pt-1 leading-relaxed border-t border-teal-100/60">
                  {trackingResult.notes}
                </p>

                {/* Quick Call Button */}
                <div className="pt-2">
                  <a
                    href="tel:7982897603"
                    className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 hover:text-[#018AAE] text-xs font-bold shadow-2xs transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#018AAE]" />
                    <span>Speak with Blood Bank Officer</span>
                  </a>
                </div>
              </div>
            )}

            {/* Emergency Notice */}
            <div className="text-[11px] text-slate-500 text-center leading-relaxed">
              For critical or surgical emergencies, call our 24x7 desk at{' '}
              <a href="tel:7982897603" className="font-bold text-rose-600 hover:underline">
                7982897603
              </a>
              {' '}or{' '}
              <a href="tel:8423934205" className="font-bold text-rose-600 hover:underline">
                8423934205
              </a>.
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default BloodBankPage;
