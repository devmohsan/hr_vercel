'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  BrainCircuit,
  Calendar,
  Clock,
  Send,
  Loader2,
  CheckCircle2,
  Video,
  Timer,
  ChevronLeft,
  MessageSquare,
  ShieldCheck,
  Zap,
  Lock,
  ArrowRight,
  Info,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '@/lib/axios';
import ReCAPTCHA from 'react-google-recaptcha';

export default function InterviewQuestionsPage() {
  const { id } = useParams();
  const router = useRouter();
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const [loading, setLoading] = useState(true);
  const [interview, setInterview] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/interviews/public/${id}`);
        if (response.data.success) {
          const data = response.data.data;
          setInterview(data);
          if (data.has_submitted) setSubmitted(true);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Interview details could not be loaded.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchInterview();
  }, [id]);

  useEffect(() => {
    if (!interview?.start_time) return;

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const target = new Date(interview.start_time).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft('LIVE');
        clearInterval(timer);
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeLeft(`${hours}h ${mins}m left`);
    }, 60000);

    return () => clearInterval(timer);
  }, [interview]);

  const onCaptchaChange = (token: string | null) => {
    setCaptchaToken(token);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interview?.custom_questions) return;

    if (!captchaToken) {
      alert("Please complete the recaptcha.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await axiosInstance.post(`/interviews/public/${id}/answers`, {
        answers: Object.entries(answers).map(([question, answer]) => ({
          question,
          answer
        })),
        captcha_token: captchaToken
      });

      if (response.data.success) {
        setSubmitted(true);
        // The API returns join_url directly in the response
        if (response.data.join_url) {
          setInterview((prev: any) => ({
            ...prev,
            join_url: response.data.join_url,
            has_submitted: true
          }));
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to submit answers.");
      recaptchaRef.current?.reset();
      setCaptchaToken(null);
    } finally {
      setSubmitting(false);
    }
  };

  const progress = interview?.custom_questions?.length
    ? Math.round((Object.values(answers).filter(v => v.trim().length > 0).length / interview.custom_questions.length) * 100)
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-primary-blue" size={48} />
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white p-12 rounded-[3.5rem] shadow-2xl border border-gray-100">
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-8 border border-red-100">
            <ShieldCheck size={40} />
          </div>
          <h2 className="text-xl font-black text-gray-900 tracking-tight mb-4 uppercase">Error</h2>
          <p className="text-gray-400 text-[11px] font-black uppercase tracking-widest mb-10 leading-relaxed">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-primary-blue transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-white p-12 md:p-16 rounded-[4rem] shadow-2xl border border-gray-100 text-center relative overflow-hidden"
        >
          <div className="w-24 h-24 bg-success-green/10 text-success-green rounded-full flex items-center justify-center mx-auto mb-10 border border-success-green/20">
            <CheckCircle2 size={48} />
          </div>

          <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-4 uppercase">Answers Submitted</h2>
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-12 max-w-sm mx-auto leading-relaxed">
            Your answers for <span className="text-primary-blue underline underline-offset-4">{interview?.topic}</span> have been received.
          </p>

          {interview?.join_url ? (
            <div className="space-y-6">
              <div className="p-6 bg-primary-blue/5 border border-primary-blue/10 rounded-3xl text-left">
                <div className="flex items-center gap-3 mb-2">
                  <Video size={16} className="text-primary-blue" />
                  <span className="text-[10px] font-black text-primary-blue uppercase tracking-[0.2em]">Interview Link</span>
                </div>
                <p className="text-xs text-gray-600 font-bold leading-relaxed italic">You can now join the interview room using the button below.</p>
              </div>
              <button
                onClick={() => window.open(interview.join_url, '_blank')}
                className="w-full bg-primary-blue text-white py-6 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-gray-900 transition-all shadow-xl shadow-primary-blue/20 flex items-center justify-center gap-3 active:scale-95"
              >
                Join Interview
                <ArrowRight size={18} />
              </button>
            </div>
          ) : (
            <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100">
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 text-center">Waiting for Approval</p>
              <p className="text-[9px] font-bold text-gray-400 text-center uppercase">Your interview link will be visible here once reviewed.</p>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col items-center pb-32">
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-100 z-[100]">
        <motion.div
          className="h-full bg-primary-blue shadow-[0_0_10px_rgba(59,130,246,0.5)]"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
        />
      </div>

      {/* Simplified Header */}
      <div className="w-full bg-white border-b border-gray-100 py-16 md:py-20 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-blue/[0.03] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
        <div className="max-w-5xl mx-auto px-6 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-10">
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 bg-primary-blue/10 text-primary-blue rounded-lg text-[10px] font-black uppercase tracking-[0.2em] border border-primary-blue/20 flex items-center gap-2">
                <Zap size={10} className="fill-primary-blue" />
                Interview Screening
              </div>
              {timeLeft && (
                <div className="px-3 py-1 bg-gray-900 text-white rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-gray-200">
                  <Timer size={10} />
                  {timeLeft}
                </div>
              )}
            </div>
            <div>
              {/* <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 italic">Candidate Preparation</p> */}
              <h1 className="text-4xl md:text-5xl lg:text-7xl font-black text-gray-900 tracking-tighter uppercase italic leading-[0.85]">
                {interview?.topic}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-8 pt-2">
              <HeaderMeta icon={<Calendar size={14} />} label="Date" value={new Date(interview?.start_time).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} />
              <HeaderMeta icon={<Clock size={14} />} label="Start Time" value={new Date(interview?.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })} />
              <HeaderMeta icon={<Timer size={14} />} label="Duration" value={`${interview?.duration} Mins`} />
            </div>
          </div>

          <div className="w-24 h-24 md:w-40 md:h-40 bg-gray-50 rounded-[2.5rem] md:rounded-[3.5rem] border border-gray-100 flex items-center justify-center relative shadow-inner group overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-blue/[0.02] to-transparent" />
            <BrainCircuit size={48} className="text-primary-blue/30 md:size-16 group-hover:scale-110 transition-transform duration-700 relative z-10" />
          </div>
        </div>
      </div>

      <div className="max-w-3xl w-full mx-auto px-6 -mt-10 md:-mt-14 relative z-20">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-white p-8 md:p-16 rounded-[3.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)] border border-gray-100 relative overflow-hidden">
            <div className="flex items-center gap-5 mb-16 relative">
              <div className="w-14 h-14 bg-gray-900 text-white rounded-[1.25rem] flex items-center justify-center shadow-2xl">
                <MessageSquare size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-black uppercase italic tracking-tight text-gray-900 leading-none">Interview Questions</h2>
                <p className="text-[10px] font-black text-primary-blue uppercase tracking-widest mt-1.5 flex items-center gap-2">
                  <Info size={10} />
                  Please answer these questions before the interview
                </p>
              </div>
            </div>

            <div className="space-y-16">
              {interview?.custom_questions?.map((question: string, index: number) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="space-y-6"
                >
                  <div className="flex items-start gap-5">
                    <span className="shrink-0 w-10 h-10 md:w-12 md:h-12 bg-gray-50 text-gray-900 border border-gray-100 rounded-2xl flex items-center justify-center text-xs font-black shadow-sm group-hover:bg-gray-900 group-hover:text-white transition-colors">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <label className="text-base md:text-lg font-black text-gray-800 leading-snug pt-2 uppercase tracking-tight">
                      {question}
                    </label>
                  </div>
                  <div className="relative group">
                    <textarea
                      required
                      value={answers[question] || ''}
                      onChange={(e) => setAnswers({ ...answers, [question]: e.target.value })}
                      rows={5}
                      placeholder="Type your answer here..."
                      className="w-full bg-gray-50 border-2 border-transparent rounded-[2rem] p-8 text-sm md:text-base font-bold text-gray-900 focus:bg-white focus:border-primary-blue/20 outline-none transition-all resize-none shadow-sm placeholder:text-gray-300"
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* reCAPTCHA Section */}
            <div className="mt-20 flex flex-col items-center gap-4 pt-16 border-t border-gray-50">
              <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest">Security Check</p>
              <div className="scale-90 md:scale-100">
                <ReCAPTCHA
                  ref={recaptchaRef}
                  sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "YOUR_GC_SITE_KEY"}
                  onChange={onCaptchaChange}
                  className="rounded-[1.25rem] overflow-hidden border border-gray-100 shadow-xl shadow-gray-100"
                />
              </div>
            </div>
          </div>

          <div className="px-4">
            <button
              type="submit"
              disabled={submitting || !captchaToken}
              className="w-full bg-gray-900 text-white py-6 md:py-10 rounded-[2.5rem] font-black uppercase tracking-[0.3em] text-xs md:text-sm hover:bg-primary-blue transition-all duration-700 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] flex items-center justify-center gap-4 active:scale-[0.98] disabled:opacity-50 group"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Submitting Answers...
                </>
              ) : (
                <>
                  Submit Answers
                  <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform duration-500" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function HeaderMeta({ icon, label, value }: any) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 text-primary-blue/60 group">
        <span>{icon}</span>
        <span className="text-[9px] font-black uppercase tracking-[0.2em]">{label}</span>
      </div>
      <p className="text-sm font-black text-gray-900 uppercase tracking-tight">{value}</p>
    </div>
  );
}
