'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Clock,
  Award,
  DollarSign,
  FileText,
  ExternalLink,
  ChevronLeft,
  Loader2,
  CheckCircle2,
  XCircle,
  FileSearch,
  Zap,
  Cpu,
  Globe,
  Download,
  Maximize2,
  Calendar,
  X,
  Plus,
  ShieldCheck,
  BrainCircuit,
  Save,
  Copy,
  ExternalLink as LinkIcon,
  ClipboardList,
  Video,
  MoreHorizontal,
  History,
  ChevronRight,
  ImagePlus,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '@/lib/axios';
import Link from 'next/link';

export default function ApplicationDetailPage() {
  const { id, appId } = useParams();
  const router = useRouter();
  const [application, setApplication] = useState<any>(null);
  const [jobInfo, setJobInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'analysis' | 'resume' | 'assessment' | 'offer' | 'history'>('profile');
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduleSuccess, setScheduleSuccess] = useState(false);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [scheduledId, setScheduledId] = useState<string | null>(null);

  const [assessmentResponse, setAssessmentResponse] = useState<any>(null);
  const [assessmentLoading, setAssessmentLoading] = useState(false);
  const [schedulingData, setSchedulingData] = useState({
    scheduled_at: '',
    expires_at: '',
    duration_minutes: 30,
    interview_details: 'Initial technical screening'
  });

  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
  const [isInterviewScheduling, setIsInterviewScheduling] = useState(false);
  const [interviewScheduleSuccess, setInterviewScheduleSuccess] = useState(false);
  const [interviewScheduleError, setInterviewScheduleError] = useState<string | null>(null);
  const [interviewResponse, setInterviewResponse] = useState<any>(null);
  const [interviewData, setInterviewData] = useState({
    interviewer_name: '',
    interviewer_email: '',
    start_time: '',
    duration: 45,
    topic: 'Technical Interview',
    timezone: 'Asia/Karachi',
    custom_questions: [] as string[],
    meeting_provider: 'zoom'
  });
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [isSendingOffer, setIsSendingOffer] = useState(false);
  const [offerSuccess, setOfferSuccess] = useState(false);
  const [offerError, setOfferError] = useState<string | null>(null);
  const [offerData, setOfferData] = useState({
    role: '',
    salary: '',
    joining_date: '',
    additional_notes: 'Welcome aboard!'
  });

  // Signature Upload States
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [isUploadingSignature, setIsUploadingSignature] = useState(false);
  const [signatureUploadError, setSignatureUploadError] = useState<string | null>(null);
  const [signatureFile, setSignatureFile] = useState<File | null>(null);

  const [isCalling, setIsCalling] = useState(false);

  useEffect(() => {
    if (jobInfo && !offerData.role) {
      setOfferData(prev => ({ ...prev, role: jobInfo.role_title }));
    }
  }, [jobInfo]);

  const handleOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingOffer(true);
    setOfferError(null);
    setOfferSuccess(false);

    try {
      const payload = {
        application_id: Number(appId),
        role: offerData.role,
        salary: offerData.salary,
        joining_date: offerData.joining_date,
        additional_notes: offerData.additional_notes
      };

      const response = await axiosInstance.post('/offer-letters/send', payload);

      if (response.data.success) {
        setOfferSuccess(true);
      } else if (response.data.signature_exist === false) {
        // If signature doesn't exist, close offer modal and open signature modal
        setIsOfferModalOpen(false);
        setIsSignatureModalOpen(true);
      }
    } catch (err: any) {
      if (err.response?.data?.signature_exist === false) {
        setIsOfferModalOpen(false);
        setIsSignatureModalOpen(true);
      } else {
        setOfferError(err.response?.data?.message || "Failed to send offer letter. Please try again.");
      }
    } finally {
      setIsSendingOffer(false);
    }
  };

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const handleStatusUpdate = async (newStatus: string) => {
    if (!window.confirm(`Are you sure you want to update status to ${newStatus}?`)) return;

    setIsUpdatingStatus(true);
    try {
      const response = await axiosInstance.patch(`/applications/${appId}/status`, {
        status: newStatus
      });

      if (response.data.success) {
        setApplication((prev: any) => ({ ...prev, status: newStatus }));
        // If status becomes hired, pre-fill role for offer letter if not already there
        if (newStatus === 'hired' && !offerData.role) {
          setOfferData(prev => ({ ...prev, role: jobInfo?.role_title || '' }));
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleInitiateCall = async () => {
    setIsCalling(true);
    try {
      const response = await axiosInstance.post(`/voice/call/${appId}`);
      if (response.data.success) {
        alert("Screening call initiated successfully! The system is now dialing the candidate.");
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to initiate call. Ensure Twilio credentials and ngrok are active.");
    } finally {
      setIsCalling(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Parallel fetch for optimal performance
        const [appResponse, jobResponse] = await Promise.all([
          axiosInstance.get(`/applications/${appId}`),
          axiosInstance.get(`/jobs/${id}`)
        ]);

        if (appResponse.data.success) {
          setApplication(appResponse.data.application || appResponse.data.data);
        }
        if (jobResponse.data.success) {
          setJobInfo(jobResponse.data.data);
        }
      } catch (err: any) {
        console.error("Failed to fetch protocol data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [appId, id]);

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsScheduling(true);
    setScheduleError(null);
    setScheduleSuccess(false);

    try {
      // Formatting to YYYY-MM-DD HH:mm:ss
      const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const pad = (n: number) => n.toString().padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
      };

      const payload = {
        application_id: Number(appId),
        scheduled_at: formatDate(schedulingData.scheduled_at),
        expires_at: formatDate(schedulingData.expires_at),
        duration_minutes: Number(schedulingData.duration_minutes),
        interview_details: schedulingData.interview_details
      };

      const response = await axiosInstance.post('/assessments/schedule', payload);

      if (response.data.success) {
        setScheduledId(response.data.data?.id || response.data.id);
        setScheduleSuccess(true);
        // Don't auto-close so they can copy the link
      }
    } catch (err: any) {
      setScheduleError(err.response?.data?.message || "Failed to schedule assessment. Please try again.");
    } finally {
      setIsScheduling(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'assessment' && !assessmentResponse) {
      const fetchAssessmentResponse = async () => {
        setAssessmentLoading(true);
        try {
          // Attempting to fetch using appId. If the backend strictly requires schedule_id, 
          // we assume the API was updated to support querying by application_id since it's the applicant dashboard.
          const response = await axiosInstance.get(`/assessments/response/${appId}`);
          if (response.data.success) {
            setAssessmentResponse(response.data.data);
          }
        } catch (error) {
          console.error("Failed to fetch assessment response:", error);
        } finally {
          setAssessmentLoading(false);
        }
      };
      fetchAssessmentResponse();
    }
  }, [activeTab, appId, assessmentResponse]);

  const handleInterviewScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsInterviewScheduling(true);
    setInterviewScheduleError(null);
    setInterviewScheduleSuccess(false);

    try {
      const payload = {
        application_id: Number(appId),
        interviewer_name: interviewData.interviewer_name,
        interviewer_email: interviewData.interviewer_email,
        start_time: new Date(interviewData.start_time).toISOString(),
        duration: Number(interviewData.duration),
        topic: interviewData.topic,
        timezone: interviewData.timezone,
        custom_questions: interviewData.custom_questions.filter(q => q.trim() !== ''),
        meeting_provider: interviewData.meeting_provider
      };

      const response = await axiosInstance.post('/interviews/schedule', payload);

      if (response.data.success) {
        setInterviewResponse(response.data.data);
        setInterviewScheduleSuccess(true);
        // Status updates to shortlisted via API automatically as per user requirements
        // Refresh application data to reflect status change
        const appResponse = await axiosInstance.get(`/applications/${appId}`);
        if (appResponse.data.success) {
          setApplication(appResponse.data.application || appResponse.data.data);
        }
      }
    } catch (err: any) {
      setInterviewScheduleError(err.response?.data?.message || "Failed to schedule Zoom interview. Please try again.");
    } finally {
      setIsInterviewScheduling(false);
    }
  };

  const [offerDetails, setOfferDetails] = useState<any>(null);
  const [isFetchingOffer, setIsFetchingOffer] = useState(false);

  useEffect(() => {
    if (activeTab === 'offer' && !offerDetails) {
      const fetchOfferDetails = async () => {
        setIsFetchingOffer(true);
        try {
          const response = await axiosInstance.get(`/offer-letters/application/${appId}`);
          if (response.data.success) {
            setOfferDetails(response.data.data);
          }
        } catch (error) {
          console.error("Failed to fetch offer details:", error);
        } finally {
          setIsFetchingOffer(false);
        }
      };
      fetchOfferDetails();
    }
  }, [activeTab, appId, offerDetails]);

  const handleSignatureUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signatureFile) return;

    setIsUploadingSignature(true);
    setSignatureUploadError(null);

    const formData = new FormData();
    formData.append('signature', signatureFile);

    try {
      const response = await axiosInstance.post('/settings/upload-signature', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        setIsSignatureModalOpen(false);
        // After successful upload, re-open offer modal so they can try again
        setIsOfferModalOpen(true);
        setSignatureFile(null);
        alert("Signature uploaded successfully! You can now send the offer letter.");
      }
    } catch (err: any) {
      setSignatureUploadError(err.response?.data?.message || "Failed to upload signature. Please try again.");
    } finally {
      setIsUploadingSignature(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <Loader2 className="animate-spin text-primary-blue" size={64} />
            <Cpu className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-400" size={24} />
          </div>
          <div className="text-center">
            <p className="text-[12px] font-black text-gray-900 uppercase tracking-[0.4em] mb-1">Loading Application Data...</p>
            {/* <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">Application ID: {appId}</p> */}
          </div>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="bg-white p-12 rounded-[3.5rem] border border-gray-100 shadow-2xl text-center max-w-lg">
          <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-8 border border-red-100">
            <FileSearch size={48} />
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-4">Application Not Found</h2>
          <p className="text-gray-500 font-medium mb-10 leading-relaxed">
            The requested application data could not be retrieved from the system.
          </p>
          <button
            onClick={() => router.back()}
            className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-primary-blue transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            <ChevronLeft size={18} />
            Back to Pool
          </button>
        </div>
      </div>
    );
  }

  const metadata = typeof application.metadata === 'string' ? JSON.parse(application.metadata) : application.metadata;
  const parsedData = application.resume_data ? (typeof application.resume_data === 'string' ? JSON.parse(application.resume_data) : application.resume_data) : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Top Banner Control */}
      <div className="bg-white/90 border-b border-gray-100 py-4 md:py-6 sticky top-0 z-[40] backdrop-blur-xl px-4 md:px-6 shadow-sm">
        <div className="max-w-[1800px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3 md:gap-6">
            <button
              onClick={() => router.back()}
              className="p-2.5 md:p-3.5 bg-gray-50 hover:bg-white hover:shadow-lg rounded-2xl transition-all border border-gray-100 text-gray-900"
            >
              <ChevronLeft size={20} className="md:w-[22px] md:h-[22px]" />
            </button>
            <div className="h-8 md:h-10 w-px bg-gray-100 hidden sm:block" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 md:gap-3">
                <h1 className="text-lg md:text-xl font-black text-gray-900 tracking-tight truncate">{application.full_name}</h1>
                <div className="h-4 w-px bg-gray-200 hidden xs:block" />
                <span className="px-2 md:px-3 py-1 bg-primary-blue/10 text-primary-blue border border-primary-blue/20 rounded-full text-[8px] md:text-[9px] font-black uppercase tracking-widest truncate">
                  {jobInfo?.role_title || 'Position Matrix'}
                </span>

                <div className="relative group/status flex items-center">
                  <select
                    value={application.status}
                    disabled={isUpdatingStatus}
                    onChange={(e) => handleStatusUpdate(e.target.value)}
                    className={`appearance-none px-3 md:px-4 py-1 pr-7 md:pr-8 rounded-full text-[8px] md:text-[9px] font-black uppercase tracking-widest border transition-all cursor-pointer outline-none ${application.status === 'hired' ? 'bg-success-green/10 text-success-green border border-success-green/20' :
                      application.status === 'shortlisted' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                        application.status === 'rejected' ? 'bg-red-50 text-red-500 border-red-100' :
                          application.status === 'under_review' || application.status === 'screening' ? 'bg-warning-orange/10 text-warning-orange border-warning-orange/20' :
                            'bg-gray-100 text-gray-500 border-gray-200'
                      }`}
                  >
                    <option value="applied">Applied</option>
                    <option value="screening">Screening</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interview_scheduled">Interview Scheduled</option>
                    <option value="rejected">Rejected</option>
                    <option value="hired">Hired</option>
                  </select>
                  <div className="absolute right-2.5 pointer-events-none text-current opacity-50">
                    <MoreHorizontal size={10} />
                  </div>
                  {isUpdatingStatus && (
                    <div className="ml-2">
                      <Loader2 size={12} className="animate-spin text-primary-blue" />
                    </div>
                  )}
                </div>
              </div>
              <p className="text-[8px] md:text-[10px] font-black text-primary-blue uppercase tracking-widest mt-0.5 md:mt-1">Applicant Review Dashboard</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:gap-4 lg:justify-end">
            {application.status === 'hired' ? (
              <button
                onClick={() => setIsOfferModalOpen(true)}
                className="flex-1 sm:flex-none bg-success-green text-white px-4 md:px-8 py-3 md:py-4 rounded-2xl font-black uppercase tracking-widest text-[9px] md:text-[10px] hover:bg-gray-900 transition-all shadow-xl shadow-success-green/20 flex items-center justify-center gap-2 md:gap-3"
              >
                Send Offer Letter
                <Mail size={14} className="md:w-4 md:h-4" />
              </button>
            ) : application.status === 'applied' ? (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleInitiateCall}
                  disabled={isCalling}
                  className="flex-1 sm:flex-none bg-gray-900 shadow-xl shadow-gray-200 text-white px-4 md:px-8 py-3 md:py-4 rounded-2xl font-black uppercase tracking-widest text-[9px] md:text-[10px] hover:bg-primary-blue transition-all flex items-center justify-center gap-2 md:gap-3 disabled:opacity-50"
                >
                  {isCalling ? 'Dialing...' : 'Initialize the Screening Call'}
                  {isCalling ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
                </button>
                <button
                  onClick={() => handleStatusUpdate('shortlisted')}
                  className="flex-1 sm:flex-none bg-success-green text-white px-4 md:px-8 py-3 md:py-4 rounded-2xl font-black uppercase tracking-widest text-[9px] md:text-[10px] hover:bg-gray-900 transition-all shadow-xl shadow-success-green/20 flex items-center justify-center gap-2 md:gap-3"
                >
                  Shortlist
                  <CheckCircle2 size={14} className="md:w-4 md:h-4" />
                </button>
                <button
                  onClick={() => setIsScheduleModalOpen(true)}
                  className="flex-1 sm:flex-none bg-primary-blue text-white px-4 md:px-8 py-3 md:py-4 rounded-2xl font-black uppercase tracking-widest text-[9px] md:text-[10px] hover:bg-gray-900 transition-all shadow-xl shadow-primary-blue/20 flex items-center justify-center gap-2 md:gap-3"
                >
                  Schedule
                  <Calendar size={14} className="md:w-4 md:h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsInterviewModalOpen(true)}
                className="flex-1 sm:flex-none bg-primary-blue text-white px-4 md:px-8 py-3 md:py-4 rounded-2xl font-black uppercase tracking-widest text-[9px] md:text-[10px] hover:bg-gray-900 transition-all shadow-xl shadow-primary-blue/20 flex items-center justify-center gap-2 md:gap-3"
              >
                Schedule Interview
                <Video size={14} className="md:w-4 md:h-4" />
              </button>
            )}
            <div className="hidden xl:flex items-center gap-8 mx-4">
              <HeaderStat icon={<Globe size={14} />} label="Channel" value="Direct Apply" />
              <HeaderStat icon={<ShieldCheck size={14} />} label="Review" value="Profile Verified" />
            </div>
            <button
              onClick={() => window.open(application.resume_url?.startsWith('http') ? application.resume_url : `${process.env.NEXT_PUBLIC_RESOURCES_URL}${application.resume_url}`, '_blank')}
              className="flex-1 sm:flex-none bg-gray-900 text-white px-4 md:px-8 py-3 md:py-4 rounded-2xl font-black uppercase tracking-widest text-[9px] md:text-[10px] hover:bg-primary-blue transition-all shadow-xl shadow-gray-900/10 flex items-center justify-center gap-2 md:gap-3"
            >
              Download Assets
              <Download size={14} className="md:w-4 md:h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto px-4 md:px-6 mt-6 md:mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10">

          {/* Sidebar Area */}
          <div className="lg:col-span-3 space-y-8">
            {/* Quick Profile Card */}
            <div className="bg-white rounded-[3rem] p-8 border border-gray-100 shadow-sm hover:shadow-xl transition-all relative overflow-hidden group">
              {/* <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:rotate-12 transition-transform">
                <BrainCircuit size={80} />
              </div> */}

              <div className="w-24 h-24 bg-primary-blue text-white rounded-[2rem] flex items-center justify-center font-black text-4xl mb-8 shadow-2xl shadow-primary-blue/30 mx-auto">
                {application.full_name?.charAt(0)}
              </div>

              <div className="text-center mb-10">
                <h3 className="text-[11px] font-black text-primary-blue uppercase tracking-[0.3em] mb-2">Candidate Info</h3>
                <h2 className="text-xl font-black text-gray-900 tracking-tight line-clamp-1">{application.full_name}</h2>
                <div className="flex items-center justify-center gap-2 mt-3 text-gray-400">
                  <MapPin size={14} className="text-primary-blue" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">{application.location || 'Location Not Provided'}</span>
                </div>
              </div>

              <div className="space-y-4">
                <ContactItem icon={<Mail size={16} />} label="Primary Email" value={application.email} />
                <ContactItem icon={<Phone size={16} />} label="Direct Line" value={application.phone} />
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="bg-white p-2 md:p-3 rounded-2xl md:rounded-[2.5rem] border border-gray-100 shadow-sm flex lg:flex-col gap-1 md:gap-2 overflow-x-auto no-scrollbar lg:overflow-visible">
              <TabButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<User size={18} />} label="Profile" />
              {application.status === 'hired' && (
                <TabButton active={activeTab === 'offer'} onClick={() => setActiveTab('offer')} icon={<Award size={18} />} label="Offer" />
              )}
              {/* <TabButton active={activeTab === 'analysis'} onClick={() => setActiveTab('analysis')} icon={<Cpu size={18}/>} label="AI Insights" /> */}
              <TabButton active={activeTab === 'resume'} onClick={() => setActiveTab('resume')} icon={<FileText size={18} />} label="Resume" />
              <TabButton active={activeTab === 'assessment'} onClick={() => setActiveTab('assessment')} icon={<ClipboardList size={18} />} label="Assessment" />
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-9">
            <AnimatePresence mode="wait">
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-10"
                >
                  {/* Experience Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FeatureStat icon={<Briefcase size={22} />} label="Career Span" value={`${metadata?.total_experience || 0} Years`} desc="Total Years Active" color="blue" />
                    <FeatureStat icon={<DollarSign size={22} />} label="Expected Comp" value={metadata?.expected_salary || 'TBD'} desc="Monthly Expectation" color="green" />
                    <FeatureStat icon={<Clock size={22} />} label="Notice Window" value={metadata?.notice_period || 'N/A'} desc="Availability Protocol" color="orange" />
                  </div>

                  {/* Introduction Section */}
                  <div className="bg-white p-6 md:p-10 lg:p-14 rounded-3xl md:rounded-[3.5rem] border border-gray-100 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 md:w-64 h-32 md:h-64 bg-primary-blue/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-8">
                      <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-900 text-white rounded-xl md:rounded-2xl flex items-center justify-center">
                        <Zap size={18} className="md:w-5 md:h-5" />
                      </div>
                      <h2 className="text-lg md:text-xl font-black text-gray-900 tracking-tight uppercase tracking-widest">Candidate Introduction</h2>
                    </div>
                    <p className="text-base md:text-lg text-gray-600 font-medium leading-relaxed md:leading-[2] relative z-10">
                      {metadata?.introduction || 'No candidate description provided.'}
                    </p>
                  </div>

                  {/* Professional Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
                    <div className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border border-gray-100 shadow-sm">
                      <h3 className="text-[10px] font-black text-primary-blue uppercase tracking-[0.3em] mb-6 md:mb-8">Current Employment</h3>
                      <div className="space-y-4 md:space-y-6">
                        <DetailRow label="Current Status" value={metadata?.current_status} />
                        <DetailRow label="Current Salary" value={metadata?.current_salary} />
                        <DetailRow label="Portfolio Link" value={metadata?.portfolio_link} isLink />
                      </div>
                    </div>

                    <div className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border border-gray-100 shadow-sm">
                      <h3 className="text-[10px] font-black text-success-green uppercase tracking-[0.3em] mb-6 md:mb-8">Additional Information</h3>
                      <div className="space-y-3 md:space-y-4">
                        {metadata?.custom_info?.length > 0 ? metadata.custom_info.map((info: any, i: number) => (
                          <div key={i} className="flex justify-between items-center py-3 md:py-4 border-b border-gray-50 last:border-0">
                            <span className="text-[9px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest">{info.label}</span>
                            <span className="text-[11px] md:text-[12px] font-bold text-gray-900">{info.value}</span>
                          </div>
                        )) : <p className="text-[10px] md:text-xs text-gray-300 italic">No extra information provided.</p>}
                      </div>
                    </div>
                  </div>

                  {/* Other Applications Section (Candidate History) */}
                  {application.other_applications && application.other_applications.length > 0 && (
                    <div className="bg-white p-6 md:p-10 lg:p-14 rounded-3xl md:rounded-[3.5rem] border border-gray-100 shadow-sm relative overflow-hidden mt-6 md:mt-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                      <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-10 pb-4 md:pb-6 border-b border-gray-50">
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-primary-blue/5 rounded-xl md:rounded-2xl flex items-center justify-center text-primary-blue">
                          <History size={20} className="md:w-6 md:h-6" />
                        </div>
                        <div>
                          <h2 className="text-lg md:text-xl font-black text-gray-900 tracking-tight uppercase italic">Candidate History</h2>
                          <p className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-0.5 md:mt-1">Other applications submitted by this candidate</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                        {application.other_applications.map((other: any, i: number) => (
                          <Link
                            href={`/dashboard/recruitment/${other.job_id}/applications/${other.id}`}
                            key={i}
                            className="group p-5 md:p-6 bg-gray-50/50 hover:bg-white border border-gray-100 hover:border-primary-blue/20 rounded-2xl md:rounded-[2.5rem] transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between h-full"
                          >
                            <div className="flex justify-between items-start mb-4">
                              <div className="space-y-1">
                                <h3 className="text-xs md:text-sm font-black text-gray-900 tracking-tight group-hover:text-primary-blue transition-colors capitalize">
                                  {other.role_title}
                                </h3>
                                <p className="text-[7px] md:text-[8px] font-black text-gray-400 uppercase tracking-widest">
                                  Applied {new Date(other.applied_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </p>
                              </div>
                              <span className={`px-2 py-0.5 rounded-md text-[7px] md:text-[8px] font-black uppercase tracking-widest border transition-all ${other.status === 'rejected' ? 'bg-red-50 text-red-500 border-red-100' :
                                other.status === 'hired' ? 'bg-success-green/10 text-success-green border-success-green/20' :
                                  'bg-gray-100 text-gray-500 border-gray-200'
                                }`}>
                                {other.status}
                              </span>
                            </div>
                            <div className="flex items-center justify-between mt-4">
                              <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary-blue/20" />
                                <span className="text-[7px] md:text-[8px] font-black text-gray-400 uppercase tracking-widest">View Profile Matrix</span>
                              </div>
                              <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg md:rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:bg-primary-blue group-hover:text-white transition-all transform group-hover:translate-x-1 border border-gray-100">
                                <ChevronRight size={12} className="md:w-[14px] md:h-[14px]" />
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'analysis' && (
                <motion.div
                  key="analysis"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6 md:space-y-8"
                >
                  <div className="bg-gray-900 text-white p-8 md:p-12 rounded-3xl md:rounded-[4rem] shadow-2xl relative overflow-hidden">
                    <div className="absolute -right-20 -top-20 w-48 md:w-96 h-48 md:h-96 bg-primary-blue/20 blur-[60px] md:blur-[100px] rounded-full" />
                    <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10 relative z-10">
                      <div className="w-16 h-16 md:w-24 md:h-24 bg-white/10 backdrop-blur-xl rounded-2xl md:rounded-[2.5rem] flex items-center justify-center border border-white/20">
                        <Cpu className="animate-pulse text-primary-blue w-8 h-8 md:w-10 md:h-10" />
                      </div>
                      <div className="text-center md:text-left">
                        <h2 className="text-2xl md:text-3xl font-black tracking-tight mb-2">AI Resume Insights</h2>
                        <p className="text-gray-400 font-medium max-w-xl text-sm md:text-base">
                          Automated analysis of the candidate's resume. This data is extracted for better matching and evaluation.
                        </p>
                      </div>
                    </div>
                  </div>

                  {!parsedData ? (
                    <div className="bg-white p-12 md:p-20 rounded-3xl md:rounded-[4rem] border border-dashed border-gray-200 text-center">
                      <Loader2 className="animate-spin text-gray-300 mx-auto mb-6" size={40} />
                      <h3 className="text-lg md:text-xl font-black text-gray-900 uppercase tracking-tight mb-2">Analyzing Resume Background...</h3>
                      <p className="text-gray-400 font-medium text-xs md:text-sm">Resume parsing in progress or no analysis available yet.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                      {/* Skills Matrix */}
                      <div className="bg-white p-6 md:p-10 rounded-3xl md:rounded-[3.5rem] border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-2 md:gap-3 mb-6 md:mb-8">
                          <Zap size={16} className="text-primary-blue" />
                          <h4 className="text-[10px] md:text-[11px] font-black text-gray-900 uppercase tracking-widest">Key Skills Extracted</h4>
                        </div>
                        <div className="flex flex-wrap gap-1.5 md:gap-2">
                          {parsedData.skills?.map((skill: string, i: number) => (
                            <span key={i} className="px-3 md:px-4 py-1.5 md:py-2 bg-gray-50 border border-gray-100 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black text-gray-600 uppercase tracking-widest hover:border-primary-blue transition-all">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Summary Interpretation */}
                      <div className="bg-white p-6 md:p-10 rounded-3xl md:rounded-[3.5rem] border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-2 md:gap-3 mb-6 md:mb-8">
                          <FileSearch size={16} className="text-success-green" />
                          <h4 className="text-[10px] md:text-[11px] font-black text-gray-900 uppercase tracking-widest">Profile Summary</h4>
                        </div>
                        <p className="text-xs md:text-sm text-gray-500 font-medium leading-relaxed italic">
                          "{parsedData.summary || 'Summary not extracted during neural scan.'}"
                        </p>
                      </div>

                      {/* Work History Timeline */}
                      <div className="bg-white p-6 md:p-10 rounded-3xl md:rounded-[3.5rem] border border-gray-100 shadow-sm lg:col-span-2">
                        <div className="flex items-center gap-2 md:gap-3 mb-8 md:mb-10">
                          <Clock size={16} className="text-warning-orange" />
                          <h4 className="text-[10px] md:text-[11px] font-black text-gray-900 uppercase tracking-widest">Work Experience Timeline</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                          {parsedData.work_experience?.map((work: any, i: number) => (
                            <div key={i} className="bg-gray-50/50 p-5 md:p-6 rounded-2xl md:rounded-[2rem] border border-gray-100 hover:bg-white hover:shadow-xl transition-all group">
                              <div className="flex justify-between items-start mb-3 md:mb-4">
                                <h4 className="font-black text-gray-900 text-xs md:text-sm group-hover:text-primary-blue">{work.job_title}</h4>
                                <span className="text-[7px] md:text-[8px] font-black text-gray-400 uppercase tracking-widest">{work.duration}</span>
                              </div>
                              <p className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-[0.1em] mb-2 md:mb-3">{work.company}</p>
                              <p className="text-[10px] md:text-[11px] text-gray-500 font-medium line-clamp-3">{work.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Education History if available */}
                  {parsedData.education && parsedData.education.length > 0 && (
                    <div className="bg-white p-6 md:p-10 rounded-3xl md:rounded-[3.5rem] border border-gray-100 shadow-sm lg:col-span-2">
                      <div className="flex items-center gap-2 md:gap-3 mb-8 md:mb-10">
                        <Award size={16} className="text-primary-blue" />
                        <h4 className="text-[10px] md:text-[11px] font-black text-gray-900 uppercase tracking-widest">Education History</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                        {parsedData.education.map((edu: any, i: number) => (
                          <div key={i} className="bg-gray-50/50 p-5 md:p-6 rounded-xl md:rounded-[2rem] border border-gray-100">
                            <h4 className="font-black text-gray-900 text-xs md:text-sm mb-1">{edu.degree}</h4>
                            <p className="text-[9px] md:text-[10px] font-black text-primary-blue uppercase tracking-widest mb-2 md:mb-3">{edu.institution}</p>
                            <p className="text-[8px] md:text-[9px] font-bold text-gray-400 uppercase tracking-tight">{edu.duration}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'resume' && (
                <motion.div
                  key="resume"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="h-[60vh] md:h-[80vh] flex flex-col"
                >
                  <div className="bg-white p-3 md:p-4 border border-gray-100 rounded-t-2xl md:rounded-t-[2.5rem] flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3 md:gap-4 pl-2 md:pl-4">
                      <div className="w-8 h-8 md:w-10 md:h-10 bg-gray-50 rounded-lg md:rounded-xl flex items-center justify-center text-gray-400">
                        <FileText size={16} className="md:w-5 md:h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[8px] md:text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none truncate">Original Resume Profile</p>
                        <p className="text-[7px] md:text-[9px] font-bold text-gray-400 mt-1 truncate">{application.full_name?.replace(' ', '_').toLowerCase()}_cv.pdf</p>
                      </div>
                    </div>
                    <div className="flex gap-2 pr-1 md:pr-2">
                      <a
                        href={application.resume_url?.startsWith('http') ? application.resume_url : `${process.env.NEXT_PUBLIC_RESOURCES_URL}${application.resume_url}`}
                        target="_blank"
                        className="p-2.5 md:p-3 bg-gray-900 text-white rounded-lg md:rounded-xl hover:bg-primary-blue transition-all active:scale-95 shadow-lg shadow-gray-900/10"
                      >
                        <Maximize2 size={14} className="md:w-4 md:h-4" />
                      </a>
                    </div>
                  </div>
                  <div className="flex-grow bg-[#E2E8F0] border border-gray-100 border-t-0 rounded-b-2xl md:rounded-b-[2.5rem] overflow-hidden shadow-inner relative">
                    {application.resume_url ? (
                      <iframe
                        src={`${application.resume_url?.startsWith('http') ? application.resume_url : `${process.env.NEXT_PUBLIC_RESOURCES_URL}${application.resume_url}`}#toolbar=0`}
                        className="w-full h-full border-none"
                        title="CV Asset Preview"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-300">
                        <div className="text-center p-6">
                          <XCircle size={48} className="mx-auto mb-4 md:w-16 md:h-16" />
                          <p className="text-[10px] md:text-sm font-black uppercase tracking-widest">Asset Link Invalid</p>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'assessment' && (
                <motion.div
                  key="assessment"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6 md:space-y-8"
                >
                  {assessmentLoading ? (
                    <div className="bg-white p-12 md:p-16 rounded-3xl md:rounded-[3.5rem] border border-gray-100 flex flex-col items-center justify-center min-h-[40vh] md:min-h-[50vh]">
                      <Loader2 size={32} className="text-primary-blue animate-spin mb-4 md:w-12 md:h-12" />
                      <p className="text-[10px] md:text-sm font-black text-gray-400 uppercase tracking-widest text-center">Retrieving Neural Assessment Data</p>
                    </div>
                  ) : assessmentResponse ? (
                    <div className="space-y-6 md:space-y-8">
                      <div className="bg-white p-8 md:p-14 rounded-3xl md:rounded-[3.5rem] border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
                        <div className="text-center md:text-left">
                          <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mb-2">Assessment Results</h2>
                          <p className="text-[11px] md:text-sm font-medium text-gray-500">
                            Completed: {new Date(assessmentResponse.submitted_at || Date.now()).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                        </div>
                        <div className="w-24 h-24 md:w-32 md:h-32 bg-gray-900 text-white rounded-2xl md:rounded-[2.5rem] flex flex-col items-center justify-center shadow-2xl shadow-gray-900/20 shrink-0">
                          <span className="text-2xl md:text-3xl font-black">{assessmentResponse.score || 0}%</span>
                          <span className="text-[8px] md:text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">Final Score</span>
                        </div>
                      </div>

                      <div className="bg-white p-8 md:p-14 rounded-3xl md:rounded-[3.5rem] border border-gray-100 shadow-sm space-y-8 md:space-y-10">
                        <h3 className="text-base md:text-lg font-black text-gray-900 flex items-center gap-3">
                          <ClipboardList size={18} className="text-primary-blue md:w-5 md:h-5" />
                          Candidate Responses
                        </h3>

                        <div className="space-y-6 md:space-y-8">
                          {assessmentResponse.answers?.map((item: any, idx: number) => (
                            <div key={idx} className="p-6 md:p-8 rounded-2xl md:rounded-[2rem] bg-gray-50 border border-gray-100">
                              <div className="flex gap-3 md:gap-4 mb-4">
                                <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg md:rounded-xl bg-primary-blue/10 text-primary-blue flex items-center justify-center font-black text-[10px] md:text-xs shrink-0">
                                  Q{idx + 1}
                                </div>
                                <h4 className="text-sm md:text-base font-bold text-gray-900 leading-snug pt-1">
                                  {item.question?.question || "Question data unavailable"}
                                </h4>
                              </div>
                              <div className="ml-0 md:ml-12 p-4 md:p-5 bg-white rounded-xl md:rounded-2xl border border-gray-100">
                                <p className="text-[9px] md:text-[10px] font-black text-success-green uppercase tracking-widest mb-1.5 md:mb-2 flex items-center gap-1.5">
                                  <CheckCircle2 size={10} className="md:w-[12px] md:h-[12px]" />
                                  Candidate's Answer
                                </p>
                                <p className="text-[12px] md:text-sm font-medium text-gray-600">
                                  {item.answer}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white p-12 md:p-24 rounded-3xl md:rounded-[3.5rem] border border-gray-100 shadow-sm text-center hover:shadow-xl transition-all min-h-[40vh] md:h-[50vh] flex flex-col items-center justify-center">
                      <div className="w-16 h-16 md:w-24 md:h-24 bg-primary-blue/5 text-primary-blue rounded-2xl md:rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 md:mb-8 border border-primary-blue/10">
                        <ClipboardList size={32} className="md:w-10 md:h-10" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mb-3 md:mb-4">No Assessment Found</h2>
                      <p className="text-gray-500 font-medium max-w-sm mx-auto text-sm">
                        The candidate has not yet completed the assessment, or an assessment has not been scheduled.
                      </p>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'offer' && (
                <motion.div
                  key="offer"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6 md:space-y-8"
                >
                  {isFetchingOffer ? (
                    <div className="bg-white p-12 md:p-16 rounded-3xl md:rounded-[3.5rem] border border-gray-100 flex flex-col items-center justify-center min-h-[40vh]">
                      <Loader2 size={32} className="text-primary-blue animate-spin mb-4 md:w-12 md:h-12" />
                      <p className="text-[10px] md:text-sm font-black text-gray-400 uppercase tracking-widest text-center">Retrieving Deployment Protocols</p>
                    </div>
                  ) : offerDetails ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                      <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-success-green/10 rounded-xl flex items-center justify-center text-success-green">
                              <Award size={20} />
                            </div>
                            <div>
                              <h3 className="text-sm md:text-base font-black text-gray-900 uppercase tracking-tight">Offer Details</h3>
                              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Formal Agreement</p>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <DetailRow label="Role Title" value={offerDetails.role} />
                            <DetailRow label="Salary Package" value={offerDetails.salary} />
                            <DetailRow label="Joining Date" value={offerDetails.joining_date ? new Date(offerDetails.joining_date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A'} />
                            <div className="pt-2">
                              <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${offerDetails.status === 'accepted' ? 'bg-success-green/10 text-success-green' :
                                offerDetails.status === 'rejected' ? 'bg-red-50 text-red-500' :
                                  'bg-primary-blue/10 text-primary-blue'
                                }`}>
                                Status: {offerDetails.status || 'Pending'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-2">
                        <div className="bg-white p-3 md:p-4 border border-gray-100 rounded-t-2xl md:rounded-t-[2.5rem] flex items-center justify-between shadow-sm">
                          <div className="flex items-center gap-3 md:gap-4 pl-2">
                            <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                              <FileText size={16} />
                            </div>
                            <div>
                              <p className="text-[8px] md:text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none">Offer Letter Document</p>
                              <p className="text-[7px] md:text-[9px] font-bold text-gray-400 mt-1 uppercase tracking-tighter">Agreement_v1.pdf</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <a
                              href={offerDetails.signed_document_url?.startsWith('http') ? offerDetails.signed_document_url : `${process.env.NEXT_PUBLIC_RESOURCES_URL}${offerDetails.signed_document_url}`}
                              target="_blank"
                              className="p-2.5 bg-gray-900 text-white rounded-lg md:rounded-xl hover:bg-primary-blue transition-all active:scale-95 flex items-center gap-2"
                            >
                              <Maximize2 size={14} />
                              <span className="text-[9px] font-black uppercase tracking-widest pr-1">Full View</span>
                            </a>
                          </div>
                        </div>
                        <div className="h-[60vh] md:h-[80vh] bg-gray-100 border border-gray-100 border-t-0 rounded-b-2xl md:rounded-b-[2.5rem] overflow-hidden relative shadow-inner">
                          {offerDetails.offer_letter_url ? (
                            <iframe
                              src={`${offerDetails.offer_letter_url?.startsWith('http') ? offerDetails.offer_letter_url : `${process.env.NEXT_PUBLIC_RESOURCES_URL}${offerDetails.offer_letter_url}`}#toolbar=0`}
                              className="w-full h-full border-none"
                              title="Offer Letter Preview"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                              <div className="text-center p-6">
                                <XCircle size={48} className="mx-auto mb-4" />
                                <p className="text-[10px] font-black uppercase tracking-widest">Document Unavailable</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white p-12 md:p-24 rounded-3xl md:rounded-[3.5rem] border border-gray-100 shadow-sm text-center min-h-[50vh] flex flex-col items-center justify-center">
                      <div className="w-16 h-16 md:w-24 md:h-24 bg-gray-50 text-gray-300 rounded-2xl md:rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 border border-gray-100">
                        <Award size={32} />
                      </div>
                      <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-3">Offer Letter Not Deployed</h2>
                      <p className="text-gray-500 font-medium max-w-sm mx-auto text-sm">
                        This candidate has been hired but their formal offer letter protocols have not been initialized yet.
                      </p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <ScheduleAssessmentModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        data={schedulingData}
        setData={setSchedulingData}
        onSubmit={handleScheduleSubmit}
        loading={isScheduling}
        success={scheduleSuccess}
        error={scheduleError}
        appName={application.full_name}
        scheduledId={scheduledId}
      />

      <ScheduleInterviewModal
        isOpen={isInterviewModalOpen}
        onClose={() => setIsInterviewModalOpen(false)}
        data={interviewData}
        setData={setInterviewData}
        onSubmit={handleInterviewScheduleSubmit}
        loading={isInterviewScheduling}
        success={interviewScheduleSuccess}
        error={interviewScheduleError}
        appName={application.full_name}
        interviewResponse={interviewResponse}
      />

      <SendOfferLetterModal
        isOpen={isOfferModalOpen}
        onClose={() => setIsOfferModalOpen(false)}
        data={offerData}
        setData={setOfferData}
        onSubmit={handleOfferSubmit}
        loading={isSendingOffer}
        success={offerSuccess}
        error={offerError}
        appName={application.full_name}
      />

      <UploadSignatureModal
        isOpen={isSignatureModalOpen}
        onClose={() => setIsSignatureModalOpen(false)}
        file={signatureFile}
        setFile={setSignatureFile}
        onSubmit={handleSignatureUpload}
        loading={isUploadingSignature}
        error={signatureUploadError}
      />
    </div>
  );
}

function SendOfferLetterModal({ isOpen, onClose, data, setData, onSubmit, loading, success, error, appName }: any) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            className="relative w-full max-w-lg bg-white rounded-[2rem] shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* Custom Scrollbar Styles */}
            <style jsx global>{`
              .custom-scrollbar::-webkit-scrollbar { width: 5px; }
              .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
              .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
            `}</style>

            {/* Sticky Header */}
            <div className="p-6 md:p-8 flex items-center justify-between border-b border-gray-50 flex-shrink-0 bg-white">
              <div className="flex items-center gap-3 md:gap-4">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-success-green/10 rounded-xl md:rounded-2xl flex items-center justify-center text-success-green">
                  <FileText size={20} className="md:w-6 md:h-6" />
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-none">Send Offer Letter</h3>
                  <p className="text-[9px] font-black text-primary-blue uppercase tracking-widest mt-1.5 leading-none">Candidate: {appName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition-all shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-8 md:p-10 overflow-y-auto custom-scrollbar flex-grow">
              {error && (
                <div className="bg-red-50 border border-red-100 p-5 rounded-2xl flex items-center gap-3 text-red-600 mb-8">
                  <XCircle size={18} />
                  <p className="text-sm font-bold tracking-wide">{error}</p>
                </div>
              )}

              {success ? (
                <div className="space-y-8 text-center py-4">
                  <div className="bg-success-green/10 border border-success-green/20 p-10 rounded-[3rem] flex flex-col items-center gap-6">
                    <div className="w-20 h-20 bg-success-green text-white rounded-full flex items-center justify-center shadow-xl shadow-success-green/20">
                      <CheckCircle2 size={40} />
                    </div>
                    <div>
                      <h4 className="text-2xl font-black text-gray-900 mb-2">Offer Dispatched</h4>
                      <p className="text-gray-500 text-sm font-medium leading-relaxed">
                        The formal offer letter has been generated and emailed to <strong>{appName}</strong>.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={onClose}
                    className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-primary-blue transition-all"
                  >
                    Return to Profile
                  </button>
                </div>
              ) : (
                <form id="offer-form" onSubmit={onSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Position Title</label>
                      <input
                        type="text"
                        required
                        value={data.role}
                        onChange={(e) => setData({ ...data, role: e.target.value })}
                        placeholder="e.g. Senior Software Engineer"
                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Offered Salary</label>
                      <input
                        type="text"
                        required
                        value={data.salary}
                        onChange={(e) => setData({ ...data, salary: e.target.value })}
                        placeholder="e.g. 150,000 PKR / month"
                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Joining Date</label>
                      <input
                        type="date"
                        required
                        value={data.joining_date}
                        onChange={(e) => setData({ ...data, joining_date: e.target.value })}
                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl p-3.5 md:p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all shadow-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Notes / Welcome Message</label>
                      <textarea
                        rows={2}
                        value={data.additional_notes}
                        onChange={(e) => setData({ ...data, additional_notes: e.target.value })}
                        placeholder="Welcome to the team!"
                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all resize-none shadow-sm"
                      />
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Sticky Footer */}
            {!success && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center gap-4 flex-shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="offer-form"
                  disabled={loading}
                  className="w-full flex-1 bg-gray-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-success-green transition-all shadow-xl shadow-gray-200 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="animate-spin" size={16} /> : <FileText size={16} />}
                  {loading ? 'Generating PDF...' : 'Deploy Offer Letter'}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function ScheduleInterviewModal({ isOpen, onClose, data, setData, onSubmit, loading, success, error, appName, interviewResponse }: any) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            className="relative w-full max-w-xl bg-white rounded-[2rem] shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* Custom Scrollbar Styles */}
            <style jsx global>{`
              .custom-scrollbar::-webkit-scrollbar { width: 5px; }
              .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
              .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
            `}</style>

            {/* Sticky Header */}
            <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-white flex-shrink-0">
              <div className="flex items-center gap-3 md:gap-4">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-primary-blue/10 rounded-xl md:rounded-2xl flex items-center justify-center text-primary-blue">
                  <Video size={20} className="md:w-6 md:h-6" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-none">Schedule Interview</h2>
                  <p className="text-[9px] font-black text-primary-blue uppercase tracking-widest mt-1.5 leading-none">Candidate: {appName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 flex items-center justify-center bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-8 overflow-y-auto custom-scrollbar flex-grow">
              {error && (
                <div className="bg-red-50 border border-red-100 p-5 rounded-2xl flex items-center gap-3 text-red-600 mb-8">
                  <XCircle size={18} />
                  <p className="text-sm font-bold tracking-wide">{error}</p>
                </div>
              )}

              {success ? (
                <div className="space-y-8 py-4">
                  <div className="bg-success-green/10 border border-success-green/20 p-10 rounded-[2.5rem] flex flex-col items-center gap-4 text-center">
                    <div className="w-20 h-20 bg-success-green text-white rounded-full flex items-center justify-center shadow-lg shadow-success-green/20">
                      <CheckCircle2 size={40} />
                    </div>
                    <h4 className="text-xl font-black text-gray-900">Interview Scheduled</h4>
                    <p className="text-gray-500 text-sm font-medium">Zoom meeting created and invitation email dispatched.</p>
                  </div>

                  <div className="bg-gray-50 p-7 rounded-[2rem] border border-gray-100 space-y-4">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Instant Access Protocols</p>
                    <div className="grid grid-cols-1 gap-3">
                      <button
                        onClick={() => window.open(`/interview/${interviewResponse?.meeting_id}?role=1&name=${encodeURIComponent(data.interviewer_name)}`, '_blank')}
                        className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-2xl hover:border-primary-blue transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary-blue/10 text-primary-blue rounded-xl flex items-center justify-center">
                            <Video size={18} />
                          </div>
                          <div className="text-left">
                            <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Join as Host</p>
                            <p className="text-[9px] font-bold text-gray-400">Interviewer Console</p>
                          </div>
                        </div>
                        <ChevronLeft className="rotate-180 text-gray-300 group-hover:text-primary-blue transition-colors" size={16} />
                      </button>

                      <button
                        onClick={() => window.open(`/interview/${interviewResponse?.meeting_id}?role=0&name=${encodeURIComponent(appName)}&pwd=${interviewResponse?.password || ''}`, '_blank')}
                        className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-2xl hover:border-success-green transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-success-green/10 text-success-green rounded-xl flex items-center justify-center">
                            <User size={18} />
                          </div>
                          <div className="text-left">
                            <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Join as Candidate</p>
                            <p className="text-[9px] font-bold text-gray-400">Applicant Portal Preview</p>
                          </div>
                        </div>
                        <ChevronLeft className="rotate-180 text-gray-300 group-hover:text-success-green transition-colors" size={16} />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={onClose}
                    className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-primary-blue transition-all"
                  >
                    Close Dashboard
                  </button>
                </div>
              ) : (
                <form id="interview-form" onSubmit={onSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Meeting Topic</label>
                      <input
                        type="text"
                        required
                        value={data.topic}
                        onChange={(e) => setData({ ...data, topic: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Interviewer Name</label>
                      <input
                        type="text"
                        required
                        value={data.interviewer_name}
                        onChange={(e) => setData({ ...data, interviewer_name: e.target.value })}
                        placeholder="e.g. John Doe"
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Interviewer Email</label>
                      <input
                        type="email"
                        required
                        value={data.interviewer_email}
                        onChange={(e) => setData({ ...data, interviewer_email: e.target.value })}
                        placeholder="interviewer@company.com"
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Start Date & Time</label>
                      <input
                        type="datetime-local"
                        required
                        value={data.start_time}
                        onChange={(e) => setData({ ...data, start_time: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Duration (Min)</label>
                      <input
                        type="number"
                        required
                        min="15"
                        value={data.duration}
                        onChange={(e) => setData({ ...data, duration: Number(e.target.value) })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all shadow-sm"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Interview Platform</label>
                      <div className="grid grid-cols-2 gap-4">
                        <div
                          onClick={() => setData({ ...data, meeting_provider: 'zoom' })}
                          className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-4 ${data.meeting_provider === 'zoom' ? 'border-primary-blue bg-primary-blue/5' : 'border-gray-50 bg-gray-50 hover:bg-gray-100'}`}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${data.meeting_provider === 'zoom' ? 'bg-primary-blue text-white' : 'bg-white text-gray-400 shadow-sm'}`}>
                            <Video size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Zoom Video</p>
                            <p className="text-[8px] font-bold text-gray-400 uppercase">Native API</p>
                          </div>
                        </div>

                        <div
                          onClick={() => setData({ ...data, meeting_provider: 'google_meet' })}
                          className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-4 ${data.meeting_provider === 'google_meet' ? 'border-primary-blue bg-primary-blue/5' : 'border-gray-50 bg-gray-50 hover:bg-gray-100'}`}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${data.meeting_provider === 'google_meet' ? 'bg-primary-blue text-white' : 'bg-white text-gray-400 shadow-sm'}`}>
                            <Globe size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Google Meet</p>
                            <p className="text-[8px] font-black text-success-green uppercase">Authorized</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {data.meeting_provider === 'google_meet' && (
                      <div className="md:col-span-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await axiosInstance.get('/auth/google/connect');
                              if (res.data.success && res.data.auth_url) { window.open(res.data.auth_url, '_blank'); }
                            } catch (err) { alert("Connection failed."); }
                          }}
                          className="w-full bg-white border border-gray-200 p-4 rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-50 transition-all group font-black uppercase text-[10px] tracking-widest text-gray-900"
                        >
                          <Globe size={16} className="text-primary-blue group-hover:rotate-12 transition-transform" />
                          Link Google Calendar / Meet Account
                        </button>
                      </div>
                    )}

                    {/* Custom Screening Questions */}
                    <div className="md:col-span-2 space-y-4 pt-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Custom Interview Questions</label>
                        <button
                          type="button"
                          onClick={() => setData({ ...data, custom_questions: [...data.custom_questions, ''] })}
                          className="px-4 py-2 bg-gray-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-primary-blue transition-all flex items-center gap-2 shadow-md"
                        >
                          <Plus size={14} />
                          Add Question
                        </button>
                      </div>

                      <div className="space-y-3">
                        <AnimatePresence>
                          {data.custom_questions.map((q: string, i: number) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              className="flex gap-2"
                            >
                              <div className="flex-1 relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[9px] font-black text-gray-300">{i + 1}</span>
                                <input
                                  type="text"
                                  value={q}
                                  onChange={(e) => {
                                    const newQuestions = [...data.custom_questions];
                                    newQuestions[i] = e.target.value;
                                    setData({ ...data, custom_questions: newQuestions });
                                  }}
                                  placeholder="e.g. Tell us about a complex project you handled..."
                                  className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3.5 pl-8 text-xs font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all shadow-sm"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const newQuestions = data.custom_questions.filter((_: any, idx: number) => idx !== i);
                                  setData({ ...data, custom_questions: newQuestions });
                                }}
                                className="w-11 h-11 bg-red-50 text-red-400 hover:text-white hover:bg-red-500 rounded-xl flex items-center justify-center transition-all shrink-0"
                              >
                                <X size={18} />
                              </button>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Sticky Footer */}
            {!success && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center gap-4 flex-shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="interview-form"
                  disabled={loading}
                  className="w-full flex-1 bg-gray-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-primary-blue transition-all shadow-xl shadow-gray-200 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="animate-spin" size={16} /> : <Video size={16} />}
                  {loading ? 'Generating Meeting Link...' : 'Schedule Interview Session'}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function UploadSignatureModal({ isOpen, onClose, file, setFile, onSubmit, loading, error }: any) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            className="relative w-full max-w-md bg-white rounded-[2rem] shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
          >
            {/* Sticky Header */}
            <div className="p-6 md:p-8 flex items-center justify-between border-b border-gray-50 flex-shrink-0 bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-warning-orange/10 rounded-xl md:rounded-2xl flex items-center justify-center text-warning-orange">
                  <ImagePlus size={20} className="md:w-6 md:h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-gray-900 tracking-tight leading-none">Upload Signature</h3>
                  <p className="text-[9px] font-black text-primary-blue uppercase tracking-widest mt-1.5 leading-none">Standard Protocol</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition-all shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 text-red-600">
                  <XCircle size={16} />
                  <p className="text-sm font-bold tracking-wide">{error}</p>
                </div>
              )}

              <form id="signature-form" onSubmit={onSubmit} className="space-y-6">
                <div
                  className={`border-2 border-dashed rounded-[2rem] p-8 text-center transition-all ${file ? 'border-success-green/30 bg-success-green/5' : 'border-gray-200 bg-gray-50 hover:border-primary-blue/30'
                    }`}
                >
                  {file ? (
                    <div className="space-y-4">
                      <div className="w-20 h-20 bg-white rounded-2xl shadow-sm border border-gray-100 mx-auto flex items-center justify-center overflow-hidden">
                        <img src={URL.createObjectURL(file)} alt="Preview" className="w-full h-full object-contain p-2" />
                      </div>
                      <div className="text-[10px] font-black text-gray-900 uppercase tracking-widest truncate max-w-[200px] mx-auto">{file.name}</div>
                      <button
                        type="button"
                        onClick={() => setFile(null)}
                        className="text-[10px] font-black text-red-500 uppercase tracking-widest hover:underline"
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer space-y-4 block">
                      <div className="w-14 h-14 bg-white rounded-2xl shadow-sm border border-gray-100 mx-auto flex items-center justify-center text-gray-400">
                        <Upload size={24} />
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-black text-gray-900 uppercase tracking-widest">Select Signature File</p>
                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">PNG / JPG (MAX 2MB)</p>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/png, image/jpeg, image/jpg"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  )}
                </div>
              </form>
            </div>

            {/* Sticky Footer */}
            <div className="px-8 py-6 bg-gray-50 border-t border-gray-100 flex flex-col gap-3 flex-shrink-0">
              <button
                type="submit"
                form="signature-form"
                disabled={loading || !file}
                className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-primary-blue transition-all shadow-xl shadow-gray-900/10 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                {loading ? 'Uploading...' : 'Save Authentication Signature'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full text-gray-400 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:text-gray-900 transition-all"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function ScheduleAssessmentModal({ isOpen, onClose, data, setData, onSubmit, loading, success, error, appName, scheduledId }: any) {
  const assessmentUrl = typeof window !== 'undefined' ? `${window.location.origin}/assessment/${scheduledId}` : '';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(assessmentUrl);
    alert("Assessment link copied to clipboard!");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            className="relative w-full max-w-xl bg-white rounded-[2rem] shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* Custom Scrollbar Styles */}
            <style jsx global>{`
              .custom-scrollbar::-webkit-scrollbar { width: 5px; }
              .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
              .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
            `}</style>

            {/* Sticky Header */}
            <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-white flex-shrink-0">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-primary-blue/10 rounded-xl md:rounded-2xl flex items-center justify-center text-primary-blue">
                  <Calendar size={20} className="md:w-6 md:h-6" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-none">Schedule Assessment</h2>
                  <p className="text-[9px] font-black text-primary-blue uppercase tracking-widest mt-1.5 leading-none">Candidate: {appName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 flex items-center justify-center bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-8 overflow-y-auto custom-scrollbar flex-grow">
              {error && (
                <div className="bg-red-50 border border-red-100 p-5 rounded-2xl flex items-center gap-3 text-red-600 mb-8">
                  <XCircle size={18} />
                  <p className="text-sm font-bold tracking-wide">{error}</p>
                </div>
              )}

              {success ? (
                <div className="space-y-8 py-4">
                  <div className="bg-success-green/10 border border-success-green/20 p-10 rounded-[2.5rem] flex flex-col items-center gap-6 text-center">
                    <div className="w-20 h-20 bg-success-green text-white rounded-full flex items-center justify-center shadow-lg shadow-success-green/20">
                      <CheckCircle2 size={40} />
                    </div>
                    <div>
                      <h4 className="text-2xl font-black text-gray-900 mb-2">Assessment Scheduled</h4>
                      <p className="text-gray-500 text-sm font-medium">The interview protocols have been successfully deployed.</p>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Shareable Link</p>
                    <div className="flex items-center gap-3">
                      <input
                        readOnly
                        value={assessmentUrl}
                        className="flex-grow bg-white border border-gray-200 rounded-2xl px-5 py-4 text-xs font-bold text-gray-500 outline-none shadow-sm"
                      />
                      <button
                        onClick={copyToClipboard}
                        className="w-12 h-12 flex items-center justify-center bg-gray-900 text-white rounded-2xl hover:bg-primary-blue transition-all active:scale-95 shadow-lg shadow-gray-900/10"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form id="assessment-form" onSubmit={onSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-3 block">Interview Start Time</label>
                      <input
                        type="datetime-local"
                        required
                        value={data.scheduled_at}
                        onChange={(e) => setData({ ...data, scheduled_at: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-3 block">Assessment Link Expiry</label>
                      <input
                        type="datetime-local"
                        required
                        value={data.expires_at}
                        onChange={(e) => setData({ ...data, expires_at: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-3 block">Interview Duration (Min)</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={data.duration_minutes}
                        onChange={(e) => setData({ ...data, duration_minutes: Number(e.target.value) })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-3 block">Interview Details / Notes</label>
                    <textarea
                      required
                      rows={3}
                      value={data.interview_details}
                      onChange={(e) => setData({ ...data, interview_details: e.target.value })}
                      placeholder="e.g. Technical screening focusing on Node.js and React architecture..."
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 text-sm font-bold text-gray-900 focus:bg-white focus:border-primary-blue outline-none transition-all resize-none"
                    />
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-primary-blue transition-all shadow-2xl shadow-gray-900/20 flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                      {loading ? 'Processing...' : 'Schedule Assessment'}
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full mt-4 bg-gray-50 text-gray-400 py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-gray-100 hover:text-gray-600 transition-all active:scale-95"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function HeaderStat({ icon, label, value }: any) {
  return (
    <div className="flex flex-col items-center shrink-0">
      <div className="flex items-center gap-1 md:gap-1.5 text-gray-400 mb-0.5 md:mb-1">
        {React.cloneElement(icon as React.ReactElement, { size: 12, className: 'md:w-[14px] md:h-[14px]' })}
        <span className="text-[7px] md:text-[8px] font-black uppercase tracking-widest">{label}</span>
      </div>
      <p className="text-[9px] md:text-[10px] font-black text-gray-900 uppercase tracking-tight">{value}</p>
    </div>
  );
}

function ContactItem({ icon, label, value }: any) {
  return (
    <div className="flex items-center gap-3 md:gap-4 p-3 md:p-4 bg-gray-50/50 rounded-xl md:rounded-2xl border border-gray-100/50 group-hover:bg-white transition-all">
      <div className="w-8 h-8 md:w-10 md:h-10 bg-white rounded-lg md:rounded-xl flex items-center justify-center shadow-sm text-gray-300 group-hover:text-primary-blue transition-colors shrink-0">
        {React.cloneElement(icon as React.ReactElement, { size: 14, className: 'md:w-4 md:h-4' })}
      </div>
      <div className="overflow-hidden">
        <p className="text-[7px] md:text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{label}</p>
        <p className="text-[9px] md:text-[11px] font-black text-gray-900 truncate">{value || 'N/A'}</p>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 md:gap-4 p-3 md:p-5 rounded-xl md:rounded-2xl transition-all active:scale-95 whitespace-nowrap lg:w-full ${active
        ? 'bg-gray-900 text-white shadow-xl shadow-gray-900/20'
        : 'bg-transparent text-gray-400 hover:bg-gray-50 hover:text-gray-900'
        }`}
    >
      <div className={`${active ? 'text-primary-blue' : 'text-current'} transition-colors shrink-0`}>
        {icon}
      </div>
      <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em]">{label}</span>
    </button>
  );
}

function FeatureStat({ icon, label, value, desc, color }: any) {
  const colors: any = {
    blue: 'bg-primary-blue/10 text-primary-blue border-primary-blue/20',
    green: 'bg-success-green/10 text-success-green border-success-green/20',
    orange: 'bg-warning-orange/10 text-warning-orange border-warning-orange/20'
  }
  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl md:rounded-[3rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all h-full">
      <div className={`w-10 h-10 md:w-14 md:h-14 ${colors[color]} border rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6`}>
        {React.cloneElement(icon as React.ReactElement, { size: 18, className: 'md:w-[22px] md:h-[22px]' })}
      </div>
      <p className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1 md:mb-2">{label}</p>
      <p className="text-lg md:text-xl font-black text-gray-900 tracking-tight mb-1 md:mb-2">{value}</p>
      <p className="text-[8px] md:text-[10px] font-bold text-gray-300 uppercase tracking-tight">{desc}</p>
    </div>
  );
}

function DetailRow({ label, value, isLink }: any) {
  return (
    <div className="flex justify-between items-center group/row gap-4">
      <span className="text-[8px] md:text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] shrink-0">{label}</span>
      {isLink ? (
        <a href={value} target="_blank" className="flex items-center gap-1 md:gap-1.5 text-primary-blue hover:underline font-bold text-[10px] md:text-xs truncate max-w-[150px] md:max-w-[200px]">
          {value || 'Link Pending'}
          <ExternalLink size={10} className="md:w-3 md:h-3" />
        </a>
      ) : (
        <span className="text-[10px] md:text-xs font-black text-gray-900 uppercase tracking-tight text-right truncate">{value || 'N/A'}</span>
      )}
    </div>
  );
}
