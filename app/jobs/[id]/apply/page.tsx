'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  Clock,
  Award,
  DollarSign,
  FileText,
  Link as LinkIcon,
  ChevronLeft,
  Loader2,
  CheckCircle2,
  MapPin,
  ArrowRight,
  Upload,
  File,
  X,
  Plus,
  Trash2,
  Send,
  Sparkles,
  Shield,
  Building2,
  Calendar,
  TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '@/lib/axios';
import Link from 'next/link';
import ReCAPTCHA from 'react-google-recaptcha';
import axios from 'axios';

const validationSchema = Yup.object().shape({
  full_name: Yup.string().required('Full name is required'),
  email: Yup.string().email('Invalid email address').required('Email is required'),
  phone: Yup.string().required('Phone number is required'),
  location: Yup.string().required('Location is required'),
  current_status: Yup.string().required('Current status is required'),
  notice_period: Yup.string().required('Notice period is required'),
  total_experience: Yup.number().min(0, 'Experience cannot be negative').required('Experience is required'),
  current_salary: Yup.string().required('Current salary is required'),
  expected_salary: Yup.string().required('Expected salary is required'),
  introduction: Yup.string().min(50, 'Tell us a bit more (min 50 characters)').required('Introduction is required'),
  resume_file: Yup.mixed().required('Resume file is required'),
  portfolio_link: Yup.string().url('Invalid URL'),
  // custom_fields: Yup.array().of(
  //   Yup.object().shape({
  //     label: Yup.string().required('Title is required'),
  //     value: Yup.string().required('Information is required'),
  //   })
  // ),
});

