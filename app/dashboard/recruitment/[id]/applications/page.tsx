'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Users,
  ChevronLeft,
  Search,
  Filter,
  MoreHorizontal,
  MapPin,
  Calendar,
  Mail,
  Phone,
  Award,
  FileText,
  ExternalLink,
  Loader2,
  Clock,
  Briefcase,
  DollarSign,
  Eye,
  ArrowUpRight,
  Zap,
  XCircle,
  Plus,
  X,
  Video,
  Globe,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '@/lib/axios';
import Link from 'next/link';
import axios from 'axios';

export default function JobApplicationsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [jobInfo, setJobInfo] = useState<any>(null);

  const [filters, setFilters] = useState({
    status: '',
    location: '',
    experience: '',
    expected_salary: '',
  });

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });

  const [invitingAppId, setInvitingAppId] = useState<number | null>(null);
  const [sendingEmailAppId, setSendingEmailAppId] = useState<number | null>(null);
  const [isCallingAppId, setIsCallingAppId] = useState<number | null>(null);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [interviewSlotData, setInterviewSlotData] = useState<any>(null);
  const [interviewAppData, setInterviewAppData] = useState<number | null>(null);
  const [interviewForm, setInterviewForm] = useState({
    interviewer_name: '',
    interviewer_email: '',
    topic: 'Technical Interview Session',
    custom_questions: [] as string[],
    meeting_provider: 'zoom'
  });
  const [showCustomEmailModal, setShowCustomEmailModal] = useState(false);
  const [customEmailData, setCustomEmailData] = useState({
    application_id: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSendingCustomEmail, setIsSendingCustomEmail] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkModalType, setBulkModalType] = useState<'invite' | 'schedule' | null>(null);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);

  const [cities, setCities] = useState<string[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);

  useEffect(() => {
    const fetchCities = async () => {
      setLoadingCities(true);
      try {
        const response = await axios.post('https://countriesnow.space/api/v0.1/countries/cities', {
          country: 'Pakistan'
        });
        if (!response.data.error) {
          setCities(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching cities:', error);
      } finally {
        setLoadingCities(false);
      }
    };
    fetchCities();
  }, []);

  const fetchData = async (resetPage = false) => {
    try {
      setLoading(true);
      if (!jobInfo) {
        const jobResponse = await axiosInstance.get(`/jobs/${id}`);
        console.log(jobResponse.data);
        if (jobResponse.data.success) {
          setJobInfo(jobResponse.data.data);
        }
      }
      const params: any = {
        page: resetPage ? 1 : pagination.page,
        limit: pagination.limit,
      };

      if (searchQuery) params.search = searchQuery;
      if (filters.status) params.status = filters.status;
      if (filters.location) params.location = filters.location;
      if (filters.experience) params.experience = filters.experience;
      if (filters.expected_salary) params.expected_salary = filters.expected_salary;

      const response = await axiosInstance.get(`/applications/job/${id}`, { params });
      if (response.data.success) {
        setApplications(response.data.applications || []);
        if (response.data.pagination) {
          setPagination(prev => ({
            ...prev,
            ...response.data.pagination
          }));
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load application matrix.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id, pagination.page, filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData(true);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleStatusUpdate = async (appId: number, newStatus: string) => {
    try {
      const response = await axiosInstance.patch(`/applications/${appId}/status`, {
        status: newStatus
      });
      if (response.data.success) {
        setApplications(prev => prev.map(app =>
          app.id === appId ? { ...app, status: newStatus } : app
        ));
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update status.");
    }
  };

  const handleInitiateCall = async (appId: number) => {
    setIsCallingAppId(appId);
    try {
      const response = await axiosInstance.post(`/voice/call/${appId}`);
      if (response.data.success) {
        alert("Screening call initiated successfully! The system is now dialing the candidate.");
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to initiate call. Ensure Twilio credentials and ngrok are active.");
    } finally {
      setIsCallingAppId(null);
    }
  };

  const handleSendInvitation = async (appId: number, type: 'assessment' | 'interview' = 'assessment') => {
    setInvitingAppId(appId);
    try {
      const response = await axiosInstance.post('/job-slots/send-invitation', {
        application_id: appId,
        slot_type: type
      });
      if (response.data.success) {
        alert(`${type.charAt(0).toUpperCase() + type.slice(1)} invitation email sent successfully!`);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || `Failed to send ${type} invitation.`);
    } finally {
      setInvitingAppId(null);
    }
  };

  const handleSendAssessmentEmail = async (appId: number, slot: any) => {
    setSendingEmailAppId(appId);
    try {
      const slotDate = slot.date?.split('T')[0] || new Date().toISOString().split('T')[0];
      const start = slot.start_time || "10:00:00";
      const end = slot.end_time || "11:00:00";
      const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const pad = (n: number) => n.toString().padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
      };
      const [sh, sm] = start.split(':').map(Number);
      const [eh, em] = end.split(':').map(Number);
      const duration = (eh * 60 + em) - (sh * 60 + sm);

      const response = await axiosInstance.post('/assessments/schedule', {
        application_id: appId,
        duration_minutes: duration > 0 ? duration : 30,
        interview_details: `Technical assessment session.`,
        scheduled_at: formatDate(`${slotDate} ${start}`),
        expires_at: formatDate(`${slotDate} ${end}`)
      });

      if (response.data.success) {
        alert("Assessment scheduled and email sent successfully!");
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to schedule assessment.");
    } finally {
      setSendingEmailAppId(null);
    }
  };

  const handleSendInterviewLinkPrompt = (appId: number, slot: any) => {
    setInterviewAppData(appId);
    setInterviewSlotData(slot);
    setShowInterviewModal(true);
  };

  const handleConfirmInterviewSchedule = async () => {
    if (!interviewAppData || !interviewSlotData) return;
    setSendingEmailAppId(interviewAppData);
    try {
      const slotDate = interviewSlotData.date?.split('T')[0] || new Date().toISOString().split('T')[0];
      const start = interviewSlotData.start_time || "10:00:00";
      const end = interviewSlotData.end_time || "11:00:00";
      const [sh, sm] = start.split(':').map(Number);
      const [eh, em] = end.split(':').map(Number);
      const duration = (eh * 60 + em) - (sh * 60 + sm);

      const response = await axiosInstance.post('/interviews/schedule', {
        application_id: interviewAppData,
        interviewer_name: interviewForm.interviewer_name,
        interviewer_email: interviewForm.interviewer_email,
        start_time: `${slotDate}T${start}Z`,
        duration: duration > 0 ? duration : 45,
        topic: interviewForm.topic,
        timezone: "Asia/Karachi",
        custom_questions: interviewForm.custom_questions.filter(q => q.trim() !== ''),
        meeting_provider: interviewForm.meeting_provider
      });

      if (response.data.success) {
        alert("Interview Link created & emails sent via Zoom!");
        setShowInterviewModal(false);
        setInterviewForm({ interviewer_name: '', interviewer_email: '', topic: 'Technical Interview Session', custom_questions: [], meeting_provider: 'zoom' });
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to schedule Zoom interview.");
    } finally {
      setSendingEmailAppId(null);
    }
  };

  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerAppData, setOfferAppData] = useState<number | null>(null);
  const [offerForm, setOfferForm] = useState({
    role: '',
    salary: '',
    joining_date: '',
    additional_notes: 'Welcome aboard!'
  });

  const handleSendOfferLetterPrompt = (appId: number) => {
    setOfferAppData(appId);
    setOfferForm(prev => ({ ...prev, role: jobInfo?.role_title || '' }));
    setShowOfferModal(true);
  };

  const handleConfirmOfferSend = async () => {
    if (!offerAppData) return;
    setSendingEmailAppId(offerAppData);
    try {
      const response = await axiosInstance.post('/offer-letters/send', {
        application_id: offerAppData,
        ...offerForm
      });
      if (response.data.success) {
        alert("Offer Letter generated and sent successfully!");
        setShowOfferModal(false);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to send offer letter. Check if your signature is uploaded in settings.");
    } finally {
      setSendingEmailAppId(null);
    }
  };

  const handleSendCustomEmailPrompt = (appId: string, email: string) => {
    setCustomEmailData({
      application_id: appId,
      email: email,
      subject: '',
      message: ''
    });
    setShowCustomEmailModal(true);
  };

  const handleConfirmCustomEmailSend = async () => {
    if (!customEmailData.subject || !customEmailData.message) {
      alert("Please enter both subject and message.");
      return;
    }
    setIsSendingCustomEmail(true);
    try {
      const response = await axiosInstance.post('/applications/send-custom-email', {
        application_id: customEmailData.application_id,
        email: customEmailData.email,
        subject: customEmailData.subject,
        message: customEmailData.message
      });
      if (response.data.success) {
        alert("Email sent successfully!");
        setShowCustomEmailModal(false);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to send custom email.");
    } finally {
      setIsSendingCustomEmail(false);
    }
  };

  const handleSendBulkAction = async (slotType: 'assessment' | 'interview') => {
    if (bulkModalType === 'invite') {
      setIsBulkProcessing(true);
      try {
        const response = await axiosInstance.post('/job-slots/send-bulk-invitation', {
          job_id: id,
          slot_type: slotType
        });
        if (response.data.success) {
          alert(response.data.message);
          setShowBulkModal(false);
        }
      } catch (err: any) {
        alert(err.response?.data?.message || "Failed to send bulk invitations.");
      } finally {
        setIsBulkProcessing(false);
      }
    } else if (bulkModalType === 'schedule') {
      setIsBulkProcessing(true);
      try {
        // Filter candidates who have booked a slot of the specified type in the current list
        const candidatesToSchedule = applications.filter(app =>
          app.booked_slots?.some((slot: any) => slot.type === slotType && slot.status === 'booked')
        );

        if (candidatesToSchedule.length === 0) {
          alert(`No candidates with booked ${slotType} slots found in the current list.`);
          return;
        }

        const application_ids = candidatesToSchedule.map(app => app.id);
        const endpoint = slotType === 'assessment' ? '/assessments/bulk-schedule' : '/interviews/bulk-schedule';
        const payload: any = { application_ids };

        if (slotType === 'assessment') {
          payload.duration_minutes = 45;
        }

        const response = await axiosInstance.post(endpoint, payload);
        if (response.data.success) {
          alert(response.data.message || `Bulk ${slotType} scheduling process completed.`);
          setShowBulkModal(false);
          fetchData(); // Refresh to reflect new statuses (e.g. screening -> assessment_scheduled)
        }
      } catch (err: any) {
        alert(err.response?.data?.message || `Failed to perform bulk ${slotType} scheduling.`);
      } finally {
        setIsBulkProcessing(false);
      }
    }
  };

  if (loading && applications.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-primary-blue" size={48} />
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Loading Applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white border-b border-gray-100 py-10 shadow-sm relative z-20">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => router.back()} className="p-3 hover:bg-gray-50 rounded-2xl transition-all border border-gray-100 shadow-sm">
              <ChevronLeft size={20} className="text-gray-900" />
            </button>
            <div>
              <h1 className="text-lg font-black text-gray-900 tracking-tight">Candidate Review</h1>
              <p className="text-[10px] font-black text-primary-blue uppercase tracking-widest leading-none mt-0.5">
                {jobInfo?.role_title} • {pagination.total} Applicants
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setBulkModalType('invite'); setShowBulkModal(true); }}
              className="px-6 py-3 bg-gray-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-blue transition-all active:scale-95 flex items-center gap-2 shadow-xl shadow-gray-900/10"
            >
              <Mail size={14} />
              Bulk Invites
            </button>
            <button
              onClick={() => { setBulkModalType('schedule'); setShowBulkModal(true); }}
              className="px-6 py-3 bg-white border border-gray-100 text-gray-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-all active:scale-95 flex items-center gap-2 shadow-sm"
            >
              <Calendar size={14} />
              Bulk Schedule
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-10">
        <div className="flex flex-col gap-6 mb-10">
          <div className="relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-blue transition-colors" size={20} />
            <input
              type="text"
              placeholder="Search candidates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-gray-100 rounded-[2rem] py-5 pl-14 pr-6 outline-none focus:border-primary-blue transition-all font-bold text-sm text-gray-900 shadow-sm"
            />
          </div>

          <div className="bg-white/80 backdrop-blur-xl p-6 rounded-[2.5rem] border border-gray-100 shadow-sm text-gray-900">
            <div className="flex items-center justify-between mb-4 px-2">
              <div className="flex items-center gap-2">
                <Filter size={14} className="text-primary-blue" />
                <h4 className="text-[10px] font-black uppercase tracking-widest">Global Filters</h4>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-[8px] font-black uppercase tracking-widest text-gray-400 ml-1">Status</label>
                <select name="status" value={filters.status} onChange={handleFilterChange} className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-[10px] font-black outline-none focus:bg-white focus:border-primary-blue/30 transition-all cursor-pointer">
                  <option value="">All Statuses</option>
                  <option value="applied">Applied</option>
                  <option value="screening">Screening</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="interview_scheduled">Interview</option>
                  <option value="hired">Hired</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[8px] font-black uppercase tracking-widest text-gray-400 ml-1">Location</label>
                <div className="relative">
                  <select
                    name="location"
                    value={filters.location}
                    onChange={handleFilterChange}
                    className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-[10px] font-black outline-none focus:bg-white focus:border-primary-blue/30 transition-all shadow-sm appearance-none cursor-pointer"
                  >
                    <option value="">All Locations</option>
                    {loadingCities ? (
                      <option disabled>Loading cities...</option>
                    ) : (
                      cities.map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))
                    )}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                    <ChevronLeft size={10} className="-rotate-90" />
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[8px] font-black uppercase tracking-widest text-gray-400 ml-1">Min. Experience</label>
                <input name="experience" type="number" placeholder="Years" value={filters.experience} onChange={handleFilterChange} className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-[10px] font-black outline-none focus:bg-white focus:border-primary-blue/30 transition-all shadow-sm" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[8px] font-black uppercase tracking-widest text-gray-400 ml-1">Salary Expectation</label>
                <input name="expected_salary" type="text" placeholder="Max Salary" value={filters.expected_salary} onChange={handleFilterChange} className="w-full bg-gray-50 border border-transparent rounded-2xl px-4 py-3 text-[10px] font-black outline-none focus:bg-white focus:border-primary-blue/30 transition-all shadow-sm" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 relative min-h-[400px]">
          {loading && applications.length > 0 && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-[3rem]">
              <Loader2 className="animate-spin text-primary-blue" size={32} />
            </div>
          )}

          <AnimatePresence mode="wait">
            {applications.length > 0 ? (
              <motion.div
                key="applications-list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-6"
              >
                {applications.map((app, index) => (
                  <ApplicationCard
                    key={app.id || `app-${index}-${app.email}`}
                    application={app}
                    index={index}
                    jobId={id}
                    onStatusUpdate={handleStatusUpdate}
                    onSendInvitation={handleSendInvitation}
                    onSendAssessment={handleSendAssessmentEmail}
                    onSendInterview={handleSendInterviewLinkPrompt}
                    onSendOffer={handleSendOfferLetterPrompt}
                    onInitiateCall={handleInitiateCall}
                    onSendCustomEmail={handleSendCustomEmailPrompt}
                    isInviting={invitingAppId === app.id}
                    isSendingEmail={sendingEmailAppId === app.id}
                    isCalling={isCallingAppId === app.id}
                    jobInfo={jobInfo}
                  />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="applications-empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full py-20 bg-white rounded-[3rem] border border-dashed border-gray-200 text-center"
              >
                <Search size={32} className="text-gray-200 mx-auto mb-4" />
                <h3 className="text-xl font-black text-gray-900 mb-2 uppercase tracking-tight">No Results Found</h3>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {pagination.totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-12">
            <button disabled={pagination.page <= 1 || loading} onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))} className="p-3 bg-white border border-gray-100 rounded-xl text-gray-400 disabled:opacity-50 transition-all shadow-sm">
              <ChevronLeft size={18} />
            </button>
            <div className="flex gap-2">
              {[...Array(pagination.totalPages)].map((_, i) => (
                <button key={i} onClick={() => setPagination(prev => ({ ...prev, page: i + 1 }))} className={`w-10 h-10 rounded-xl text-[10px] font-black transition-all ${pagination.page === i + 1 ? 'bg-primary-blue text-white shadow-lg shadow-primary-blue/20' : 'bg-white text-gray-400 border border-gray-100 hover:bg-gray-50'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
            <button disabled={pagination.page >= pagination.totalPages || loading} onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))} className="p-3 bg-white border border-gray-100 rounded-xl text-gray-400 disabled:opacity-50 transition-all shadow-sm">
              <ChevronLeft size={18} className="rotate-180" />
            </button>
          </div>
        )}
      </div>

      {/* Modals Section with unique keys and proper AnimatePresence */}
      <AnimatePresence>
        {showOfferModal && (
          <motion.div
            key="offer-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6"
          >
            <div
              onClick={() => setShowOfferModal(false)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-lg rounded-[2rem] sm:rounded-[3rem] shadow-2xl relative z-10 overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]"
            >
              <div className="p-6 sm:p-10 overflow-y-auto custom-scrollbar">
                <div className="flex items-center justify-between mb-6 sm:mb-8">
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight">Issue Offer Letter</h3>
                    <p className="text-[9px] sm:text-[10px] font-black text-primary-blue uppercase tracking-widest mt-0.5">Official Protocol</p>
                  </div>
                  <button
                    onClick={() => setShowOfferModal(false)}
                    className="p-2 hover:bg-gray-50 rounded-full transition-colors"
                  >
                    <XCircle size={22} className="text-gray-300 hover:text-red-500" />
                  </button>
                </div>

                <div className="space-y-4 sm:space-y-6">
                  <div className="space-y-1.5 sm:space-y-2 text-gray-900">
                    <label className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Designation / Role</label>
                    <input
                      type="text"
                      value={offerForm.role}
                      onChange={(e) => setOfferForm({ ...offerForm, role: e.target.value })}
                      className="w-full px-5 py-3.5 sm:px-6 sm:py-4 bg-gray-50 border border-gray-100 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold focus:ring-2 focus:ring-primary-blue/20 outline-none transition-all placeholder:text-gray-300"
                      placeholder="e.g. Senior Frontend Engineer"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 sm:space-y-2 text-gray-900">
                      <label className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Gross Salary</label>
                      <input
                        type="text"
                        placeholder="e.g. 150,000"
                        value={offerForm.salary}
                        onChange={(e) => setOfferForm({ ...offerForm, salary: e.target.value })}
                        className="w-full px-5 py-3.5 sm:px-6 sm:py-4 bg-gray-50 border border-gray-100 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold focus:ring-2 focus:ring-primary-blue/20 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-1.5 sm:space-y-2 text-gray-900">
                      <label className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Joining Date</label>
                      <input
                        type="date"
                        value={offerForm.joining_date}
                        onChange={(e) => setOfferForm({ ...offerForm, joining_date: e.target.value })}
                        className="w-full px-5 py-3.5 sm:px-6 sm:py-4 bg-gray-50 border border-gray-100 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold focus:ring-2 focus:ring-primary-blue/20 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:space-y-2 text-gray-900">
                    <label className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Additional Notes</label>
                    <textarea
                      rows={3}
                      value={offerForm.additional_notes}
                      onChange={(e) => setOfferForm({ ...offerForm, additional_notes: e.target.value })}
                      className="w-full px-5 py-3.5 sm:px-6 sm:py-4 bg-gray-50 border border-gray-100 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold focus:ring-2 focus:ring-primary-blue/20 outline-none transition-all resize-none min-h-[100px]"
                      placeholder="Any extra details..."
                    />
                  </div>

                  <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
                    <button
                      onClick={() => setShowOfferModal(false)}
                      className="w-full sm:w-auto px-6 py-4 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmOfferSend}
                      disabled={sendingEmailAppId === offerAppData}
                      className="w-full flex-1 bg-gray-900 text-white py-4 rounded-xl sm:rounded-2xl font-black uppercase tracking-widest text-[9px] sm:text-[10px] hover:bg-primary-blue transition-all shadow-xl shadow-gray-200 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {sendingEmailAppId === offerAppData ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
                      {sendingEmailAppId === offerAppData ? 'Issuing Offer...' : 'Send Offer Letter'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showInterviewModal && (
          <motion.div
            key="interview-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 overflow-hidden"
          >
            <div
              onClick={() => setShowInterviewModal(false)}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 10 }}
              className="bg-white w-full max-w-xl rounded-[2rem] shadow-2xl relative z-10 overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]"
            >
              <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-white flex-shrink-0">
                <div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight leading-none">
                    {interviewForm.meeting_provider === 'zoom' ? 'Zoom' : 'Google Meet'} Interview
                  </h2>
                  <p className="text-[9px] font-black text-primary-blue uppercase tracking-widest mt-1.5 opacity-70">
                    Automated Cloud Session
                  </p>
                </div>
                <button
                  onClick={() => setShowInterviewModal(false)}
                  className="w-10 h-10 flex items-center justify-center bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 overflow-y-auto custom-scrollbar flex-grow space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] ml-1">Interviewer Name</label>
                    <input
                      type="text"
                      value={interviewForm.interviewer_name}
                      onChange={(e) => setInterviewForm({ ...interviewForm, interviewer_name: e.target.value })}
                      placeholder="e.g. John Doe"
                      className="w-full px-5 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary-blue/5 focus:border-primary-blue/30 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] ml-1">Interviewer Email</label>
                    <input
                      type="email"
                      value={interviewForm.interviewer_email}
                      onChange={(e) => setInterviewForm({ ...interviewForm, interviewer_email: e.target.value })}
                      placeholder="interviewer@company.com"
                      className="w-full px-5 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary-blue/5 focus:border-primary-blue/30 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] ml-1 block">Session Topic</label>
                  <input
                    type="text"
                    value={interviewForm.topic}
                    onChange={(e) => setInterviewForm({ ...interviewForm, topic: e.target.value })}
                    className="w-full px-5 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary-blue/5 focus:border-primary-blue/30 outline-none transition-all"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] ml-1 block">Platform Integration</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setInterviewForm({ ...interviewForm, meeting_provider: 'zoom' })}
                      className={`p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${interviewForm.meeting_provider === 'zoom' ? 'border-primary-blue bg-primary-blue/5' : 'border-gray-50 bg-gray-50/50 hover:border-gray-100'}`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${interviewForm.meeting_provider === 'zoom' ? 'bg-primary-blue text-white' : 'bg-white text-gray-400'}`}>
                        <Video size={18} />
                      </div>
                      <div className="text-left">
                        <p className="text-[10px] font-black text-gray-900 uppercase">Zoom</p>
                        <p className={`text-[8px] font-black uppercase ${interviewForm.meeting_provider === 'zoom' ? 'text-success-green' : 'text-gray-400'}`}>Connected</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setInterviewForm({ ...interviewForm, meeting_provider: 'google_meet' })}
                      className={`p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${interviewForm.meeting_provider === 'google_meet' ? 'border-primary-blue bg-primary-blue/5' : 'border-gray-50 bg-gray-50/50 hover:border-gray-100'}`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${interviewForm.meeting_provider === 'google_meet' ? 'bg-primary-blue text-white' : 'bg-white text-gray-400'}`}>
                        <Globe size={18} />
                      </div>
                      <div className="text-left flex flex-col">
                        <p className="text-[10px] font-black text-gray-900 uppercase">Google Meet</p>
                        <p className="text-[8px] font-black text-gray-400 uppercase">G-Suite</p>
                      </div>
                    </button>
                  </div>
                </div>

                {interviewForm.meeting_provider === 'google_meet' && (
                  <motion.button
                    key="google-auth-btn"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    type="button"
                    onClick={async () => {
                      try {
                        const res = await axiosInstance.get('/auth/google/connect');
                        if (res.data.success && res.data.auth_url) { window.open(res.data.auth_url, '_blank'); }
                      } catch (err) { alert("Google Auth Error"); }
                    }}
                    className="w-full bg-white border border-gray-200 py-4 rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-50 transition-all font-black text-[10px] text-gray-900 uppercase tracking-widest group"
                  >
                    <Globe size={16} className="text-primary-blue group-hover:rotate-12 transition-transform" />
                    Link Workspace Account
                  </motion.button>
                )}

                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] ml-1">Discussion Points</label>
                    <button
                      type="button"
                      onClick={() => setInterviewForm({ ...interviewForm, custom_questions: [...interviewForm.custom_questions, ''] })}
                      className="px-4 py-2 bg-gray-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-primary-blue transition-all flex items-center gap-2"
                    >
                      <Plus size={14} />
                      Add Point
                    </button>
                  </div>

                  <div className="space-y-3">
                    {interviewForm.custom_questions.map((q, i) => (
                      <motion.div
                        key={`question-${i}-${Date.now()}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={q}
                          placeholder={`Point #${i + 1}`}
                          onChange={(e) => {
                            const newQ = [...interviewForm.custom_questions];
                            newQ[i] = e.target.value;
                            setInterviewForm({ ...interviewForm, custom_questions: newQ });
                          }}
                          className="flex-1 px-4 py-3.5 bg-gray-50/50 border border-gray-100 rounded-xl text-xs font-bold focus:ring-4 focus:ring-primary-blue/5 outline-none transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const newQ = interviewForm.custom_questions.filter((_, idx) => idx !== i);
                            setInterviewForm({ ...interviewForm, custom_questions: newQ });
                          }}
                          className="w-12 h-12 bg-red-50 text-red-400 rounded-xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shrink-0"
                        >
                          <X size={18} />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-8 py-6 bg-gray-50/50 border-t border-gray-100 flex flex-col sm:flex-row items-center gap-4 flex-shrink-0">
                <button
                  onClick={() => setShowInterviewModal(false)}
                  className="w-full sm:w-auto px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmInterviewSchedule}
                  disabled={sendingEmailAppId === interviewAppData}
                  className="w-full flex-1 bg-gray-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-primary-blue transition-all shadow-xl shadow-gray-200 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {sendingEmailAppId === interviewAppData ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    interviewForm.meeting_provider === 'zoom' ? <Video size={16} /> : <Globe size={16} />
                  )}
                  {sendingEmailAppId === interviewAppData ? 'Generating Link...' : `Schedule ${interviewForm.meeting_provider === 'zoom' ? 'Zoom' : 'Google Meet'} Session`}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showCustomEmailModal && (
          <motion.div
            key="custom-email-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4"
          >
            <div
              onClick={() => setShowCustomEmailModal(false)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden"
            >
              <div className="p-10">
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-blue/5 rounded-2xl flex items-center justify-center text-primary-blue">
                      <Mail size={24} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-gray-900 tracking-tight uppercase italic">Send Custom Email</h3>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mt-1">{customEmailData.email}</p>
                    </div>
                  </div>
                  <button onClick={() => setShowCustomEmailModal(false)} className="text-gray-400 hover:text-gray-900">
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Subject</label>
                    <input
                      type="text"
                      value={customEmailData.subject}
                      onChange={(e) => setCustomEmailData(prev => ({ ...prev, subject: e.target.value }))}
                      placeholder="Re: Your Job Application"
                      className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-4 text-[11px] font-black text-gray-900 outline-none focus:bg-white focus:border-primary-blue/30 transition-all shadow-inner"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Message Content</label>
                    <textarea
                      rows={6}
                      value={customEmailData.message}
                      onChange={(e) => setCustomEmailData(prev => ({ ...prev, message: e.target.value }))}
                      placeholder="Hi Candidate, we noticed your portfolio..."
                      className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-4 text-[11px] font-black text-gray-900 outline-none focus:bg-white focus:border-primary-blue/30 transition-all shadow-inner resize-none"
                    />
                  </div>

                  <button
                    onClick={handleConfirmCustomEmailSend}
                    disabled={isSendingCustomEmail}
                    className="w-full bg-primary-blue text-white py-5 rounded-[2rem] font-black uppercase tracking-widest text-[10px] hover:bg-gray-900 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                  >
                    {isSendingCustomEmail ? (
                      <>
                        <Loader2 className="animate-spin" size={16} />
                        Sending Message...
                      </>
                    ) : (
                      <>
                        Send Email
                        <Mail size={16} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showBulkModal && (
          <motion.div
            key="bulk-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4"
          >
            <div
              onClick={() => setShowBulkModal(false)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden"
            >
              <div className="p-10">
                <div className="flex items-center justify-between mb-10 pb-6 border-b border-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-blue/5 rounded-2xl flex items-center justify-center text-primary-blue font-black">
                      {bulkModalType === 'invite' ? <Mail size={22} /> : <Calendar size={22} />}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-gray-900 tracking-tight uppercase italic">Bulk {bulkModalType === 'invite' ? 'Invitations' : 'Scheduling'}</h3>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mt-1">Batch Operation</p>
                    </div>
                  </div>
                  <button onClick={() => setShowBulkModal(false)} className="text-gray-400 hover:text-gray-900">
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-4">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center mb-6 px-4">
                    Choose the process type for all shortlisted candidates.
                  </p>

                  <button
                    className="w-full bg-gray-50 hover:bg-primary-blue hover:text-white p-6 rounded-[2rem] transition-all flex items-center justify-between group active:scale-95 disabled:opacity-50"
                    disabled={isBulkProcessing}
                    onClick={() => handleSendBulkAction('assessment')}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary-blue shadow-sm group-hover:bg-white/20 group-hover:text-white transition-colors">
                        {isBulkProcessing ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-black uppercase tracking-tight">Assessment Protocol</p>
                        <p className="text-[8px] font-bold uppercase opacity-40">{isBulkProcessing ? 'Processing...' : 'Batch Sync'}</p>
                      </div>
                    </div>
                    <ChevronLeft size={16} className="rotate-180 opacity-20" />
                  </button>

                  <button
                    className="w-full bg-gray-50 hover:bg-indigo-600 hover:text-white p-6 rounded-[2rem] transition-all flex items-center justify-between group active:scale-95 disabled:opacity-50"
                    disabled={isBulkProcessing}
                    onClick={() => handleSendBulkAction('interview')}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm group-hover:bg-white/20 group-hover:text-white transition-colors">
                        {isBulkProcessing ? <Loader2 size={18} className="animate-spin" /> : <Users size={18} />}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-black uppercase tracking-tight">Interview Session</p>
                        <p className="text-[8px] font-bold uppercase opacity-40">{isBulkProcessing ? 'Processing...' : 'Cloud Sync'}</p>
                      </div>
                    </div>
                    <ChevronLeft size={16} className="rotate-180 opacity-20" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ApplicationCard({
  application, index, jobId, onStatusUpdate, onSendInvitation, onSendAssessment, onSendInterview, onSendOffer, onInitiateCall, onSendCustomEmail, isInviting, isSendingEmail, isCalling, jobInfo
}: {
  application: any,
  index: number,
  jobId: any,
  onStatusUpdate: (id: number, status: string) => void,
  onSendInvitation: (id: number, type: 'assessment' | 'interview') => void,
  onSendAssessment: (id: number, slot: any) => void,
  onSendInterview: (id: number, slot: any) => void,
  onSendOffer: (id: number) => void,
  onInitiateCall: (id: number) => void,
  onSendCustomEmail: (id: string, email: string) => void,
  isInviting: boolean,
  isSendingEmail: boolean,
  isCalling: boolean,
  jobInfo: any
}) {
  const [showModal, setShowModal] = useState(false);
  const metadata = typeof application.metadata === 'string' ? JSON.parse(application.metadata) : application.metadata;
  const bookedSlots = application.booked_slots || [];
  const assessmentSlot = bookedSlots.find((s: any) => s.type === 'assessment');
  const interviewSlot = bookedSlots.find((s: any) => s.type === 'interview' && s.status === 'booked');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-gray-200/50 transition-all relative overflow-hidden"
    >
      {/* Card Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex gap-4 items-center">
          <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 group-hover:scale-110 transition-transform relative">
            <div className="bg-primary-blue text-white w-full h-full flex items-center justify-center rounded-2xl font-black text-xl leading-none">
              {application.full_name?.charAt(0)}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-black text-gray-900 tracking-tight group-hover:text-primary-blue transition-colors line-clamp-1">{application.full_name}</h3>

              <div className="flex items-center gap-2">
                <div className="relative group/status flex items-center">
                  <select
                    value={application.status}
                    onChange={(e) => onStatusUpdate(application.id, e.target.value)}
                    className={`appearance-none px-2.5 py-1 pr-6 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all cursor-pointer outline-none ${application.status === 'hired' ? 'bg-success-green/10 text-success-green border-success-green/20' :
                      application.status === 'shortlisted' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                        application.status === 'rejected' ? 'bg-red-50 text-red-500 border-red-100' :
                          application.status === 'under_review' || application.status === 'screening' ? 'bg-warning-orange/10 text-warning-orange border-warning-orange/20' :
                            'bg-gray-100 text-gray-500 border-gray-200'
                      }`}
                  >
                    <option value="applied">Applied</option>
                    <option value="screening">Screening</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interview_scheduled">Interview</option>
                    <option value="rejected">Rejected</option>
                    <option value="hired">Hired</option>
                  </select>
                  <div className="absolute right-2 pointer-events-none text-current opacity-40">
                    <ChevronLeft size={8} className="-rotate-90" />
                  </div>
                </div>

                {application.status === 'shortlisted' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => onSendInvitation(application.id, 'assessment')}
                      disabled={isInviting}
                      className="flex items-center gap-2 px-3 py-1 bg-primary-blue text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-gray-900 transition-all active:scale-95 disabled:opacity-50 shadow-sm"
                    >
                      {isInviting ? <Loader2 size={10} className="animate-spin" /> : <Calendar size={10} />}
                      {isInviting ? 'Sending...' : 'Invite to Assessment'}
                    </button>
                    <button
                      onClick={() => onSendInvitation(application.id, 'interview')}
                      disabled={isInviting}
                      className="flex items-center gap-2 px-3 py-1 bg-indigo-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-gray-900 transition-all active:scale-95 disabled:opacity-50 shadow-sm"
                    >
                      {isInviting ? <Loader2 size={10} className="animate-spin" /> : <Users size={10} />}
                      {isInviting ? 'Sending...' : 'Invite to Interview'}
                    </button>
                  </div>

                )}

                {application.status === 'interview_scheduled' && (
                  <button
                    onClick={() => onSendInvitation(application.id, 'interview')}
                    disabled={isInviting}
                    className="flex items-center gap-2 px-3 py-1 bg-indigo-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-gray-900 transition-all active:scale-95 disabled:opacity-50 shadow-sm"
                  >
                    {isInviting ? <Loader2 size={10} className="animate-spin" /> : <Users size={10} />}
                    {isInviting ? 'Sending...' : 'Invite to Interview'}
                  </button>
                )}

                {application.status === 'screening' && assessmentSlot && (
                  <button
                    onClick={() => onSendAssessment(application.id, assessmentSlot)}
                    disabled={isSendingEmail}
                    className="flex items-center gap-2 px-3 py-1 bg-gray-900 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-primary-blue transition-all active:scale-95 shadow-sm disabled:opacity-50"
                  >
                    {isSendingEmail ? <Loader2 size={10} className="animate-spin" /> : <Zap size={10} />}
                    {isSendingEmail ? 'Sending...' : 'Send Assessment'}
                  </button>
                )}

                {application.status === 'interview_scheduled' && interviewSlot && (
                  <button
                    onClick={() => onSendInterview(application.id, interviewSlot)}
                    disabled={isSendingEmail}
                    className="flex items-center gap-2 px-3 py-1 bg-gray-900 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-success-green transition-all active:scale-95 shadow-sm disabled:opacity-50"
                  >
                    {isSendingEmail ? <Loader2 size={10} className="animate-spin" /> : <ExternalLink size={10} />}
                    {isSendingEmail ? 'Authorizing...' : 'Send Zoom Link'}
                  </button>
                )}

                {application.status === 'applied' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => onInitiateCall(application.id)}
                      disabled={isCalling}
                      className="flex items-center gap-2 px-3 py-1 bg-primary-blue text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-gray-900 transition-all active:scale-95 shadow-sm disabled:opacity-50"
                    >
                      {isCalling ? <Loader2 size={10} className="animate-spin" /> : <Zap size={10} />}
                      {isCalling ? 'Dialing...' : 'Initialize Screening Call'}
                    </button>
                    <button
                      onClick={() => onStatusUpdate(application.id, 'shortlisted')}
                      className="flex items-center gap-2 px-3 py-1 bg-success-green text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-gray-900 transition-all active:scale-95 shadow-sm"
                    >
                      <CheckCircle2 size={10} />
                      Shortlist
                    </button>
                  </div>
                )}

                {application.status === 'hired' && (
                  <button
                    onClick={() => onSendOffer(application.id)}
                    disabled={isSendingEmail}
                    className="flex items-center gap-2 px-3 py-1 bg-success-green text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-gray-900 transition-all active:scale-95 shadow-sm disabled:opacity-50"
                  >
                    {isSendingEmail ? <Loader2 size={10} className="animate-spin" /> : <Award size={10} />}
                    {isSendingEmail ? 'Sending...' : 'Send Offer'}
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5 text-gray-400 truncate max-w-[250px]">
              <Mail size={12} />
              <span className="text-[10px] font-medium truncate">{application.email}</span>
            </div>
          </div>
        </div>
        <button className="p-2 hover:bg-gray-50 rounded-lg text-gray-300 transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Booked Slot Assignment Info */}
      <div className="space-y-3 mb-6">
        {bookedSlots.map((slot: any, sIdx: number) => (
          <div key={slot.id || `slot-${application.id}-${sIdx}-${slot.type}`} className="mx-0.5 p-4 bg-primary-blue/5 border border-primary-blue/10 rounded-2xl flex items-center justify-between group-hover:bg-primary-blue/10 transition-colors shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary-blue shadow-sm border border-primary-blue/10">
                <Clock size={16} />
              </div>
              <div>
                <p className="text-[8px] font-black text-primary-blue uppercase tracking-widest mb-0.5">Assigned Window</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-gray-900 uppercase italic tracking-tight">{slot.type}</span>
                  <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                  <span className="text-xs font-bold text-gray-600">
                    {new Date(slot.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })} @ {slot.start_time?.substring(0, 5) || slot.end_time?.substring(0, 5)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {slot.type === 'interview' && (jobInfo?.meeting_url) && (
                <a
                  href={jobInfo?.meeting_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 bg-success-green text-white rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-gray-900 transition-all flex items-center gap-1 shadow-sm"
                >
                  <Video size={10} />
                  Join Meeting
                </a>
              )}
              <div className="px-3 py-1 bg-white rounded-lg border border-gray-100 text-[8px] font-black text-gray-400 uppercase tracking-widest">
                {slot.status}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Card Info */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100/50">
          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1.5">Location</p>
          <div className="flex items-center gap-1.5 overflow-hidden">
            <MapPin size={10} className="text-primary-blue shrink-0" />
            <span className="text-[10px] font-black text-gray-900 truncate uppercase tracking-tight">{application.location || 'Unknown'}</span>
          </div>
        </div>
        <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100/50">
          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1.5">Exp Level</p>
          <div className="flex items-center gap-1.5 overflow-hidden">
            <Briefcase size={10} className="text-success-green shrink-0" />
            <span className="text-[10px] font-black text-gray-900 truncate uppercase tracking-tight">{metadata?.total_experience || 'N/A'} Yrs</span>
          </div>
        </div>
        <div className="col-span-2 bg-primary-blue/5 p-3 rounded-2xl border border-primary-blue/10">
          <p className="text-[8px] font-black text-primary-blue uppercase tracking-widest leading-none mb-1.5">Comp Expectations (Monthly)</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <DollarSign size={10} className="text-gray-400" />
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Current:</span>
              <span className="text-[10px] font-black text-gray-900">{metadata?.current_salary || 'N/A'}</span>
            </div>
            <div className="w-px h-3 bg-primary-blue/20 mx-2" />
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-primary-blue uppercase tracking-tight">Expected:</span>
              <span className="text-[10px] font-black text-primary-blue">{metadata?.expected_salary || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Actions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-gray-400">
          <span>Applied On</span>
          <div className="flex items-center gap-1 text-gray-900">
            <Calendar size={12} className="text-primary-blue" />
            {application.applied_at
              ? new Date(application.applied_at).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              })
              : 'Date Unknown'}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {application.resume_url && (
            <a
              href={application.resume_url?.startsWith('http') ? application.resume_url : `${process.env.NEXT_PUBLIC_RESOURCES_URL}${application.resume_url}`}
              target="_blank"
              className="px-4 flex items-center justify-center gap-3 bg-gray-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-primary-blue transition-all shadow-lg shadow-gray-900/10 active:scale-95 group/resume"
            >
              <FileText size={14} className="group-hover:rotate-12 transition-transform" />
              CV
            </a>
          )}
          <Link
            href={`/dashboard/recruitment/${jobId}/applications/${application.id}`}
            className="flex-grow flex items-center justify-center gap-3 bg-primary-blue/5 hover:bg-primary-blue text-primary-blue hover:text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all active:scale-95 group/analyze border border-primary-blue/10"
          >
            <Zap size={14} className="group-hover:animate-pulse" />
            Review Profile
          </Link>
          <button
            onClick={() => setShowModal(true)}
            className="p-4 bg-gray-50 hover:bg-gray-100 border border-gray-100 rounded-2xl text-gray-400 hover:text-primary-blue transition-all active:scale-95 group/details"
            title="View Full Profile"
          >
            <Eye size={16} className="group-hover:scale-110 transition-transform" />
          </button>
          {metadata?.portfolio_link && (
            <a
              href={metadata.portfolio_link}
              target="_blank"
              className="p-4 bg-gray-50 hover:bg-gray-100 border border-gray-100 rounded-2xl text-gray-400 hover:text-success-green transition-all active:scale-95 group/link"
              title="Portfolio / LinkedIn"
            >
              <ExternalLink size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          )}
          <button
            onClick={() => onSendCustomEmail(application.id, application.email)}
            className="p-4 bg-gray-900 hover:bg-primary-blue text-white rounded-2xl transition-all active:scale-95 group/email shadow-lg shadow-gray-900/10"
            title="Send Custom Email"
          >
            <Mail size={16} className="group-hover:-rotate-12 transition-transform" />
          </button>
        </div>
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            key={`modal-${application.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          >
            <div
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden max-h-[90vh] overflow-y-auto premium-scrollbar"
            >
              <div className="p-6 md:p-12">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <div className="w-20 h-20 md:w-24 md:h-24 bg-primary-blue text-white rounded-[2rem] flex items-center justify-center font-black text-3xl md:text-4xl shadow-2xl shadow-primary-blue/20 ring-4 ring-primary-blue/5">
                        {application.full_name?.charAt(0)}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-success-green rounded-xl flex items-center justify-center text-white border-4 border-white shadow-lg">
                        <CheckCircle2 size={14} />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight leading-tight mb-1">{application.full_name}</h3>
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-[10px] font-black text-primary-blue uppercase tracking-widest bg-primary-blue/5 px-3 py-1.5 rounded-lg border border-primary-blue/10">{application.email}</p>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">{application.status}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowModal(false)}
                    className="absolute top-6 right-6 md:static w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all shadow-sm border border-gray-100"
                  >
                    <XCircle size={22} />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="space-y-12">
                  {/* Key Highlights Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <ModalStat label="Notice Period" value={metadata?.notice_period} icon={<Clock size={16} />} type="orange" />
                    <ModalStat label="Current Status" value={metadata?.current_status} icon={<Briefcase size={16} />} type="blue" />
                    <ModalStat label="Experience" value={`${metadata?.total_experience} Yrs`} icon={<Award size={16} />} type="green" />
                    <ModalStat label="Phone" value={application.phone} icon={<Phone size={16} />} type="purple" />
                  </div>

                  {/* Sections */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Left Column: Core Intro */}
                    <div className="lg:col-span-12 space-y-10">
                      <div className="bg-gray-50/50 p-8 md:p-10 rounded-[2.5rem] border border-gray-100 relative overflow-hidden group hover:bg-white hover:shadow-2xl hover:shadow-gray-200/50 transition-all">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                          <FileText size={80} className="text-gray-900" />
                        </div>
                        <div className="flex items-center gap-3 mb-6 relative">
                          <div className="w-10 h-10 bg-primary-blue/10 rounded-xl flex items-center justify-center text-primary-blue">
                            <FileText size={18} />
                          </div>
                          <h4 className="text-[12px] font-black text-gray-900 uppercase tracking-widest italic">Professional Introduction</h4>
                        </div>
                        <p className="text-sm md:text-base text-gray-600 leading-relaxed font-medium relative">
                          {metadata?.introduction || "No professional introduction provided for this candidate."}
                        </p>
                      </div>

                      {/* Right Column: Custom Metadata / Answers */}
                      {metadata?.custom_info && metadata.custom_info.length > 0 && (
                        <div className="space-y-6">
                          <div className="flex items-center gap-3 px-2">
                            <div className="w-10 h-10 bg-success-green/10 rounded-xl flex items-center justify-center text-success-green">
                              <Users size={18} />
                            </div>
                            <h4 className="text-[12px] font-black text-gray-900 uppercase tracking-widest italic">Interview Insight Metadata</h4>
                          </div>
                          <div className="grid grid-cols-1 gap-4">
                            {metadata.custom_info.map((info: any, i: number) => (
                              <motion.div
                                key={`custom-info-${application.id}-${i}`}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/50 transition-all flex flex-col gap-3 group"
                              >
                                {typeof info === 'string' ? (
                                  <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 bg-success-green rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                                    <span className="text-[11px] font-black text-gray-900 uppercase tracking-tight">{info}</span>
                                  </div>
                                ) : (
                                  <>
                                    <div className="flex items-start gap-3">
                                      <div className="w-6 h-6 rounded-lg bg-primary-blue/5 flex items-center justify-center text-primary-blue shrink-0 mt-0.5">
                                        <Zap size={12} />
                                      </div>
                                      <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest leading-relaxed">{info.question}</p>
                                    </div>
                                    <div className="pl-9">
                                      <p className="text-sm md:text-base text-gray-900 font-bold leading-relaxed">{info.answer}</p>
                                    </div>
                                  </>
                                )}
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ModalStat({ label, value, icon, type }: { label: string, value: string, icon: JSX.Element, type: 'orange' | 'blue' | 'green' | 'purple' }) {
  const styles = {
    orange: 'bg-orange-50 border-orange-100 text-orange-600',
    blue: 'bg-blue-50 border-blue-100 text-blue-600',
    green: 'bg-green-50 border-green-100 text-green-600',
    purple: 'bg-purple-50 border-purple-100 text-purple-600'
  };

  return (
    <div className={`flex flex-col items-center justify-center p-5 rounded-[1.5rem] border ${styles[type]} transition-transform hover:scale-105 shadow-sm`}>
      <div className="mb-3 opacity-80">{icon}</div>
      <p className="text-[8px] md:text-[9px] font-black opacity-60 uppercase tracking-[0.2em] leading-none mb-1.5">{label}</p>
      <p className="text-xs md:text-sm font-black text-gray-900 uppercase italic tracking-tighter">{value || 'N/A'}</p>
    </div>
  );
}