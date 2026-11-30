import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Droplets,
  Search,
  ShieldCheck,
  ArrowRight,
  Loader2,
  HeartHandshake,
  Filter
} from 'lucide-react';
import api from '../../services/api';
import { submitEnquiry } from '../../lib/api';
import toast from 'react-hot-toast';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const COMPONENTS = [
  'Whole Blood',
  'Packed Red Blood Cells',
  'Platelets',
  'Fresh Frozen Plasma',
  'Cryoprecipitate'
];

export const BloodAvailabilityPage = () => {
  const [searchParams] = useSearchParams();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [group, setGroup] = useState(searchParams.get('group') || '');
  const [component, setComponent] = useState('');
  const [enquiry, setEnquiry] = useState({ name: '', phone: '' });
  const [sending, setSending] = useState(false);

  const fetchInventory = async (filters = {}) => {
    setLoading(true);
    try {
      const params = {};
      if (filters.group) params.bloodGroup = filters.group;
      if (filters.component) params.component = filters.component;
      const res = await api.get('/blood-bank/inventory', { params });
      if (res.data.success) setInventory(res.data.data);
    } catch {
      toast.error('Could not load live availability');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory({ group: searchParams.get('group') || '' });
  }, []);

  const handleEnquiry = async (e) => {
    e.preventDefault();
    if (!enquiry.name || !enquiry.phone) {
      toast.error('Enter your name and phone');
      return;
    }
    setSending(true);
    try {
      await submitEnquiry({
        fullName: enquiry.name,
        phone: enquiry.phone,
        type: 'blood_availability_enquiry',
        message: `Availability enquiry for ${group || 'any group'} ${component || 'any component'} blood.`
      });
      toast.success('Availability enquiry submitted. Our team will call you.');
      setEnquiry({ name: '', phone: '' });
    } catch {
      toast.error('Failed to submit enquiry');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0FBFC] space-y-6 pb-16 w-full max-w-full overflow-x-clip min-w-0">
      {/* 1. HERO HEADER SECTION */}
      <section className="relative bg-gradient-to-r from-[#E0F8FC] via-[#F0FBFC] to-[#E9F9FC] border-b border-teal-100/70 py-8 sm:py-10 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-6xl mx-auto space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#018AAE]/10 border border-[#018AAE]/20 text-[#018AAE] text-xs font-bold uppercase tracking-wider">
            <Droplets className="w-3.5 h-3.5" />
            <span>Live Availability</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-[#0B2545] tracking-tight">
            Blood &amp; Component Availability
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Real-time stock drawn from the hospital blood bank inventory. No patient or donor details are shown publicly.
          </p>
        </div>
      </section>

      {/* 2. MAIN CONTENT */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* UNIFIED FILTER + SCROLLABLE 2-COL INVENTORY CARD */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT SIDEBAR: FILTER AVAILABILITY */}
            <div className="lg:col-span-4 p-5 sm:p-6 lg:border-r lg:border-slate-100 space-y-4">
              <div className="flex items-center gap-2 text-base font-black text-[#0B2545]">
                <Filter className="w-4 h-4 text-[#018AAE]" />
                <span>Filter Availability</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Blood Group</label>
                <select
                  value={group}
                  onChange={(e) => setGroup(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#018AAE] focus:outline-hidden"
                >
                  <option value="">All Blood Groups</option>
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Component</label>
                <select
                  value={component}
                  onChange={(e) => setComponent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-800 focus:border-[#018AAE] focus:outline-hidden"
                >
                  <option value="">All Components</option>
                  {COMPONENTS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => fetchInventory({ group, component })}
                className="w-full py-3 rounded-xl bg-[#018AAE] hover:bg-[#007595] text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Check Availability</span>
              </button>
            </div>

            {/* RIGHT PANEL: SCROLLABLE 2-COL INVENTORY GRID */}
            <div className="lg:col-span-8 p-4 sm:p-5 bg-[#F8FCFD]">
              {loading ? (
                <div className="flex items-center justify-center gap-2 py-24 text-slate-500 text-sm font-medium">
                  <Loader2 className="w-5 h-5 animate-spin text-[#018AAE]" />
                  <span>Loading inventory…</span>
                </div>
              ) : inventory.length === 0 ? (
                <div className="py-20 text-center text-sm text-slate-500 font-medium bg-white rounded-2xl border border-slate-200/80">
                  No matching stock available.
                </div>
              ) : (
                <div className="max-h-[430px] overflow-y-auto pr-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {inventory.map((item, i) => (
                      <div
                        key={i}
                        className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center font-black text-sm">
                            {item.bloodGroup}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide ${
                              item.status === 'Critical' || item.status === 'Expired'
                                ? 'bg-rose-50 text-rose-700'
                                : item.status === 'Low Stock'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <div className="text-sm font-black text-[#0B2545]">{item.component}</div>
                        <div className="text-2xl font-black text-[#018AAE] leading-none">
                          {item.unitsAvailable}{' '}
                          <span className="text-xs font-medium text-slate-500">units</span>
                        </div>
                        <div className="text-xs text-slate-500 font-medium">
                          ₹{item.pricePerUnit || 1200} / unit
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SUBMIT AN AVAILABILITY ENQUIRY CARD */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-3.5">
          <div className="flex items-center gap-2 text-[#0B2545] font-black text-sm sm:text-base">
            <ShieldCheck className="w-4 h-4 text-[#018AAE]" />
            <span>Submit an Availability Enquiry</span>
          </div>
          <p className="text-xs text-slate-600 font-medium">
            Can&apos;t find your requirement? Leave your contact and our blood bank desk will call you with the latest stock status.
          </p>
          <form onSubmit={handleEnquiry} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              value={enquiry.name}
              onChange={(e) => setEnquiry({ ...enquiry, name: e.target.value })}
              placeholder="Your name"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:border-[#018AAE] focus:outline-hidden"
            />
            <input
              value={enquiry.phone}
              onChange={(e) => setEnquiry({ ...enquiry, phone: e.target.value })}
              placeholder="Mobile number"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:border-[#018AAE] focus:outline-hidden"
            />
            <button
              type="submit"
              disabled={sending}
              className="py-2.5 px-4 rounded-xl bg-[#0B2545] hover:bg-[#071930] text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
              <span>Submit Enquiry</span>
            </button>
          </form>
          <div className="flex flex-wrap items-center gap-5 pt-1 text-xs">
            <Link
              to="/blood-bank/donate"
              className="inline-flex items-center gap-1.5 font-bold text-[#018AAE] hover:underline"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Want to donate instead?</span>
            </Link>
            <Link
              to="/blood-bank/request"
              className="inline-flex items-center gap-1.5 font-bold text-rose-600 hover:underline"
            >
              <Droplets className="w-4 h-4" />
              <span>Raise a blood request</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BloodAvailabilityPage;
