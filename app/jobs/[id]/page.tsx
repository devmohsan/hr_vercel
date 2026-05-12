'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Briefcase,
  MapPin,
  Clock,
  Award,
  DollarSign,
  CheckCircle2,
  ChevronLeft,
  Share2,
  Users,
  Timer,
  Shield,
  Zap,
  Loader2,
  ArrowRight,
  Target,
  BrainCircuit,
  Settings,
  Building2,
  Globe,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '@/lib/axios';
import Link from 'next/link';

export default function JobDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shareSuccess, setShareSuccess] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await axiosInstance.get(`/jobs/ById/${id}`);

        // console.log(response.data)
        if (response.data.success) {
          setJob(response.data.data);
        } else {
          setError("data not found.");
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "data not found.");
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: job.role_title,
          text: `Check out this job opportunity: ${job.role_title}`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 2000);
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <Loader2 className="animate-spin text-primary-blue" size={48} />
            <div className="absolute inset-0 blur-xl bg-primary-blue/20 rounded-full"></div>
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] animate-pulse">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6 shadow-lg"
        >
          <Shield size={32} />
        </motion.div>
        <h1 className="text-2xl font-black text-gray-900 mb-2 font-mono">CRITICAL ERROR</h1>
        <p className="text-gray-500 font-medium mb-8 max-w-xs">{error}</p>
        <button
          onClick={() => router.push('/dashboard/recruitment')}
          className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-primary-blue transition-all transform hover:scale-105 active:scale-95 shadow-xl"
        >
          Return to Hub
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Top Navigation - Enhanced Responsive */}
      <div className="sticky top-0 z-[60] bg-white/90 backdrop-blur-3xl border-b border-gray-100/50 py-3 px-4 sm:px-6 shadow-sm transition-all duration-500">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
            <button
              onClick={() => router.back()}
              className="p-2 sm:p-3 bg-white hover:bg-gray-100 border border-gray-200 rounded-xl sm:rounded-2xl text-gray-500 hover:text-primary-blue transition-all active:scale-95 shadow-sm flex-shrink-0"
              aria-label="Go back"
            >
              <ChevronLeft size={20} className="sm:w-6 sm:h-6" />
            </button>
            <div className="min-w-0 overflow-hidden">
              <h1 className="text-sm sm:text-base lg:text-xl font-black text-gray-900 truncate tracking-tight uppercase">{job.role_title}</h1>
              <div className="flex items-center gap-3 mt-1 sm:mt-1.5 opacity-60 overflow-hidden">
                <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-primary-blue">{job.company_name}</span>
                <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-gray-400 truncate">{job.location}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <Link
              href={`/jobs/${id}/apply`}
              className="px-5 sm:px-8 py-2.5 sm:py-3.5 bg-gray-900 text-white rounded-xl sm:rounded-[2rem] font-black uppercase tracking-[0.2em] text-[10px] sm:text-[11px] shadow-xl shadow-gray-900/10 hover:bg-primary-blue hover:shadow-primary-blue/30 transition-all flex items-center gap-2 sm:gap-3 active:scale-95"
            >
              <Zap size={14} className="sm:w-4 sm:h-4" />
              <span className="hidden xs:inline">Apply to Matrix</span>
              <span className="xs:hidden">Apply</span>
            </Link>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12">

          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-8 sm:space-y-12">

            {/* Role Introduction Header - Enhanced Responsive */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-4 sm:space-y-8"
            >
              <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                <span className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] border transition-all shadow-sm ${job.status === 'active'
                  ? 'bg-green-50 text-green-700 border-green-200 shadow-green-100/50'
                  : 'bg-gray-50 text-gray-500 border-gray-200'
                  }`}>
                  {job.status === 'active' ? 'Active Matrix' : 'Archived'}
                </span>
                <span className="px-4 sm:px-5 py-2 sm:py-2.5 bg-gray-900 text-white rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-gray-900/10">
                  {job.job_type || 'Full Time'}
                </span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-8xl font-black text-gray-900 leading-[1] tracking-tighter uppercase whitespace-pre-wrap">
                {job.role_title} <span className="text-primary-blue">.</span>
              </h1>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 pt-4">
                {[
                  { icon: MapPin, label: 'Location', value: job.location, color: 'text-primary-blue', bg: 'bg-primary-blue/5' },
                  { icon: DollarSign, label: 'Budget', value: job.budget ? `PKR ${job.budget}` : 'Negotiable', color: 'text-green-600', bg: 'bg-green-50' },
                  { icon: Clock, label: 'Work Mode', value: job.work_mode, color: 'text-orange-500', bg: 'bg-orange-50' }
                ].map((stat, i) => (
                  <div key={i} className="flex items-center gap-3 sm:gap-4 group">
                    <div className={`w-10 h-10 sm:w-14 sm:h-14 ${stat.bg} ${stat.color} rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform`}>
                      <stat.icon size={20} className="sm:w-6 sm:h-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none mb-1.5">{stat.label}</p>
                      <p className="text-xs sm:text-sm font-black text-gray-900 truncate uppercase tracking-tight">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Job Description Section - Enhanced */}
            {job.description && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-[3rem] p-6 sm:p-8 lg:p-10 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center mb-6 sm:mb-8">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-blue/5 text-primary-blue rounded-xl sm:rounded-2xl flex items-center justify-center">
                      <FileText size={20} className="sm:w-6 sm:h-6" />
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight uppercase tracking-widest">Job Description</h2>
                  </div>
                </div>
                <div className="text-gray-600 font-medium leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                  {job.description}
                </div>
              </motion.section>
            )}

            {/* Technical Skills Inventory - Enhanced */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-[3rem] p-6 sm:p-8 lg:p-10 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-4">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-blue/5 text-primary-blue rounded-xl sm:rounded-2xl flex items-center justify-center">
                    <Zap size={20} className="sm:w-6 sm:h-6" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight uppercase tracking-widest">Required Skills</h2>
                </div>
                <div className="h-[1px] flex-grow bg-gray-100 hidden sm:block" />
                <span className="text-[8px] sm:text-[9px] font-black text-gray-300 uppercase tracking-widest">Technical Assets</span>
              </div>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {job.skills?.map((skill: string, i: number) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                    className="group flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-2 sm:py-3 bg-gray-50 hover:bg-gray-900 hover:text-white rounded-xl sm:rounded-2xl border border-gray-100 transition-all cursor-default"
                  >
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-primary-blue group-hover:bg-white shadow-[0_0_8px_rgba(59,130,246,0.5)] group-hover:shadow-none" />
                    <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest">{skill}</span>
                  </motion.div>
                ))}
              </div>
            </motion.section>

            {/* About Company Section - Enhanced */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-[3rem] p-6 sm:p-8 lg:p-10 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-4">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-50 text-green-600 rounded-xl sm:rounded-2xl flex items-center justify-center">
                    <Building2 size={20} className="sm:w-6 sm:h-6" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight uppercase tracking-widest">About Company</h2>
                </div>
                <div className="h-[1px] flex-grow bg-gray-100 hidden sm:block" />
                {job.company_website && (
                  <a
                    href={job.company_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-blue hover:underline flex items-center gap-2 text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all hover:gap-3"
                  >
                    <Globe size={12} className="sm:w-3 sm:h-3" />
                    Official Website
                  </a>
                )}
              </div>

              <div className="space-y-5 sm:space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-50 rounded-2xl sm:rounded-3xl flex items-center justify-center border border-gray-100 overflow-hidden flex-shrink-0">
                    {job.company_logo ? (
                      <img src={job.company_logo} alt="Company Logo" className="w-full h-full object-cover" />
                    ) : (
                      <Building2 size={28} className="sm:w-8 sm:h-8 text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight break-words">
                      {job.company_name || "Enterprise Partner"}
                    </h3>
                    <p className="text-gray-500 font-medium text-xs sm:text-sm mt-1">
                      {job.company_industry || "Technology & Innovation"}
                    </p>
                  </div>
                </div>

                <p className="text-gray-600 font-medium leading-relaxed text-sm sm:text-base">
                  {job.company_description || "Information about the company and its mission will be displayed here. Join a team dedicated to pushing the boundaries of technology and creating impactful solutions for the global matrix."}
                </p>

                <div className="flex flex-wrap gap-3 sm:gap-4 pt-2">
                  <div className="px-3 sm:px-5 py-2 sm:py-3 bg-gray-50 rounded-xl sm:rounded-2xl border border-gray-100 flex items-center gap-2 sm:gap-3">
                    <Users size={14} className="sm:w-4 sm:h-4 text-gray-400" />
                    <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-gray-600">
                      {job.company_size || "50-200"} Members
                    </span>
                  </div>
                  <div className="px-3 sm:px-5 py-2 sm:py-3 bg-gray-50 rounded-xl sm:rounded-2xl border border-gray-100 flex items-center gap-2 sm:gap-3">
                    <MapPin size={14} className="sm:w-4 sm:h-4 text-gray-400" />
                    <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-gray-600">
                      {job.company_location || job.location}
                    </span>
                  </div>
                </div>
              </div>
            </motion.section>
          </div>

          {/* Sidebar / Deployment Details - Enhanced Responsive */}
          <div className="lg:col-span-4 space-y-6 sm:space-y-8">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-2xl sm:rounded-[2rem] lg:rounded-[3rem] p-6 sm:p-8 lg:p-10 shadow-2xl space-y-6 sm:space-y-8 relative overflow-hidden group sticky top-24"
            >
              <div className="absolute top-0 right-0 w-48 sm:w-64 h-48 sm:h-64 bg-primary-blue/20 blur-[80px] sm:blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />

              <div className="relative space-y-4 sm:space-y-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/10 backdrop-blur-md rounded-xl sm:rounded-2xl flex items-center justify-center border border-white/5 shadow-xl">
                  <Zap size={24} className="sm:w-8 sm:h-8 text-primary-blue" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl sm:text-3xl font-black tracking-tighter">Join Our Team</h3>
                  <p className="text-gray-300 font-medium text-xs sm:text-sm leading-relaxed">
                    Complete the application below to begin your journey with us. Share your experience, skills, and career goals — our system will evaluate your profile and guide you through the next steps.
                  </p>
                </div>
              </div>

              <div className="relative space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-xl sm:rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Award size={14} className="sm:w-4 sm:h-4 text-primary-blue" />
                    <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest">Experience Level</span>
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-black uppercase">{job.experience}+ Years</span>
                </div>
                {/* <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-xl sm:rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Target size={14} className="sm:w-4 sm:h-4 text-primary-blue" />
                    <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest">Assessment Format</span>
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-black uppercase">{job.assessment_format || "Standard"}</span>
                </div> */}
              </div>

              <div className="relative pt-4">
                <Link
                  href={`/jobs/${id}/apply`}
                  className="w-full bg-primary-blue text-white py-4 sm:py-5 lg:py-6 rounded-xl sm:rounded-2xl font-black uppercase tracking-widest text-[10px] sm:text-[11px] shadow-2xl shadow-primary-blue/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 sm:gap-3 group"
                >
                  Apply Now
                  <ArrowRight size={14} className="sm:w-[18px] sm:h-[18px] group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}