export default function JobApplicationPage() {
  const { id } = useParams();
  const router = useRouter();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [activeSection, setActiveSection] = useState('personal');
  const [isParsing, setIsParsing] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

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

  const handleResumeUpload = async (file: File) => {
    formik.setFieldValue("resume_file", file);
    setIsParsing(true);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const response = await axiosInstance.post('/applications/parse-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      console.log(response.data);

      if (response.data?.success && response.data?.data) {
        const parsed = response.data.data;
        if (parsed.name) formik.setFieldValue('full_name', parsed.name);
        if (parsed.email) formik.setFieldValue('email', parsed.email);
        if (parsed.phone) formik.setFieldValue('phone', parsed.phone);
        if (parsed.portfolio_link) formik.setFieldValue('portfolio_link', parsed.portfolio_link);
        if (parsed.summary) formik.setFieldValue('introduction', parsed.summary);
        if (parsed.total_experience) formik.setFieldValue('total_experience', parsed.total_experience);
      }
    } catch (err) {
      console.warn("Resume parsing service not available or failed.", err);
    } finally {
      setIsParsing(false);
    }
  };

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await axiosInstance.get(`/jobs/ById/${id}`);
        if (response.data.success) {
          console.log(response.data.data);
          setJob(response.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch job info", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const formik = useFormik({
    initialValues: {
      full_name: '',
      email: '',
      phone: '',
      location: '',
      current_status: '',
      notice_period: '',
      total_experience: '',
      current_salary: '',
      expected_salary: '',
      introduction: '',
      resume_file: null,
      portfolio_link: '',
      custom_answers: {} as Record<string, string>,
    },
    validationSchema,
    onSubmit: async (values) => {
      if (!captchaToken) {
        alert('Please complete the reCAPTCHA verification before submitting.');
        return;
      }
      setSubmitting(true);
      try {
        const formData = new FormData();

        formData.append('job_id', String(id));
        formData.append('full_name', values.full_name);
        formData.append('email', values.email);
        formData.append('phone', values.phone);
        formData.append('location', values.location);

        if (values.resume_file) {
          formData.append('resume', values.resume_file);
        }

        const metadata = {
          current_status: values.current_status,
          notice_period: values.notice_period,
          total_experience: values.total_experience,
          current_salary: values.current_salary,
          expected_salary: values.expected_salary,
          introduction: values.introduction,
          portfolio_link: values.portfolio_link,
          custom_info: Object.entries(values.custom_answers).map(([question, answer]) => ({
            question,
            answer
          }))
        };

        formData.append('metadata', JSON.stringify(metadata));
        formData.append('captcha_token', captchaToken);

        const response = await axiosInstance.post('/applications/submit', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        if (response.data.success) {
          setIsSuccess(true);
        }
      } catch (err: any) {
        alert(err.response?.data?.message || "Failed to apply for the job");
        recaptchaRef.current?.reset();
        setCaptchaToken(null);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Scroll to section
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(sectionId);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-6"
        >
          <div className="relative">
            <div className="w-16 h-16 sm:w-20 sm:h-20 border-t-2 border-primary-blue rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 size={24} className="animate-spin text-primary-blue" />
            </div>
            <div className="absolute inset-0 blur-2xl bg-primary-blue/10 rounded-full animate-pulse"></div>
          </div>
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 uppercase tracking-tighter mb-2">Loading...</h2>
            {/* <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.4em] animate-pulse">Establishing Connection</p> */}
          </div>
        </motion.div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-success-green/5 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[50vw] h-[50vw] bg-primary-blue/5 blur-[120px] rounded-full -translate-x-1/2 translate-y-1/2"></div>

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, type: "spring", damping: 15 }}
          className="max-w-xl w-full bg-white rounded-[3rem] p-10 sm:p-16 border border-gray-100 shadow-[0_30px_100px_rgba(0,0,0,0.06)] text-center relative z-10 overflow-hidden group"
        >
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-primary-blue via-success-green to-primary-blue shadow-lg"></div>

          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            className="w-20 h-20 sm:w-28 sm:h-28 bg-success-green/10 text-success-green rounded-[2rem] flex items-center justify-center mx-auto mb-10 border border-success-green/20 relative"
          >
            <div className="absolute inset-0 bg-success-green/10 blur-2xl rounded-full scale-150 animate-pulse"></div>
            <CheckCircle2 size={40} className="sm:w-[50px] sm:h-[50px] relative z-10" />
          </motion.div>

          <h2 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tighter mb-6 uppercase leading-none">
            Application <br /> <span className="text-success-green">Submitted</span>
          </h2>
          <p className="text-gray-500 font-medium mb-12 leading-relaxed text-sm sm:text-lg max-w-sm mx-auto">
            Your application for <span className="text-gray-900 font-black">{job?.role_title}</span> has been successfully sent to the hiring team.
          </p>

          <div className="space-y-4">
            <button
              onClick={() => router.push('/')}
              className="w-full bg-gray-900 text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] text-[11px] hover:bg-primary-blue hover:shadow-[0_20px_50px_rgba(59,130,246,0.3)] transition-all active:scale-95 flex items-center justify-center gap-3 group/btn shadow-2xl"
            >
              Return to home
              <ArrowRight size={18} className="group-hover/btn:translate-x-2 transition-transform" />
            </button>
            {/* <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none mt-4">Node Hash ID: #{Math.floor(Math.random() * 900000) + 100000}</p> */}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 pb-20">
      {/* Enhanced Header */}
      <div className="bg-white/90 backdrop-blur-2xl border-b border-gray-100/50 py-4 sm:py-6 sticky top-0 z-[60] transition-all">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="p-2 sm:p-3 bg-gray-50/50 hover:bg-gray-100 border border-gray-100 rounded-xl sm:rounded-2xl transition-all active:scale-95 text-gray-500 hover:text-primary-blue shadow-sm"
            aria-label="Go back"
          >
            <ChevronLeft size={20} className="sm:w-6 sm:h-6" />
          </button>
          <div className="text-center flex-1 mx-4">
            <h1 className="text-sm sm:text-lg font-black text-gray-900 tracking-tight leading-none">Job Application</h1>
            <p className="text-[8px] sm:text-[10px] font-black text-primary-blue uppercase tracking-[0.2em] mt-1.5 opacity-70 truncate max-w-[200px] sm:max-w-none mx-auto">{job?.role_title}</p>
          </div>
          <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-primary-blue/5 to-white rounded-xl sm:rounded-2xl flex items-center justify-center border border-primary-blue/10 shadow-inner group">
            <Briefcase size={18} className="sm:w-6 sm:h-6 text-primary-blue group-hover:scale-110 transition-transform" />
          </div>
        </div>
      </div>

      {/* Progress Navigation - Enhanced UX */}
      <div className="sticky top-[72px] sm:top-[104px] z-50 bg-white/60 backdrop-blur-xl border-b border-gray-100/50 shadow-sm transition-all">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2 sm:gap-4 overflow-x-auto scrollbar-hide py-1 px-1">
            {[
              { id: 'personal', label: 'Personal', icon: User },
              { id: 'experience', label: 'Experience', icon: Briefcase },
              { id: 'compensation', label: 'Pay', icon: DollarSign },
              { id: 'introduction', label: 'About', icon: FileText }
            ].map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(section.id);
                  }}
                  className={`flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-xl sm:rounded-2xl transition-all duration-300 whitespace-nowrap relative outline-none flex-1 justify-center min-w-[100px] sm:min-w-0 ${isActive
                    ? 'bg-gray-900 text-white shadow-xl shadow-gray-900/20 scale-[1.02]'
                    : 'bg-white/50 text-gray-500 hover:bg-white border border-gray-100 hover:border-primary-blue/30 shadow-sm hover:scale-[1.01]'
                    }`}
                >
                  <Icon size={14} className={`sm:w-4 sm:h-4 ${isActive ? 'text-primary-blue' : 'text-gray-400'}`} />
                  <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest">{section.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-8 sm:mt-12">
        <form onSubmit={formik.handleSubmit} className="space-y-8 sm:space-y-10">

          {/* Section: Personal Info */}
          <motion.div
            id="personal"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-10 lg:p-12 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.08)] transition-all duration-500 border border-gray-100/80 group/section"
          >
            <div className="flex items-center gap-3 sm:gap-4 mb-8 sm:mb-10">
              <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-primary-blue/10 to-transparent rounded-xl sm:rounded-2xl flex items-center justify-center border border-primary-blue/5">
                <User size={18} className="sm:w-6 sm:h-6 text-primary-blue" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight uppercase tracking-widest leading-none">Personal Data</h2>
                <p className="text-[8px] sm:text-[10px] font-black text-gray-300 uppercase tracking-widest mt-1.5">Identification Matrix</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
              <div className="sm:col-span-2 space-y-2.5 mb-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] sm:text-[11px] font-black text-gray-700 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Sparkles size={12} className="text-primary-blue" />
                    Smart Resume Upload (PDF)
                  </label>
                  {isParsing && <span className="text-[9px] font-bold text-primary-blue animate-pulse uppercase tracking-widest">Extracting Data...</span>}
                </div>
                <div
                  className={`relative group/upload border-2 border-dashed rounded-2xl sm:rounded-[2.5rem] p-8 sm:p-16 transition-all duration-500 flex items-center justify-center bg-gray-50/30 ${formik.values.resume_file
                    ? 'border-success-green bg-success-green/5'
                    : formik.touched.resume_file && formik.errors.resume_file
                      ? 'border-red-500 bg-red-50/10 shadow-[0_0_20px_rgba(239,68,68,0.05)]'
                      : isParsing
                        ? 'border-primary-blue bg-primary-blue/5 shadow-inner animate-[pulse_3s_infinite]'
                        : 'border-gray-100 hover:border-primary-blue/50 hover:bg-white hover:shadow-xl hover:shadow-gray-900/[0.02] cursor-pointer'
                    }`}
                >
                  <input
                    type="file"
                    accept=".pdf"
                    disabled={isParsing}
                    onChange={(event) => {
                      if (event.currentTarget.files && event.currentTarget.files[0]) {
                        handleResumeUpload(event.currentTarget.files[0]);
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
                  />

                  {isParsing ? (
                    <div className="flex flex-col items-center justify-center py-4 text-center pointer-events-none">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white shadow-2xl border border-primary-blue/10 rounded-[2rem] flex items-center justify-center text-primary-blue mb-6 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-tr from-primary-blue/20 to-transparent animate-spin-slow opacity-30"></div>
                        <Loader2 size={32} className="animate-spin relative z-10" />
                      </div>
                      <p className="text-[11px] sm:text-xs font-black text-primary-blue uppercase tracking-[0.3em] animate-pulse">Extracting Data...</p>
                      <p className="text-[9px] font-bold text-gray-400 mt-3 tracking-widest opacity-60">AI Intelligence is parsing your document</p>
                    </div>
                  ) : formik.values.resume_file ? (
                    <div className="flex items-center justify-between gap-6 w-full max-w-lg mx-auto bg-white p-4 sm:p-6 rounded-3xl border border-success-green/20 shadow-xl shadow-success-green/[0.02]">
                      <div className="flex items-center gap-5 overflow-hidden flex-1">
                        <div className="w-14 h-14 bg-success-green/10 text-success-green rounded-2xl flex items-center justify-center shrink-0 border border-success-green/10">
                          <File size={24} />
                        </div>
                        <div className="overflow-hidden flex-1 text-left">
                          <p className="text-xs sm:text-sm font-black text-gray-900 truncate uppercase tracking-tight">{(formik.values.resume_file as File).name}</p>
                          <p className="text-[10px] font-black text-success-green uppercase tracking-widest mt-1.5 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-success-green animate-pulse"></span>
                            {(formik.values.resume_file as File).size < 1024 * 1024 ? Math.round((formik.values.resume_file as File).size / 1024) + ' KB' : ((formik.values.resume_file as File).size / (1024 * 1024)).toFixed(2) + ' MB'} • SECURED
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          formik.setFieldValue("resume_file", null);
                        }}
                        className="w-12 h-12 flex items-center justify-center bg-red-50 hover:bg-red-500 hover:text-white border border-red-100 rounded-2xl text-red-500 transition-all z-20 shrink-0 shadow-sm"
                        aria-label="Remove uploaded file"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-6 text-center pointer-events-none">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white shadow-xl shadow-gray-900/[0.03] border border-gray-50 rounded-[2rem] flex items-center justify-center text-gray-300 group-hover/upload:text-primary-blue group-hover/upload:scale-110 group-hover/upload:rotate-6 group-hover/upload:shadow-primary-blue/20 transition-all duration-500 mb-6">
                        <Upload size={32} />
                      </div>
                      <p className="text-[11px] sm:text-xs font-black text-gray-900 uppercase tracking-[0.2em] group-hover/upload:text-primary-blue transition-colors">Drop your CV for Smart Autofill</p>
                      <p className="text-[9px] font-black text-gray-400 mt-3 tracking-[0.2em] uppercase opacity-60">PDF Format • 10MB Limit</p>
                    </div>
                  )}
                </div>
                {formik.touched.resume_file && formik.errors.resume_file && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                    className="text-[9px] sm:text-[10px] text-red-500 font-bold ml-1 mt-1"
                  >
                    {String(formik.errors.resume_file)}
                  </motion.p>
                )}
              </div>

              <InputField
                label="Full Name"
                icon={<User size={16} />}
                placeholder="Ex. Mohsan Ali"
                {...formik.getFieldProps('full_name')}
                error={formik.touched.full_name && formik.errors.full_name ? String(formik.errors.full_name) : undefined}
              />
              <InputField
                label="Email"
                icon={<Mail size={16} />}
                type="email"
                placeholder="you@domain.com"
                {...formik.getFieldProps('email')}
                error={formik.touched.email && formik.errors.email ? String(formik.errors.email) : undefined}
              />
              <InputField
                label="Contact Number"
                icon={<Phone size={16} />}
                placeholder="+92 300 1234567"
                {...formik.getFieldProps('phone')}
                error={formik.touched.phone && formik.errors.phone ? String(formik.errors.phone) : undefined}
              />
              <SelectField
                label="Location"
                icon={<MapPin size={16} />}
                {...formik.getFieldProps('location')}
                error={formik.touched.location && formik.errors.location ? String(formik.errors.location) : undefined}
              >
                <option value="">Select City</option>
                {loadingCities ? (
                  <option disabled>Loading cities...</option>
                ) : (
                  cities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))
                )}
              </SelectField>
            </div>
          </motion.div>

          {/* Section: Professional Details */}
          <motion.div
            id="experience"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-10 lg:p-12 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.08)] transition-all duration-500 border border-gray-100/80 group/section"
          >
            <div className="flex items-center gap-3 sm:gap-4 mb-8 sm:mb-10">
              <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-xl sm:rounded-2xl flex items-center justify-center border border-indigo-500/5">
                <Briefcase size={18} className="sm:w-6 sm:h-6 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight uppercase tracking-widest leading-none">Career Roadmap</h2>
                <p className="text-[8px] sm:text-[10px] font-black text-gray-300 uppercase tracking-widest mt-1.5">Experience Timeline</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
              <SelectField
                label="Current Professional Status"
                icon={<Briefcase size={16} />}
                {...formik.getFieldProps('current_status')}
                error={formik.touched.current_status && formik.errors.current_status ? String(formik.errors.current_status) : undefined}
              >
                <option value="">Select Status</option>
                <option value="employed">Currently Employed</option>
                <option value="open_to_work">Open to Work / Unemployed</option>
                <option value="student">Student / Recent Graduate</option>
                <option value="freelance">Freelancing / Contract</option>
              </SelectField>

              <SelectField
                label="Availability / Notice Period"
                icon={<Clock size={16} />}
                {...formik.getFieldProps('notice_period')}
                error={formik.touched.notice_period && formik.errors.notice_period ? String(formik.errors.notice_period) : undefined}
              >
                <option value="">Select Notice Period</option>
                <option value="immediate">Immediate Availability</option>
                <option value="15_days">15 Days or less</option>
                <option value="1_month">1 Month</option>
                <option value="2_months">2 Months</option>
                <option value="negotiable">Negotiable</option>
              </SelectField>

              <InputField
                label="Total Years of Experience"
                icon={<Award size={16} />}
                type="number"
                placeholder="e.g., 3"
                {...formik.getFieldProps('total_experience')}
                error={formik.touched.total_experience && formik.errors.total_experience ? String(formik.errors.total_experience) : undefined}
              />
              <InputField
                label="Portfolio / LinkedIn URL"
                icon={<LinkIcon size={16} />}
                placeholder="https://linkedin.com/in/username"
                {...formik.getFieldProps('portfolio_link')}
                error={formik.touched.portfolio_link && formik.errors.portfolio_link ? String(formik.errors.portfolio_link) : undefined}
              />
            </div>
          </motion.div>

          {/* Section: Financial Expectations */}
          <motion.div
            id="compensation"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-10 lg:p-12 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.08)] transition-all duration-500 border border-gray-100/80 group/section"
          >
            <div className="flex items-center gap-3 sm:gap-4 mb-8 sm:mb-10">
              <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-amber-500/10 to-transparent rounded-xl sm:rounded-2xl flex items-center justify-center border border-amber-500/5">
                <DollarSign size={18} className="sm:w-6 sm:h-6 text-amber-600" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight uppercase tracking-widest leading-none">Pay & Benefits</h2>
                <p className="text-[8px] sm:text-[10px] font-black text-gray-300 uppercase tracking-widest mt-1.5">Compensation</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
              <InputField
                label="Current Monthly Salary (PKR)"
                icon={<DollarSign size={16} />}
                placeholder="e.g., 80,000"
                {...formik.getFieldProps('current_salary')}
                error={formik.touched.current_salary && formik.errors.current_salary ? String(formik.errors.current_salary) : undefined}
              />
              <div className="space-y-3">
                <InputField
                  label="Expected Monthly Salary (PKR)"
                  icon={<TrendingUp size={16} />}
                  placeholder="e.g., 100,000"
                  {...formik.getFieldProps('expected_salary')}
                  error={formik.touched.expected_salary && formik.errors.expected_salary ? String(formik.errors.expected_salary) : undefined}
                />
                {job?.budget && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2.5 px-4 py-2.5 bg-primary-blue/5 rounded-2xl border border-primary-blue/10 w-fit"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-primary-blue animate-pulse" />
                    <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest leading-none">
                      Job Budget: <span className="text-primary-blue">{job.budget}</span>
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Section: Tell us about yourself */}
          <motion.div
            id="introduction"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-10 lg:p-12 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.08)] transition-all duration-500 border border-gray-100/80 group/section"
          >
            <div className="flex items-center gap-3 sm:gap-4 mb-8 sm:mb-10">
              <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-purple-500/10 to-transparent rounded-xl sm:rounded-2xl flex items-center justify-center border border-purple-500/5">
                <FileText size={18} className="sm:w-6 sm:h-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight uppercase tracking-widest leading-none">Candidate introduction</h2>
                <p className="text-[8px] sm:text-[10px] font-black text-gray-300 uppercase tracking-widest mt-1.5">Self-Pitch</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="text-[10px] sm:text-[11px] font-black text-gray-700 uppercase tracking-widest ml-1">Tell us about yourself (Min 50 characters)</label>
              <textarea
                rows={6}
                {...formik.getFieldProps('introduction')}
                className={`w-full bg-white border-2 ${formik.touched.introduction && formik.errors.introduction
                  ? 'border-red-500 bg-red-50/10 ring-4 ring-red-500/10'
                  : 'border-gray-100 shadow-sm focus:border-primary-blue focus:shadow-[0_8px_30px_rgb(0,0,0,0.06)] focus:ring-4 focus:ring-primary-blue/10 hover:border-gray-300'
                  } rounded-xl sm:rounded-2xl p-4 sm:p-5 outline-none transition-all duration-300 font-bold text-[13px] sm:text-[15px] text-gray-900 placeholder:text-gray-300`}
                placeholder="Tell us what makes you the perfect fit for this role. Share your achievements, skills, and why you're excited about this opportunity..."
              />
              <div className="flex justify-between items-center">
                {formik.touched.introduction && formik.errors.introduction && (
                  <p className="text-[10px] text-red-500 font-bold">{String(formik.errors.introduction)}</p>
                )}
                <p className="text-[8px] text-gray-400 ml-auto">
                  {formik.values.introduction.length}/50 characters minimum
                </p>
              </div>
            </div>
          </motion.div>

          {/* Section: Custom Screening Questions */}
          {job?.custom_questions && job.custom_questions.length > 0 && (
            <motion.div
              id="custom-questions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="bg-white rounded-[2rem] sm:rounded-[3rem] p-6 sm:p-10 lg:p-12 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgb(0,0,0,0.08)] border border-gray-100/80 group/section"
            >
              <div className="flex items-center gap-3 sm:gap-4 mb-8 sm:mb-12">
                <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500/10 to-transparent rounded-xl sm:rounded-2xl flex items-center justify-center border border-blue-500/5">
                  <Sparkles size={18} className="sm:w-6 sm:h-6 text-blue-500" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight uppercase tracking-widest leading-none">Specific screening criteria</h2>
                  <p className="text-[8px] sm:text-[10px] font-black text-gray-300 uppercase tracking-widest mt-1.5">Culture Check</p>
                </div>
              </div>

              <div className="space-y-8">
                {job.custom_questions.map((question: string, index: number) => (
                  <div key={index} className="space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-gray-900 text-white rounded-lg flex items-center justify-center text-[10px] font-black mt-0.5">
                        {index + 1}
                      </span>
                      <label className="text-xs sm:text-sm font-black text-gray-800 leading-relaxed">
                        {question}
                      </label>
                    </div>
                    <textarea
                      rows={3}
                      onChange={(e) => {
                        const currentAnswers = { ...formik.values.custom_answers };
                        currentAnswers[question] = e.target.value;
                        formik.setFieldValue('custom_answers', currentAnswers);
                      }}
                      value={formik.values.custom_answers[question] || ''}
                      className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl sm:rounded-2xl p-4 sm:p-5 outline-none transition-all duration-300 font-bold text-[13px] sm:text-[14px] text-gray-900 placeholder:text-gray-300 focus:border-primary-blue focus:bg-white focus:shadow-inner"
                      placeholder="Enter your response here..."
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Additional Intelligence Section - COMMENTED OUT */}
          {/* <div className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-gray-100 group hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary-blue/5 rounded-xl flex items-center justify-center text-primary-blue">
                  <Plus size={20} />
                </div>
                <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase tracking-widest">Additional Assets</h2>
              </div>
              <button 
                type="button"
                onClick={() => {
                  const currentFields = [...formik.values.custom_fields];
                  currentFields.push({ label: '', value: '' });
                  formik.setFieldValue('custom_fields', currentFields);
                }}
                className="px-4 py-2 bg-gray-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-primary-blue transition-all flex items-center gap-2"
              >
                <Plus size={14} />
                Add Field
              </button>
            </div>
            
            <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-8 leading-relaxed">
              Add any extra context, certificates, or links that strengthen your transmission.
            </p>

            <div className="space-y-6">
              <AnimatePresence>
                {formik.values.custom_fields.map((field, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start bg-gray-50/50 p-4 rounded-3xl border border-gray-100"
                  >
                    <div className="md:col-span-4">
                      <input 
                        placeholder="Title (e.g. GitHub)"
                        className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-xs font-bold text-gray-900 outline-none focus:border-primary-blue transition-all"
                        value={field.label}
                        onChange={(e) => {
                          const fields = [...formik.values.custom_fields];
                          fields[index].label = e.target.value;
                          formik.setFieldValue('custom_fields', fields);
                        }}
                      />
                    </div>
                    <div className="md:col-span-7">
                      <input 
                        placeholder="Details or URL"
                        className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-xs font-bold text-gray-900 outline-none focus:border-primary-blue transition-all"
                        value={field.value}
                        onChange={(e) => {
                          const fields = [...formik.values.custom_fields];
                          fields[index].value = e.target.value;
                          formik.setFieldValue('custom_fields', fields);
                        }}
                      />
                    </div>
                    <div className="md:col-span-1 flex justify-end">
                      <button 
                        type="button"
                        onClick={() => {
                          const fields = [...formik.values.custom_fields];
                          fields.splice(index, 1);
                          formik.setFieldValue('custom_fields', fields);
                        }}
                        className="p-3 text-gray-300 hover:text-red-500 hover:bg-white rounded-xl transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {formik.values.custom_fields.length === 0 && (
                <div className="text-center py-10 border border-dashed border-gray-100 rounded-[2rem]">
                  <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">No additional assets defined.</p>
                </div>
              )}
            </div>
          </div> */}

          {/* reCAPTCHA + Submit - Enhanced visual layout */}
          <div className="flex flex-col items-center gap-8 pt-8 pb-12 sm:pb-20">
            <div className="bg-white rounded-[2rem] sm:rounded-[3.5rem] p-8 sm:p-12 shadow-[0_4px_25px_rgb(0,0,0,0.03)] border border-gray-100/80 w-full flex flex-col items-center gap-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-1000"></div>

              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-green-50 flex items-center justify-center text-green-500">
                  <Shield size={20} />
                </div>
                <div>
                  <p className="text-[10px] sm:text-[11px] font-black text-gray-900 uppercase tracking-[0.2em]">Security Protocol</p>
                  <p className="text-[8px] font-black text-gray-300 uppercase tracking-[0.2em] mt-0.5">Verification Required</p>
                </div>
              </div>

              <div className="relative z-10 w-full flex justify-center">
                <div className="transform hover:scale-[1.02] transition-transform duration-500">
                  <ReCAPTCHA
                    ref={recaptchaRef}
                    sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
                    onChange={(token) => setCaptchaToken(token)}
                    onExpired={() => setCaptchaToken(null)}
                  />
                </div>
              </div>
            </div>

            <div className="w-full sm:w-auto relative group">
              <div className="absolute inset-0 bg-primary-blue blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <button
                type="submit"
                disabled={submitting || !formik.isValid || !captchaToken}
                className="relative w-full sm:min-w-[400px] bg-gray-900 text-white py-6 sm:py-8 px-12 rounded-[2rem] font-black uppercase tracking-[0.3em] text-[11px] sm:text-xs transition-all duration-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-4 hover:bg-primary-blue hover:shadow-[0_20px_50px_rgba(59,130,246,0.3)] hover:-translate-y-1 active:translate-y-0.5 shadow-2xl shadow-gray-900/10 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0 -translate-x-full group-hover:animate-shimmer"></div>
                {submitting ? (
                  <>
                    <Loader2 className="animate-spin w-5 h-5" />
                    TRANSMITTING DATA...
                  </>
                ) : (
                  <>
                    SEND APPLICATION
                    <Send size={18} className="group-hover:translate-x-2 group-hover:-translate-y-1 transition-transform" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-3 mt-8 opacity-40">
                <Sparkles size={14} className="text-primary-blue" />
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-500">End-to-End Encrypted</p>
              </div>
            </div>
          </div>
          {/* <div className="pt-2 sm:pt-4 pb-12 sm:pb-20">
            <div className="bg-white rounded-[2rem] sm:rounded-[3rem] p-8 sm:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-500 border border-gray-100/80 text-center flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary-blue/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
              
              <div className="w-14 h-14 bg-gradient-to-br from-gray-50 to-gray-100 rounded-[1.2rem] flex items-center justify-center mb-6 shadow-inner border border-white">
                <Sparkles size={24} className="text-primary-blue" />
              </div>
              
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight uppercase tracking-widest mb-3 relative z-10">Confirm & Transmit</h2>
              <p className="text-xs sm:text-sm text-gray-500 font-bold mb-10 max-w-md mx-auto leading-relaxed relative z-10">
                Please double check your details. Once submitted, your profile will be securely beamed directly to our talent matrix.
              </p>
              
              <button 
                type="submit"
                disabled={submitting || !formik.isValid}
                className="w-full sm:w-auto sm:min-w-[320px] bg-gradient-to-r from-gray-900 to-gray-800 text-white py-5 sm:py-6 px-10 rounded-2xl font-black uppercase tracking-widest text-[11px] sm:text-xs hover:from-primary-blue hover:to-primary-blue-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 active:scale-[0.98] shadow-xl shadow-gray-900/10 hover:shadow-primary-blue/30 relative z-10"
              >
                {submitting ? (
                  <>
                    <Loader2 className="animate-spin w-5 h-5" />
                    Uploading Matrix Data...
                  </>
                ) : (
                  <>
                    Send Secure Transmission
                    <Send size={16} />
                  </>
                )}
              </button>
              
              <div className="flex items-center justify-center gap-2 mt-8 text-gray-400 relative z-10">
                <Shield size={14} className="text-green-500" />
                <p className="text-[10px] sm:text-[11px] font-black tracking-widest uppercase">
                  End-to-End Encrypted & Secure
                </p>
              </div>
            </div>
          </div> */}

        </form>
      </div>
    </div>
  );
}

// Enhanced InputField Component
function InputField({ label, icon, error, ...props }: any) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="space-y-2.5">
      <label className="text-[10px] sm:text-[11px] font-black text-gray-700 uppercase tracking-widest ml-1">{label}</label>
      <div className={`relative group/field transition-all duration-300 ${isFocused ? 'transform scale-[1.02]' : ''}`}>
        <div className={`absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 transition-colors duration-300 z-10 ${isFocused ? 'text-primary-blue scale-110' : 'text-gray-400 group-hover/field:text-gray-500'
          }`}>
          {icon}
        </div>
        <input
          {...props}
          onFocus={() => setIsFocused(true)}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
          className={`w-full bg-white border-2 relative z-0 ${error
            ? 'border-red-500 bg-red-50/10 ring-4 ring-red-500/10'
            : isFocused
              ? 'border-primary-blue shadow-[0_8px_30px_rgb(0,0,0,0.06)] ring-4 ring-primary-blue/10'
              : 'border-gray-100 shadow-sm hover:border-gray-300'
            } rounded-xl sm:rounded-2xl py-3.5 sm:py-4 pl-11 sm:pl-12 pr-4 outline-none transition-all duration-300 font-bold text-[13px] sm:text-[15px] text-gray-900 placeholder:text-gray-300`}
        />
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[9px] sm:text-[10px] text-red-500 font-bold ml-1"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}

// Enhanced SelectField Component
function SelectField({ label, icon, error, children, ...props }: any) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="space-y-2.5">
      <label className="text-[10px] sm:text-[11px] font-black text-gray-700 uppercase tracking-widest ml-1">{label}</label>
      <div className={`relative group/field transition-all duration-300 ${isFocused ? 'transform scale-[1.02]' : ''}`}>
        <div className={`absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 transition-colors duration-300 z-10 ${isFocused ? 'text-primary-blue scale-110' : 'text-gray-400 group-hover/field:text-gray-500'
          }`}>
          {icon}
        </div>
        <select
          {...props}
          onFocus={() => setIsFocused(true)}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
          className={`w-full bg-white border-2 relative z-0 ${error
            ? 'border-red-500 bg-red-50/10 ring-4 ring-red-500/10'
            : isFocused
              ? 'border-primary-blue shadow-[0_8px_30px_rgb(0,0,0,0.06)] ring-4 ring-primary-blue/10'
              : 'border-gray-100 shadow-sm hover:border-gray-300'
            } rounded-xl sm:rounded-2xl py-3.5 sm:py-4 pl-11 sm:pl-12 pr-10 outline-none transition-all duration-300 font-bold text-[13px] sm:text-[15px] text-gray-900 appearance-none cursor-pointer`}
        >
          {children}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
          <ChevronLeft className={`-rotate-90 transition-all duration-300 ${isFocused ? 'text-primary-blue scale-110' : 'text-gray-300'}`} size={14} />
        </div>
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[9px] sm:text-[10px] text-red-500 font-bold ml-1"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}