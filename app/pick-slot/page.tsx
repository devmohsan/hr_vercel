'use client';

import { useState, useEffect, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Loader2,
  Briefcase,
  AlertCircle,
  ChevronRight,
  ArrowRight,
  Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import ReCAPTCHA from 'react-google-recaptcha';

// Assuming base URL for public APIs
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

function PickSlotContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const jobId = searchParams.get('job_id');
  const appId = searchParams.get('app_id');
  const slotType = searchParams.get('type') || 'assessment';

  const [loading, setLoading] = useState(true);
  const [jobInfo, setJobInfo] = useState<any>(null);
  const [slots, setSlots] = useState<any[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  useEffect(() => {
    if (!jobId) {
      setError("Invalid link. Job reference is missing.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const [jobRes, slotsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/jobs/ById/${jobId}`),
          axios.get(`${API_BASE_URL}/job-slots/available/${jobId}/${slotType}`)
        ]);

        if (jobRes.data.success) setJobInfo(jobRes.data.data);
        if (slotsRes.data.success) {
          setSlots(slotsRes.data.data || []);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load scheduling matrix.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [jobId, slotType]);

  const handleBooking = async () => {
    if (!selectedSlotId || !appId) return;
    if (!captchaToken) {
      setError('Please complete the reCAPTCHA verification before booking.');
      return;
    }

    setIsBooking(true);
    setError(null);
    try {
      const response = await axios.post(`${API_BASE_URL}/job-slots/book`, {
        slot_id: selectedSlotId,
        application_id: appId,
        captcha_token: captchaToken
      });

      if (response.data.success) {
        setBooked(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "This slot was just booked by someone else.");
      recaptchaRef.current?.reset();
      setCaptchaToken(null);
    } finally {
      setIsBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-primary-blue" size={32} />
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Synching Schedule...</p>
        </div>
      </div>
    );
  }

  if (booked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-16 rounded-[4rem] border border-gray-100 shadow-2xl max-w-lg w-full"
        >
          <div className="w-24 h-24 bg-success-green/10 text-success-green rounded-full flex items-center justify-center mx-auto mb-10 shadow-xl shadow-success-green/10">
            <CheckCircle2 size={48} />
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-4">Confirmed!</h1>
          <p className="text-gray-500 font-medium leading-relaxed uppercase text-xs tracking-wide">
            Your {slotType} has been scheduled successfully. You can close this window now.
          </p>
        </motion.div>
      </div>
    );
  }

  const groupedSlots = slots.reduce((acc: any, slot: any) => {
    const date = new Date(slot.slot_date).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
    if (!acc[date]) acc[date] = [];
    acc[date].push(slot);
    return acc;
  }, {});

  const formatTime = (timeStr: string) => {
    if (!timeStr) return '';
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      <div className="bg-white border-b border-gray-100 py-12 mb-12 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">{jobInfo?.role_title || 'Interview Matrix'}</h1>
          <p className="text-gray-400 font-bold text-xs mt-3 uppercase tracking-widest opacity-60">Pick your preferred slot for the assessment</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6">
        <div className="space-y-12">
          {Object.keys(groupedSlots).length > 0 ? (
            Object.keys(groupedSlots).map((date, idx) => (
              <div key={idx} className="space-y-6">
                <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.3em] flex items-center gap-3 ml-2">
                  {date}
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {groupedSlots[date].map((slot: any) => (
                    <button
                      key={slot.id}
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`p-6 rounded-[2rem] border transition-all flex flex-col items-center gap-2 ${selectedSlotId === slot.id
                          ? 'bg-gray-900 text-white border-gray-900 shadow-2xl scale-105'
                          : 'bg-white border-gray-100 text-gray-900 hover:border-primary-blue/30'
                        }`}
                    >
                      <Clock size={16} />
                      <span className="text-xs font-black uppercase tracking-widest">{formatTime(slot.start_time)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-20 bg-white rounded-[3rem] border border-dashed border-gray-200">
              <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest">No slots currently available.</p>
            </div>
          )}
        </div>

        {selectedSlotId && (
          <div className="fixed bottom-0 left-0 right-0 px-6 pb-6 pt-4 z-50 bg-gradient-to-t from-gray-100/80 to-transparent">
            <div className="max-w-2xl mx-auto bg-white border border-gray-100 rounded-[2.5rem] shadow-2xl p-6 flex flex-col items-center gap-4">
              <div className="flex items-center gap-2">
                <Shield size={13} className="text-green-500" />
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Verify you're human before booking</p>
              </div>
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
                onChange={(token) => setCaptchaToken(token)}
                onExpired={() => setCaptchaToken(null)}
              />
              <button
                onClick={handleBooking}
                disabled={isBooking || !captchaToken}
                className="w-full bg-primary-blue text-white px-8 py-4 rounded-3xl font-black uppercase tracking-widest text-[10px] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isBooking ? (
                  <><Loader2 size={14} className="animate-spin" /> Finalizing...</>
                ) : (
                  <>Book Appointment</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PickSlotPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PickSlotContent />
    </Suspense>
  );
}
