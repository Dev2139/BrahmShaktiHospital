import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Phone,
  User,
  Droplet,
  ShieldCheck,
  Building2,
  Info,
  PhoneCall,
  Loader2,
  Check,
  ClipboardCheck,
  Award,
  Trophy,
  CreditCard,
  Truck,
  Shuffle
} from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const DONATION_STEPS = [
  { id: 1, title: 'Donor\nRegistration', Icon: User },
  { id: 2, title: 'Health\nScreening', Icon: Droplet },
  { id: 3, title: 'Donation\nProcess', Icon: ClipboardCheck },
  { id: 4, title: 'Blood Tested', Icon: Check },
  { id: 5, title: 'Donation\nConfirmed', Icon: ShieldCheck },
  { id: 6, title: 'Certificate\nGenerated', Icon: Award },
  { id: 7, title: 'Process\nCompleted', Icon: Trophy }
];

const REQUEST_STEPS = [
  { id: 1, title: 'Request\nSubmitted', Icon: User },
  { id: 2, title: 'Under\nVerification', Icon: ShieldCheck },
  { id: 3, title: 'Blood Availability\nChecked', Icon: Droplet },
  { id: 4, title: 'Cross-Matching\nin Progress', Icon: Shuffle },
  { id: 5, title: 'Payment\nCompleted', Icon: CreditCard },
  { id: 6, title: 'Dispatch\nPending', Icon: Truck },
  { id: 7, title: 'Received\nPending', Icon: Check }
];

const BloodDropEmblem = ({ showCheck = false }) => (
  <div className="relative w-14 h-16 mx-auto flex items-center justify-center">
    <svg viewBox="0 0 64 76" className="w-12 h-14 drop-shadow-xs">
      <path
        d="M32 4C32 4 8 31 8 48C8 61.2548 18.7452 72 32 72C45.2548 72 56 61.2548 56 48C56 31 32 4 32 4Z"
        fill="#E11D48"
      />
      <path
        d="M15 47H23L27 38L32 55L37 42L41 47H49"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    {showCheck && (
      <span className="absolute bottom-1 right-0 w-6 h-6 rounded-full bg-[#109D58] border-2 border-white text-white flex items-center justify-center shadow-xs">
        <Check className="w-3.5 h-3.5 stroke-[3]" />
      </span>
    )}
  </div>
);

