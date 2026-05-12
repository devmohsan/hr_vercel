'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Calendar,
  ChevronLeft,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  Loader2,
  User,
  Mail,
  ArrowRight,
  TrendingUp,
  Monitor,
  Plus,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '@/lib/axios';
import Link from 'next/link';

export default function JobSlotsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [jobInfo, setJobInfo] = useState<any>(null);
  const [slots, setSlots] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Parallel fetch for job title and its slots
      const [jobRes, slotsRes] = await Promise.all([
        axiosInstance.get(`/jobs/${id}`),
        axiosInstance.get(`/job-slots/admin/job-slots/${id}`)
      ]);

      // console.log(slotsRes.data);
      if (jobRes.data.success) {
        setJobInfo(jobRes.data.data);
      }

      if (slotsRes.data.success) {
        setSlots(slotsRes.data.data || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to sync with slot.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const bookedCount = slots.filter(s => s.application_id).length;
  const availableCount = slots.length - bookedCount;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50/50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-primary-blue" size={48} />
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Synching time Slots...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 bg-gray-50/30">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-100 py-10 shadow-sm sticky top-0 z-30 mb-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <button
              onClick={() => router.back()}
              className="p-3 bg-gray-50 hover:bg-white rounded-2xl transition-all border border-gray-100 hover:shadow-lg active:scale-90"
            >
              <ChevronLeft size={22} className="text-gray-900" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-gray-900 tracking-tight uppercase italic">{jobInfo?.role_title || 'Position Matrix'}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="text-[10px] font-black text-primary-blue uppercase tracking-widest">Available Interview Slots</span>
                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                {/* <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Job Protocol ID: #{id}</span> */}
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="bg-success-green/5 border border-success-green/10 px-4 py-2 rounded-xl text-center">
              <p className="text-[8px] font-black text-success-green uppercase tracking-widest">Available</p>
              <p className="text-xl font-black text-gray-900">{availableCount}</p>
            </div>
            <div className="bg-primary-blue/5 border border-primary-blue/10 px-4 py-2 rounded-xl text-center">
              <p className="text-[8px] font-black text-primary-blue uppercase tracking-widest">Booked</p>
              <p className="text-xl font-black text-gray-900">{bookedCount}</p>
            </div>
            <Link
              href={`/dashboard/recruitment/${id}/slots/create`}
              className="h-full bg-gray-900 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-primary-blue transition-all shadow-xl shadow-gray-900/10 flex items-center gap-2 active:scale-95"
            >
              <Plus size={16} />
              Create Slots
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        {error && (
          <div className="bg-red-50 border border-red-100 p-8 rounded-3xl flex items-center gap-6 text-red-600 mb-10 shadow-sm">
            <XCircle size={32} />
            <div>
              <h3 className="font-black uppercase tracking-widest text-sm">System Error</h3>
              <p className="font-bold text-xs mt-1">{error}</p>
            </div>
            <button
              onClick={fetchData}
              className="ml-auto px-6 py-2 bg-red-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest active:scale-95"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {slots.length > 0 ? (
              slots.map((slot, index) => (
                <SlotCard key={slot.id} slot={slot} index={index} />
              ))
            ) : (
              <div className="col-span-full py-32 bg-white rounded-[3rem] border border-dashed border-gray-200 text-center">
                <Calendar size={64} className="text-gray-100 mx-auto mb-6" />
                <h3 className="text-xl font-black text-gray-900 uppercase">No Slots Scheduled</h3>
                <p className="text-gray-400 font-medium text-xs mt-2 uppercase tracking-widest opacity-60">Wait for automated scheduling to initiate</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function SlotCard({ slot, index }: { slot: any, index: number }) {
  const isBooked = !!slot.application_id;

  // Formatting time from HH:mm:ss to 12h format
  const formatTime = (timeStr: string) => {
    if (!timeStr) return '--:--';
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`group relative bg-white border border-gray-100 p-7 rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden ${isBooked ? 'hover:border-primary-blue/30' : 'hover:border-success-green/30'}`}
    >
      <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-10 -mr-16 -mt-16 transition-all duration-500 group-hover:opacity-20 ${isBooked ? 'bg-primary-blue' : 'bg-success-green'}`}></div>

      <div className="relative z-10 flex flex-col h-full">
        {/* Slot Time */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-50">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-gray-400 group-hover:text-primary-blue transition-colors">
              <Calendar size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Time Slot</span>
            </div>
            <h4 className="text-xl font-black text-gray-900 tracking-tight">
              {new Date(slot.slot_date).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
            </h4>
          </div>
          <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all ${isBooked ? 'bg-primary-blue/5 text-primary-blue border-primary-blue/10' : 'bg-success-green/5 text-success-green border-success-green/10'
            }`}>
            {isBooked ? 'Booked' : 'Available'}
          </div>
        </div>

        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-primary-blue/5 group-hover:text-primary-blue transition-all">
            <Clock size={22} />
          </div>
          <div>
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5 leading-none">Time Schedule</p>
            <p className="text-base font-black text-gray-900">
              {formatTime(slot.start_time)} <span className="mx-1 text-gray-300 opacity-50">—</span> {formatTime(slot.end_time)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-10">
          <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
            <Layers size={20} />
          </div>
          <div>
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5 leading-none">Type</p>
            <p className="text-base font-black text-gray-900 uppercase tracking-tight text-[11px]">{slot.slot_type || 'Uncategorized'}</p>
          </div>
        </div>

        {/* Candidate Info if Booked */}
        <div className="mt-auto">
          {isBooked ? (
            <div className="bg-gray-50 rounded-3xl p-5 border border-gray-100 group-hover:bg-primary-blue/5 group-hover:border-primary-blue/10 transition-all">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white shadow-sm rounded-xl flex items-center justify-center text-primary-blue font-black text-sm">
                  {slot.candidate_name?.charAt(0) || <User size={18} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[8px] font-black text-primary-blue uppercase tracking-[0.2em] mb-0.5">Applicant Assigned</p>
                  <p className="text-xs font-black text-gray-900 truncate uppercase tracking-tight">{slot.candidate_name || 'Candidate'}</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200/50 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-gray-400">
                  <Mail size={12} />
                  <span className="text-[9px] font-bold truncate max-w-[120px]">{slot.candidate_email || 'No email synced'}</span>
                </div>
                <Link
                  href={`/dashboard/recruitment/${slot.job_id}/applications/${slot.application_id}`}
                  className="w-8 h-8 bg-white shadow-sm rounded-lg flex items-center justify-center text-gray-400 hover:text-primary-blue hover:shadow-lg transition-all active:scale-90"
                >
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-6 border border-dashed border-gray-100 rounded-3xl opacity-40 group-hover:opacity-100 transition-opacity">
              <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-2">
                <Users size={18} />
              </div>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Waiting for booking...</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
