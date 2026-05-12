'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  DollarSign,
  Award,
  Zap,
  FileText,
  UploadCloud,
  Video,
  AtSign,
  User,
  ExternalLink,
  Plus,
  X,
  Loader2,
  AlertCircle,
  Layers,
  Dna,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '@/lib/axios';
import Link from 'next/link';

const validationSchema = Yup.object().shape({
  role: Yup.string().required('Role title is required'),
  description: Yup.string().required('Job description is required'),
  budget: Yup.string(),
  skills: Yup.array().of(Yup.string()).min(1, 'Add at least one skill'),
  custom_questions: Yup.array().of(Yup.string()),
  location: Yup.string().required('Location is required'),
  experience: Yup.string(),
  remote_onsite: Yup.string().oneOf(['remote', 'onsite', 'hybrid']).required('Required'),
  assessment_file: Yup.mixed().nullable(),
  assessment_format: Yup.string().required('Assessment format required'),
  stage_mode: Yup.string().required('Stage mode required'),
  weight_config: Yup.object().shape({
    form: Yup.number().min(0).max(100).required(),
    video: Yup.number().min(0).max(100).required(),
    technical: Yup.number().min(0).max(100).required(),
  }).test('total-100', 'Weights must sum to 100', (val: any) => {
    return (val.form + val.video + val.technical) === 100;
  }),
  interviewer_email: Yup.string().email('Invalid email').required('Required'),
  interviewer_name: Yup.string().required('Required'),
  interview_platform: Yup.string().oneOf(['zoom', 'google_meet', 'other']).required('Required'),
  meet_link: Yup.string().when('interview_platform', {
    is: 'google_meet',
    then: (schema) => schema.required('Google Meet link is required'),
    otherwise: (schema) => schema.optional(),
  }),
});