export const BloodTrackPage = () => {
  const [searchParams] = useSearchParams();

  const [mobileNumber, setMobileNumber] = useState(searchParams.get('mobile') || '');
  const [uniqueId, setUniqueId] = useState(searchParams.get('id') || '');
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const [donationData, setDonationData] = useState(null);
  const [requestData, setRequestData] = useState(null);

  const fetchTrackingStatus = useCallback(async ({ mobile, id, silent = false }) => {
    const cleanMobile = String(mobile || '').replace(/\D/g, '').slice(-10);
    const cleanId = String(id || '').trim();

    if (!cleanMobile && !cleanId) {
      if (!silent) toast.error('Please enter your Mobile Number or Unique ID');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.get('/blood-bank/track', {
        params: {
          ...(cleanMobile ? { mobile: cleanMobile } : {}),
          ...(cleanId ? { id: cleanId } : {})
        }
      });

      const payload = res.data?.data || {};
      setDonationData(payload.donation || null);
      setRequestData(payload.request || null);
      setHasSearched(true);

      if (!silent) {
        if (payload.donation || payload.request) {
          toast.success('Live status loaded');
        } else {
          toast.error('No matching blood donation or request found');
        }
      }
    } catch (err) {
      console.error('Failed to fetch blood tracking status:', err);
      setDonationData(null);
      setRequestData(null);
      setHasSearched(true);
      if (!silent) {
        toast.error(err?.response?.data?.message || 'Could not fetch tracking status');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const idParam = searchParams.get('id') || '';
    const mobileParam = searchParams.get('mobile') || '';

    if (idParam || mobileParam) {
      setUniqueId(idParam);
      setMobileNumber(mobileParam);
      fetchTrackingStatus({ mobile: mobileParam, id: idParam, silent: true });
      return;
    }

    const cachedRequest = sessionStorage.getItem('latestBloodRequest');
    const cachedDonation = sessionStorage.getItem('latestBloodDonation');
    let initialId = '';
    let initialMobile = '';

    if (cachedRequest) {
      try {
        const parsed = JSON.parse(cachedRequest);
        initialId = parsed.requestId || '';
        initialMobile = parsed.mobileNumber || '';
      } catch {
        // ignore parse error
      }
    } else if (cachedDonation) {
      try {
        const parsed = JSON.parse(cachedDonation);
        initialId = parsed.donationId || '';
        initialMobile = parsed.mobileNumber || '';
      } catch {
        // ignore parse error
      }
    }

    if (initialId || initialMobile) {
      setUniqueId(initialId);
      setMobileNumber(initialMobile);
      fetchTrackingStatus({ mobile: initialMobile, id: initialId, silent: true });
    }
  }, [searchParams, fetchTrackingStatus]);

  const handleTrack = (e) => {
    e.preventDefault();
    fetchTrackingStatus({ mobile: mobileNumber, id: uniqueId, silent: false });
  };

  return (
    <div className="bg-[#F0FBFC] text-slate-800 font-sans selection:bg-[#018AAE] selection:text-white w-full max-w-full overflow-x-clip min-w-0 pb-12">
      {/* 1. HERO HEADER SECTION (FULL-BLEED GEMINI GENERATED BG) */}
      <section
        className="relative pt-10 lg:pt-14 pb-10 sm:pb-12 px-4 sm:px-6 lg:px-8 border-b border-teal-100 overflow-hidden bg-cover bg-[center_45%] bg-no-repeat"
        style={{
          backgroundImage: "url('/assets/images/request_blood_hero_banner.jpg')"
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#EBF8FA]/92 via-[#EBF8FA]/50 to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-4xl font-serif font-black text-[#0B2545] tracking-tight">
              Track Blood Request Status
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 font-medium max-w-xl">
              Enter your Mobile Number to check the status of your Blood Donation and Request.
            </p>
          </div>
        </div>
      </section>

      {/* 2. FLOATING SEARCH BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-5 relative z-20">
        <form
          onSubmit={handleTrack}
          className="bg-white rounded-2xl border border-slate-200/90 shadow-sm px-3 sm:px-5 py-2.5 flex flex-col md:flex-row items-stretch md:items-center gap-2.5 md:gap-4"
        >
          <div className="flex-1 flex items-center gap-2.5 px-2 py-1.5">
            <Phone className="w-4 h-4 text-[#018AAE] shrink-0" />
            <input
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="Enter Mobile Number"
              className="w-full text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
            />
          </div>

          <div className="hidden md:block w-px h-7 bg-slate-200 shrink-0" />

          <div className="flex-1 flex items-center gap-2.5 px-2 py-1.5">
            <User className="w-4 h-4 text-[#018AAE] shrink-0" />
            <input
              type="text"
              value={uniqueId}
              onChange={(e) => setUniqueId(e.target.value)}
              placeholder="Enter Your Unique ID"
              className="w-full text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-full bg-[#018AAE] hover:bg-[#007595] text-white text-xs sm:text-sm font-black shadow-sm transition-all active:scale-95 cursor-pointer shrink-0 disabled:opacity-60"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            <span>Track Status</span>
          </button>
        </form>
      </section>

      {/* 3. LIVE TRACKING RESULTS FROM BACKEND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-5 space-y-5">
        {isLoading && (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-10 text-center space-y-2">
            <Loader2 className="w-8 h-8 text-[#018AAE] animate-spin mx-auto" />
            <p className="text-sm font-bold text-[#0B2545]">Fetching live status from Blood Bank...</p>
          </div>
        )}

        {!isLoading && !donationData && !requestData && (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-8 sm:p-10 text-center space-y-2">
            <Droplet className="w-10 h-10 text-[#018AAE] mx-auto opacity-80" />
            <h3 className="text-base sm:text-lg font-black text-[#0B2545]">
              {hasSearched
                ? 'No Matching Records Found'
                : 'Track Your Blood Donation & Request'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
              {hasSearched
                ? 'We could not find any blood donation or blood request matching that Mobile Number or Unique ID. Please check your details and try again.'
                : 'Enter your registered 10-digit Mobile Number or Unique ID (e.g., BSH-BR-... or DONAPP-...) above to view live status.'}
            </p>
          </div>
        )}

        {/* CARD 1: BLOOD DONATION TRACKING (WHEN DONOR RECORD EXISTS IN BACKEND) */}
        {!isLoading && donationData && (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="-ml-4 sm:-ml-5 -mt-4 sm:-mt-5">
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-tl-3xl rounded-br-2xl bg-[#018AAE] text-white text-xs sm:text-sm font-black shadow-xs">
                  <Droplet className="w-4 h-4 fill-white text-white" />
                  <span>Blood Donation Tracking</span>
                </div>
              </div>

              <span className="px-4 py-1.5 rounded-full bg-[#D9F2E2] border border-[#A8DFBE] text-xs font-black text-[#107843]">
                Donation ID: {donationData.donationId}
              </span>
            </div>

            <div className="flex flex-col lg:flex-row items-center gap-5">
              <div className="w-full lg:w-52 shrink-0 rounded-2xl bg-[#EEF7FB] border border-[#D4EBF5] p-4 text-center">
                <BloodDropEmblem showCheck={donationData.activeStep === 7} />
                <h3 className="text-sm sm:text-base font-black text-[#107843] mt-1.5 leading-tight whitespace-pre-line">
                  {donationData.statusTitle}
                </h3>
                <p className="text-[11px] text-slate-600 font-medium mt-1 leading-snug">
                  {donationData.statusSubtitle}
                </p>
              </div>

              <div className="flex-1 w-full overflow-x-auto pb-1">
                <div className="grid grid-cols-7 items-start relative min-w-[660px]">
                  <div className="absolute left-[7%] right-[7%] top-4 h-0.5 bg-slate-200 z-0">
                    <div
                      className="h-full bg-[#018AAE] transition-all duration-500 rounded-full"
                      style={{
                        width: `${((donationData.activeStep - 1) / (DONATION_STEPS.length - 1)) * 100}%`
                      }}
                    />
                  </div>

                  {DONATION_STEPS.map((s) => {
                    const Icon = s.Icon;
                    const isDone = donationData.activeStep >= s.id;
                    const ts = donationData.timestamps?.[s.id];

                    return (
                      <div
                        key={s.id}
                        className="relative z-10 flex flex-col items-center text-center px-1"
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                            isDone
                              ? 'bg-[#018AAE] text-white shadow-xs ring-4 ring-white'
                              : 'bg-white border border-slate-300 text-slate-400 ring-4 ring-white'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span
                          className={`text-[11px] mt-1.5 leading-tight whitespace-pre-line font-bold ${
                            isDone ? 'text-[#0B2545]' : 'text-slate-400'
                          }`}
                        >
                          {s.title}
                        </span>
                        {isDone && ts && (
                          <div className="mt-1 text-[10px] text-slate-500 leading-tight">
                            <div>{ts.date}</div>
                            <div>{ts.time}</div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CARD 2: BLOOD REQUEST TRACKING (WHEN REQUEST RECORD EXISTS IN BACKEND) */}
        {!isLoading && requestData && (
          <>
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="-ml-4 sm:-ml-5 -mt-4 sm:-mt-5">
                  <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-tl-3xl rounded-br-2xl bg-[#018AAE] text-white text-xs sm:text-sm font-black shadow-xs">
                    <Droplet className="w-4 h-4 fill-white text-white" />
                    <span>Blood Request Tracking</span>
                  </div>
                </div>

                <span className="px-4 py-1.5 rounded-full bg-[#DCEFF7] border border-[#BFE2F0] text-xs font-black text-[#0B2545]">
                  Request ID: {requestData.requestId}
                </span>
              </div>

              <div className="flex flex-col lg:flex-row items-center gap-5">
                <div className="w-full lg:w-52 shrink-0 rounded-2xl bg-[#EEF7FB] border border-[#D4EBF5] p-4 text-center">
                  <BloodDropEmblem showCheck={requestData.activeStep === 7} />
                  <h3 className="text-sm sm:text-base font-black text-[#0B2545] mt-1.5 leading-tight whitespace-pre-line">
                    {requestData.statusTitle}
                  </h3>
                  <p className="text-[11px] text-slate-600 font-medium mt-1 leading-snug">
                    {requestData.statusSubtitle}
                  </p>
                </div>

                <div className="flex-1 w-full overflow-x-auto pb-1">
                  <div className="grid grid-cols-7 items-start relative min-w-[660px]">
                    <div className="absolute left-[7%] right-[7%] top-4 h-0.5 bg-slate-200 z-0">
                      <div
                        className="h-full bg-[#018AAE] transition-all duration-500 rounded-full"
                        style={{
                          width: `${((requestData.activeStep - 1) / (REQUEST_STEPS.length - 1)) * 100}%`
                        }}
                      />
                    </div>

                    {REQUEST_STEPS.map((s) => {
                      const Icon = s.Icon;
                      const isDone = requestData.activeStep >= s.id;
                      const ts = requestData.timestamps?.[s.id];

                      return (
                        <div
                          key={s.id}
                          className="relative z-10 flex flex-col items-center text-center px-1"
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                              isDone
                                ? 'bg-[#018AAE] text-white shadow-xs ring-4 ring-white'
                                : 'bg-slate-100 border border-slate-300 text-slate-400 ring-4 ring-white'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span
                            className={`text-[11px] mt-1.5 leading-tight whitespace-pre-line font-bold ${
                              isDone ? 'text-[#0B2545]' : 'text-slate-500'
                            }`}
                          >
                            {s.title}
                          </span>
                          {isDone && ts && (
                            <div className="mt-1 text-[10px] text-slate-500 leading-tight">
                              <div>{ts.date}</div>
                              <div>{ts.time}</div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* 4. BOTTOM 3-COLUMN SUMMARY CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-black text-[#0B2545]">
                  <Info className="w-4 h-4 text-[#018AAE]" />
                  <span>Request Details</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="grid grid-cols-[95px_10px_1fr] items-baseline">
                    <span className="text-slate-600 font-medium">Patient Name</span>
                    <span className="text-slate-400 font-bold">:</span>
                    <span className="font-bold text-[#0B2545]">{requestData.patientName}</span>
                  </div>
                  <div className="grid grid-cols-[95px_10px_1fr] items-baseline">
                    <span className="text-slate-600 font-medium">Blood Group</span>
                    <span className="text-slate-400 font-bold">:</span>
                    <span className="font-bold text-[#0B2545]">{requestData.bloodGroup}</span>
                  </div>
                  <div className="grid grid-cols-[95px_10px_1fr] items-baseline">
                    <span className="text-slate-600 font-medium">Required Units</span>
                    <span className="text-slate-400 font-bold">:</span>
                    <span className="font-bold text-[#0B2545]">{requestData.requiredUnits}</span>
                  </div>
                  <div className="grid grid-cols-[95px_10px_1fr] items-baseline">
                    <span className="text-slate-600 font-medium">Required Date</span>
                    <span className="text-slate-400 font-bold">:</span>
                    <span className="font-bold text-[#0B2545]">{requestData.requiredDate}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-black text-[#0B2545]">
                  <Building2 className="w-4 h-4 text-[#018AAE]" />
                  <span>Hospital Information</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="grid grid-cols-[95px_10px_1fr] items-baseline">
                    <span className="text-slate-600 font-medium">Hospital Name</span>
                    <span className="text-slate-400 font-bold">:</span>
                    <span className="font-bold text-[#0B2545]">{requestData.hospitalName}</span>
                  </div>
                  <div className="grid grid-cols-[95px_10px_1fr] items-baseline">
                    <span className="text-slate-600 font-medium">Department</span>
                    <span className="text-slate-400 font-bold">:</span>
                    <span className="font-bold text-[#0B2545]">{requestData.department}</span>
                  </div>
                  <div className="grid grid-cols-[95px_10px_1fr] items-baseline">
                    <span className="text-slate-600 font-medium">Doctor Name</span>
                    <span className="text-slate-400 font-bold">:</span>
                    <span className="font-bold text-[#0B2545]">{requestData.doctorName}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-black text-[#0B2545]">
                    <PhoneCall className="w-4 h-4 text-[#018AAE]" />
                    <span>Need Help?</span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    For any queries, please contact our Blood Bank Department.
                  </p>
                </div>

                <div>
                  <a
                    href="tel:7982897603"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#018AAE] hover:bg-[#007595] text-white text-xs sm:text-sm font-black shadow-xs transition-all"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>+91 7982897603</span>
                  </a>
                </div>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default BloodTrackPage;
