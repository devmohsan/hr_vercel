'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Calendar,
  Clock,
  Trash2,
  Plus,
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '@/lib/axios';

interface SlotPayload {
  date: string;
  start_time: string;
  end_time: string;
}

export default function BulkCreateSlotsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [jobInfo, setJobInfo] = useState<any>(null);
  const [slotType, setSlotType] = useState('assessment');
  const [slots, setSlots] = useState<SlotPayload[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form State for individual slot entry
  const [currentSlot, setCurrentSlot] = useState<SlotPayload>({
    date: '',
    start_time: '',
    end_time: ''
  });

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await axiosInstance.get(`/jobs/${id}`);
        if (res.data.success) setJobInfo(res.data.data);
      } catch (err) {
        console.error("Failed to fetch job context", err);
      }
    };
    fetchJob();
  }, [id]);

  const addSlotToList = () => {
    if (!currentSlot.date || !currentSlot.start_time || !currentSlot.end_time) {
      setError("Please define all time parameters for this slot.");
      return;
    }

    // Add seconds if not present
    const formatTime = (time: string) => time.length === 5 ? `${time}:00` : time;

    setSlots(prev => [...prev, {
      ...currentSlot,
      start_time: formatTime(currentSlot.start_time),
      end_time: formatTime(currentSlot.end_time)
    }]);

    setCurrentSlot(prev => ({ ...prev, start_time: '', end_time: '' }));
    setError(null);
  };

  const removeSlot = (index: number) => {
    setSlots(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (slots.length === 0) {
      setError("No slots defined. Add at least one interview window.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const payload = {
        job_id: id,
        slot_type: slotType,
        slots: slots
      };

      const response = await axiosInstance.post('/job-slots/bulk-create', payload);

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push(`/dashboard/recruitment/${id}/slots`);
        }, 2000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to commit slots to the database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-gray-50/50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 py-10 shadow-sm relative z-20 mb-10">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => router.back()}
              className="p-3 hover:bg-gray-50 rounded-2xl transition-all border border-gray-100 shadow-sm active:scale-95"
            >
              <ChevronLeft size={20} className="text-gray-900" />
            </button>
            <div>
              <h1 className="text-xl font-black text-gray-900 tracking-tight uppercase italic">Bulk Slot Configuration</h1>
              <p className="text-[10px] font-black text-primary-blue uppercase tracking-widest leading-none mt-1">
                {jobInfo?.role_title || 'Position Matrix'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

          {/* Left: Slot Builder Form */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/20">
              <div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-50">
                <div className="w-12 h-12 bg-primary-blue/5 rounded-2xl flex items-center justify-center text-primary-blue">
                  <Calendar size={24} />
                </div>
                <h2 className="text-sm font-black text-gray-900 tracking-tight uppercase italic">Define Windows</h2>
              </div>

              <div className="space-y-6">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Slot Category</label>
                  <select
                    value={slotType}
                    onChange={(e) => setSlotType(e.target.value)}
                    className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-4 text-[11px] font-black text-gray-900 outline-none focus:bg-white focus:border-primary-blue/30 transition-all appearance-none cursor-pointer"
                  >
                    <option value="assessment">Assessment</option>
                    <option value="interview">Interview</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Interview Date</label>
                  <input
                    type="date"
                    value={currentSlot.date}
                    onChange={(e) => setCurrentSlot(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-4 text-[11px] font-black text-gray-900 outline-none focus:bg-white focus:border-primary-blue/30 transition-all shadow-inner"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Start Time</label>
                    <input
                      type="time"
                      value={currentSlot.start_time}
                      onChange={(e) => setCurrentSlot(prev => ({ ...prev, start_time: e.target.value }))}
                      className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-4 text-[11px] font-black text-gray-900 outline-none focus:bg-white focus:border-primary-blue/30 transition-all shadow-inner"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">End Time</label>
                    <input
                      type="time"
                      value={currentSlot.end_time}
                      onChange={(e) => setCurrentSlot(prev => ({ ...prev, end_time: e.target.value }))}
                      className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-4 text-[11px] font-black text-gray-900 outline-none focus:bg-white focus:border-primary-blue/30 transition-all shadow-inner"
                    />
                  </div>
                </div>

                <button
                  onClick={addSlotToList}
                  className="w-full mt-4 bg-gray-900 text-white py-5 rounded-[2rem] font-black uppercase tracking-widest text-[10px] hover:bg-primary-blue transition-all flex items-center justify-center gap-3 active:scale-95"
                >
                  Append Window
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="bg-gray-900 text-white p-8 rounded-[3rem] shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-blue/20 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary-blue/40 transition-colors"></div>

              <div className="space-y-2 relative z-10 mb-8">
                <h3 className="text-xl font-black italic tracking-tight uppercase">Batch Review</h3>
                <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Total slots staged: {slots.length}</p>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-[10px] font-black uppercase tracking-wider mb-6"
                  >
                    <AlertCircle size={14} className="shrink-0" />
                    {error}
                  </motion.div>
                )}
                {success && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="flex items-center gap-3 p-4 bg-success-green/10 border border-success-green/20 rounded-2xl text-success-green text-[10px] font-black uppercase tracking-wider mb-6"
                  >
                    <CheckCircle2 size={14} className="shrink-0" />
                    Slots Created Successfully!
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting || success || slots.length === 0}
                className="w-full bg-primary-blue text-white py-5 rounded-[2.5rem] font-black uppercase tracking-widest text-[10px] hover:bg-white hover:text-gray-900 transition-all shadow-xl shadow-primary-blue/20 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="animate-spin" size={16} />
                    Commiting Data...
                  </>
                ) : (
                  <>
                    Create Slots
                    <Layers size={16} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Staged Slots Matrix */}
          <div className="lg:col-span-7">
            <div className="bg-white/50 backdrop-blur-xl border border-white p-2 rounded-[3.5rem] shadow-sm">
              <div className="p-8 pb-4">
                <h3 className="text-[11px] font-black text-gray-900 uppercase tracking-[0.3em]">STAGED INTERVIEW SLOTS</h3>
              </div>

              <div className="space-y-4 max-h-[700px] overflow-y-auto p-4 pr-1 no-scrollbar">
                <AnimatePresence mode="popLayout">
                  {slots.length > 0 ? (
                    slots.map((slot, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center justify-between group hover:shadow-xl hover:border-primary-blue/10 transition-all"
                      >
                        <div className="flex items-center gap-6">
                          <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-primary-blue/5 group-hover:text-primary-blue transition-all">
                            <Clock size={20} />
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <p className="text-sm font-black text-gray-900">{slot.date}</p>
                              <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                              <span className="text-[10px] font-black text-primary-blue uppercase tracking-widest">{slotType}</span>
                            </div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                              {slot.start_time} <span className="mx-1 opacity-40">—</span> {slot.end_time}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => removeSlot(i)}
                          className="p-4 rounded-2xl text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all active:scale-90"
                        >
                          <Trash2 size={18} />
                        </button>
                      </motion.div>
                    ))
                  ) : (
                    <div className="py-20 text-center opacity-30">
                      <Layers size={48} className="mx-auto mb-4" />
                      <p className="text-[10px] font-black uppercase tracking-widest">Queue is currently empty</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