export default function CreateJobPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [questionInput, setQuestionInput] = useState('');

  const formik = useFormik({
    initialValues: {
      role: '',
      description: '',
      budget: '',
      skills: [] as string[],
      custom_questions: [] as string[],
      location: '',
      experience: '',
      remote_onsite: 'remote',
      assessment_file: null as File | null,
      assessment_format: '2-stage',
      stage_mode: 'multi_stage',
      weight_config: {
        form: 20,
        video: 30,
        technical: 50
      },
      interviewer_email: '',
      interviewer_name: '',
      interview_platform: 'zoom',
      meet_link: ''
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setError(null);
      try {
        let payload: any = values;
        let config = {};

        if (values.assessment_file) {
          const formData = new FormData();
          Object.entries(values).forEach(([key, value]) => {
            if (key === 'weight_config' || key === 'skills' || key === 'custom_question') {
              formData.append(key, JSON.stringify(value));
            } else if (value !== null && value !== undefined) {
              formData.append(key, value as any);
            }
          });
          payload = formData;
          config = { headers: { 'Content-Type': 'multipart/form-data' } };
        }

        const response = await axiosInstance.post('/jobs/create', payload, config);
        if (response.data.success) {
          setSuccess(true);
          setTimeout(() => {
            router.push('/dashboard/recruitment');
          }, 2000);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to deploy protocol. Verify inputs.');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const addSkill = () => {
    if (skillInput && !formik.values.skills.includes(skillInput)) {
      formik.setFieldValue('skills', [...formik.values.skills, skillInput]);
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    formik.setFieldValue('skills', formik.values.skills.filter(s => s !== skill));
  };

  const addQuestion = () => {
    if (questionInput.trim() && !formik.values.custom_questions.includes(questionInput.trim())) {
      formik.setFieldValue('custom_questions', [...formik.values.custom_questions, questionInput.trim()]);
      setQuestionInput('');
    }
  };

  const removeQuestion = (question: string) => {
    formik.setFieldValue('custom_questions', formik.values.custom_questions.filter(q => q !== question));
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-6">
          <Link href="/dashboard/recruitment" className="p-3 bg-white border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all active:scale-90">
            <ArrowLeft size={20} className="text-gray-400" />
          </Link>
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight italic uppercase">Create New Job</h1>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">ADD A NEW POSITION</p>
          </div>
        </div>
      </div>

      <form onSubmit={formik.handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Form Details */}
        <div className="lg:col-span-8 space-y-8">

          <div className="bg-white/80 backdrop-blur-xl border border-white p-10 rounded-[3rem] shadow-xl shadow-gray-200/20">
            <div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-50">
              <div className="w-12 h-12 bg-primary-blue/5 rounded-2xl flex items-center justify-center text-primary-blue">
                <Briefcase size={24} />
              </div>
              <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase italic">ROLE INFORMATION</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Job Title / Role</label>
                <input
                  {...formik.getFieldProps('role')}
                  placeholder="e.g. Senior Frontend Engineer"
                  className="w-full bg-gray-50/50 border border-gray-100 focus:border-primary-blue rounded-2xl py-4 px-6 outline-none transition-all font-bold text-gray-900 shadow-inner"
                />
                {formik.touched.role && formik.errors.role && (
                  <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mt-1 ml-2">{formik.errors.role}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Location Information </label>
                <div className="relative group">
                  <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4" />
                  <input
                    {...formik.getFieldProps('location')}
                    placeholder="City, Country"
                    className="w-full bg-gray-50/50 border border-gray-100 focus:border-primary-blue rounded-2xl py-4 pl-12 pr-6 outline-none transition-all font-bold text-gray-900 shadow-inner"
                  />
                </div>
                {formik.touched.location && formik.errors.location && (
                  <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mt-1 ml-2">{formik.errors.location}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Work Type</label>
                <div className="flex gap-2 p-1.5 bg-gray-50 rounded-2xl border border-gray-100 shadow-inner">
                  {['remote', 'onsite', 'hybrid'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        formik.setFieldValue('remote_onsite', mode);
                        if (mode === 'remote') {
                          formik.setFieldValue('location', 'Remote');
                        }
                      }}
                      className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${formik.values.remote_onsite === mode
                        ? 'bg-white text-primary-blue shadow-sm border border-gray-100'
                        : 'text-gray-400 hover:text-gray-600'
                        }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Experience (Optional)</label>
                <div className="relative group">
                  <Award className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4" />
                  <input
                    {...formik.getFieldProps('experience')}
                    placeholder="e.g. 5+ Years"
                    className="w-full bg-gray-50/50 border border-gray-100 focus:border-primary-blue rounded-2xl py-4 pl-12 pr-6 outline-none transition-all font-bold text-gray-900 shadow-inner"
                  />
                </div>
                {formik.touched.experience && formik.errors.experience && (
                  <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mt-1 ml-2">{formik.errors.experience}</p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Job Description</label>
                <div className="relative group">
                  <FileText className="absolute left-5 top-6 -translate-y-1/2 text-gray-300 w-4 h-4" />
                  <textarea
                    {...formik.getFieldProps('description')}
                    placeholder="Describe the responsibilities, requirements, and benefits..."
                    className="w-full bg-gray-50/50 border border-gray-100 focus:border-primary-blue rounded-2xl py-4 pl-12 pr-6 outline-none transition-all font-bold text-gray-900 shadow-inner min-h-[120px] resize-y"
                  />
                </div>
                {formik.touched.description && formik.errors.description && (
                  <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mt-1 ml-2">{formik.errors.description as string}</p>
                )}
              </div>
            </div>
          </div>


          <div className="bg-white/80 backdrop-blur-xl border border-white p-10 rounded-[3rem] shadow-xl shadow-gray-200/20">
            <div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-50">
              <div className="w-12 h-12 bg-success-green/5 rounded-2xl flex items-center justify-center text-success-green">
                <Zap size={24} />
              </div>
              <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase italic">Skills & Budget</h2>
            </div>

            <div className="space-y-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Required Skills</label>
                <div className="flex gap-4">
                  <input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                    placeholder="Add technological skill (e.g. React)..."
                    className="flex-1 bg-gray-50/50 border border-gray-100 focus:border-primary-blue rounded-2xl py-4 px-6 outline-none transition-all font-bold text-gray-900 shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="p-5 bg-gray-900 text-white rounded-2xl hover:bg-primary-blue transition-all active:scale-95"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-3">
                  <AnimatePresence>
                    {formik.values.skills.map(skill => (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        key={skill}
                        className="px-4 py-2 bg-primary-blue/5 border border-primary-blue/10 text-primary-blue rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2"
                      >
                        {skill}
                        <button type="button" onClick={() => removeSkill(skill)}><X size={12} /></button>
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </div>
                {formik.touched.skills && formik.errors.skills && (
                  <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mt-1 ml-2">{formik.errors.skills as string}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Budget (Optional)</label>
                <div className="relative group">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 font-black text-[11px] tracking-wider">PKR</span>
                  <input
                    {...formik.getFieldProps('budget')}
                    placeholder="e.g. 80k - 120k"
                    className="w-full bg-gray-50/50 border border-gray-100 focus:border-primary-blue rounded-2xl py-4 pl-14 pr-6 outline-none transition-all font-bold text-gray-900 shadow-inner"
                  />
                </div>
                {formik.touched.budget && formik.errors.budget && (
                  <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mt-1 ml-2">{formik.errors.budget}</p>
                )}
              </div>

              <div className="space-y-4 pt-6 border-t border-gray-50">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Custom Screening Questions</label>
                <div className="flex gap-4">
                  <input
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addQuestion(); } }}
                    placeholder="Add a custom question for candidates..."
                    className="flex-1 bg-gray-50/50 border border-gray-100 focus:border-primary-blue rounded-2xl py-4 px-6 outline-none transition-all font-bold text-gray-900 shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={addQuestion}
                    className="p-5 bg-gray-900 text-white rounded-2xl hover:bg-primary-blue transition-all active:scale-95"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="space-y-3">
                  <AnimatePresence>
                    {formik.values.custom_questions.map((question, index) => (
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        key={question}
                        className="p-4 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-[10px] font-black text-primary-blue bg-primary-blue/5 w-6 h-6 rounded-lg flex items-center justify-center">{index + 1}</span>
                          <span className="text-sm font-bold text-gray-700">{question}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeQuestion(question)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                        >
                          <X size={16} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          {/* Interview Information */}
          <div className="bg-white/80 backdrop-blur-xl border border-white p-10 rounded-[3rem] shadow-xl shadow-gray-200/20">
            <div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-50">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-500">
                <Video size={24} />
              </div>
              <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase italic">Interview Details</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Interviewer Name</label>
                <div className="relative group">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4" />
                  <input
                    {...formik.getFieldProps('interviewer_name')}
                    placeholder="e.g. John Doe"
                    className="w-full bg-gray-50/50 border border-gray-100 focus:border-primary-blue rounded-2xl py-4 pl-12 pr-6 outline-none transition-all font-bold text-gray-900 shadow-inner"
                  />
                </div>
                {formik.touched.interviewer_name && formik.errors.interviewer_name && (
                  <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mt-1 ml-2">{formik.errors.interviewer_name}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Interviewer Email</label>
                <div className="relative group">
                  <AtSign className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4" />
                  <input
                    {...formik.getFieldProps('interviewer_email')}
                    placeholder="interviewer@company.com"
                    className="w-full bg-gray-50/50 border border-gray-100 focus:border-primary-blue rounded-2xl py-4 pl-12 pr-6 outline-none transition-all font-bold text-gray-900 shadow-inner"
                  />
                </div>
                {formik.touched.interviewer_email && formik.errors.interviewer_email && (
                  <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mt-1 ml-2">{formik.errors.interviewer_email}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Interview Platform</label>
                <div className="flex gap-2 p-1.5 bg-gray-50 rounded-2xl border border-gray-100 shadow-inner">
                  {['zoom', 'google_meet'].map((platform) => (
                    <button
                      key={platform}
                      type="button"
                      onClick={() => formik.setFieldValue('interview_platform', platform)}
                      className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${formik.values.interview_platform === platform
                          ? 'bg-white text-primary-blue shadow-sm border border-gray-100'
                          : 'text-gray-400 hover:text-gray-600'
                        }`}
                    >
                      {platform.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {formik.values.interview_platform === 'google_meet' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, height: 0 }}
                    animate={{ opacity: 1, scale: 1, height: 'auto' }}
                    exit={{ opacity: 0, scale: 0.95, height: 0 }}
                    className="space-y-2 overflow-hidden"
                  >
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Google Meet Link</label>
                    <div className="relative group">
                      <ExternalLink className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4" />
                      <input
                        {...formik.getFieldProps('meet_link')}
                        placeholder="https://meet.google.com/..."
                        className="w-full bg-gray-50/50 border border-gray-100 focus:border-primary-blue rounded-2xl py-4 pl-12 pr-6 outline-none transition-all font-bold text-gray-900 shadow-inner"
                      />
                    </div>
                    {formik.touched.meet_link && formik.errors.meet_link && (
                      <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mt-1 ml-2">{formik.errors.meet_link}</p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Right Side: Configuration & Summary */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white/80 backdrop-blur-xl border border-white p-8 rounded-[3rem] shadow-xl shadow-gray-200/20">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-10 h-10 bg-warning-orange/5 rounded-xl flex items-center justify-center text-warning-orange">
                <Dna size={20} />
              </div>
              <h2 className="text-sm font-black text-gray-900 tracking-tight uppercase italic">Assessment Logic</h2>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase tracking-widest text-gray-400">Stage Mode</label>
                <select
                  name="stage_mode"
                  value={formik.values.stage_mode}
                  onChange={(e) => {
                    const val = e.target.value;
                    formik.setFieldValue('stage_mode', val);
                    if (val === 'same_session') {
                      formik.setFieldValue('assessment_format', '1-stage');
                      formik.setFieldValue('weight_config', {
                        form: 0,
                        video: 0,
                        technical: 100
                      });
                    }
                  }}
                  className="w-full bg-gray-50/50 border border-gray-100 rounded-xl py-3 px-4 outline-none font-bold text-xs appearance-none cursor-pointer"
                >
                  <option value="multi_stage">Multi-Stage</option>
                  <option value="same_session">Single-stage</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase tracking-widest text-gray-400">Assessment Format</label>
                <select
                  name="assessment_format"
                  value={formik.values.assessment_format}
                  onChange={(e) => {
                    const val = e.target.value;
                    formik.setFieldValue('assessment_format', val);
                    if (val === '1-stage') {
                      formik.setFieldValue('stage_mode', 'same_session');
                      formik.setFieldValue('weight_config', {
                        form: 0,
                        video: 0,
                        technical: 100
                      });
                    }
                  }}
                  className="w-full bg-gray-50/50 border border-gray-100 rounded-xl py-3 px-4 outline-none font-bold text-xs appearance-none cursor-pointer"
                >
                  <option value="1-stage">1-Stage</option>
                  <option value="2-stage">2-Stage</option>
                  <option value="3-stage">3-Stage</option>
                </select>
              </div>

              <div className="space-y-4 pt-4 border-t border-gray-50">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-900 flex items-center justify-between">
                  Weight
                  <span className={`text-[8px] ${formik.values.weight_config.form + formik.values.weight_config.video + formik.values.weight_config.technical === 100 ? 'text-success-green' : 'text-red-500'}`}>
                    {formik.values.weight_config.form + formik.values.weight_config.video + formik.values.weight_config.technical}% / 100%
                  </span>
                </label>

                {[
                  { key: 'form', label: 'Form Assessment' },
                  { key: 'video', label: 'Video Analysis' },
                  { key: 'technical', label: 'Technical Accuracy' }
                ].map((item) => (
                  <div key={item.key} className="space-y-2">
                    <div className="flex justify-between text-[8px] font-black uppercase text-gray-400">
                      <span>{item.label}</span>
                      <span className="text-gray-900">{formik.values.weight_config[item.key as keyof typeof formik.values.weight_config]}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={formik.values.weight_config[item.key as keyof typeof formik.values.weight_config]}
                      onChange={(e) => formik.setFieldValue(`weight_config.${item.key}`, parseInt(e.target.value))}
                      className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-primary-blue"
                    />
                  </div>
                ))}
                {formik.errors.weight_config && typeof formik.errors.weight_config === 'string' && (
                  <p className="text-[8px] font-black text-red-500 uppercase tracking-widest text-center">{formik.errors.weight_config}</p>
                )}
              </div>

              <div className="space-y-4 pt-4 border-t border-gray-50">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-900 flex items-center justify-between">
                  Question Bank / Assessment (Optional)
                </label>
                <div className="relative border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:bg-gray-50/50 hover:border-primary-blue transition-all cursor-pointer group/upload">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        formik.setFieldValue('assessment_file', e.target.files[0]);
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <UploadCloud className="text-gray-400 group-hover/upload:text-primary-blue transition-colors mb-2" size={24} />
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 group-hover/upload:text-primary-blue transition-colors">
                    {formik.values.assessment_file ? formik.values.assessment_file.name : 'Click or Drag to Upload File'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 text-white p-8 rounded-[3rem] shadow-2xl space-y-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-blue/20 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary-blue/40 transition-colors"></div>

            <div className="space-y-2 relative z-10">
              <h3 className="text-xl font-black italic tracking-tight uppercase">Job Summary</h3>
              <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Verify before posting</p>
            </div>

            <div className="space-y-4 relative z-10 border-t border-white/5 pt-6">
              <div className="flex justify-between items-center text-[10px] font-black uppercase text-white/50 tracking-widest">
                <span>Target Role:</span>
                <span className="text-white">{formik.values.role || 'Undefined'}</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase text-white/50 tracking-widest">
                <span>Skills Active:</span>
                <span className="text-white">{formik.values.skills.length} Skills</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase text-white/50 tracking-widest">
                <span>Budget:</span>
                <span className="text-white">{formik.values.budget || '---'}</span>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-[10px] font-black uppercase tracking-wider"
                >
                  <AlertCircle size={14} className="shrink-0" />
                  {error}
                </motion.div>
              )}
              {success && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="flex items-center gap-3 p-4 bg-success-green/10 border border-success-green/20 rounded-2xl text-success-green text-[10px] font-black uppercase tracking-wider"
                >
                  <CheckCircle2 size={14} className="shrink-0" />
                  Job Posted Successfully!
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={formik.isSubmitting || success}
              className="w-full bg-primary-blue text-white py-5 rounded-[2rem] font-black uppercase tracking-widest text-[10px] hover:bg-white hover:text-gray-900 transition-all shadow-xl shadow-primary-blue/20 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
            >
              {formik.isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  Posting...
                </>
              ) : (
                <>
                  Post Job
                  <Layers size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
