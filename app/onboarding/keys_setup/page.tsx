'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle,
  Loader2,
  AlertCircle,
  Shield,
  ChevronRight,
  Mail,
  Zap,
  Video,
  Key,
  Database
} from 'lucide-react';
import axiosInstance from '@/lib/axios';

const keysSchema = Yup.object().shape({
  smtp_host: Yup.string().required('SMTP Host is required'),
  smtp_port: Yup.string().required('SMTP Port is required'),
  smtp_user: Yup.string().email('Invalid email').required('SMTP User is required'),
  smtp_pass: Yup.string().required('SMTP Password is required'),
  openai_api_key: Yup.string().required('OpenAI API Key is required'),
  openai_model: Yup.string().required('OpenAI Model is required'),
  zoom_client_id: Yup.string().required('Zoom Client ID is required'),
  zoom_client_secret: Yup.string().required('Zoom Client Secret is required'),
  zoom_account_id: Yup.string().required('Zoom Account ID is required'),
  zoom_secret_token: Yup.string().required('Zoom Secret Token is required'),
});

export default function SetupKeysPage() {
  const router = useRouter();
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [globalSuccess, setGlobalSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const formik = useFormik({
    initialValues: {
      smtp_host: 'smtp.gmail.com',
      smtp_port: '587',
      smtp_user: '',
      smtp_pass: '',
      openai_api_key: '',
      openai_model: 'gpt-4o-mini',
      zoom_client_id: '',
      zoom_client_secret: '',
      zoom_account_id: '',
      zoom_secret_token: '',
    },
    validationSchema: keysSchema,
    onSubmit: async (values) => {
      setGlobalError(null);
      setGlobalSuccess(null);
      setSubmitting(true);
      try {
        // Endpoint provided by user: /api/onboarding/setup-keys
        const response = await axiosInstance.post('/onboarding/setup-keys', values);
        
        if (response.data.success) {
          setGlobalSuccess('System Integration Keys Synchronized Successfully.');
          
          setTimeout(() => {
            if (response.data.data?.onboarding_step === 'completed' || response.data.data?.is_onboarding === 0) {
              router.push('/dashboard');
            } else {
              router.push('/dashboard');
            }
          }, 2000);
        }
      } catch (err: any) {
        setGlobalError(err.response?.data?.message || 'Synchronization Failed. Please verify your API keys.');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting } = formik;

  return (
    <div className="min-h-screen bg-[#fafafa] p-4 sm:p-6 md:p-12 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-5%] left-[-5%] w-[60%] h-[60%] bg-primary-blue/5 rounded-full blur-[100px] md:blur-[120px]" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[50%] h-[50%] bg-success-green/5 rounded-full blur-[80px] md:blur-[100px]" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header Section */}
        <div className="mb-12">
          <button
            onClick={() => router.back()}
            className="group mb-8 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-gray-400 hover:text-primary-blue transition-colors"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            Previous Node
          </button>
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
            <div className="max-w-3xl">
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary-blue/5 text-primary-blue text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] mb-6">
                Step 04: System Integrations
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tighter text-gray-900 leading-[0.95] md:leading-[0.85]">
                Configure Your <br />
                <span className="text-primary-blue">External Bridges.</span>
              </h1>
              <p className="text-gray-500 font-medium text-lg md:text-xl mt-6 max-w-xl leading-relaxed">
                Connect your system with SMTP, OpenAI, and Zoom to enable advanced communication and intelligence protocols.
              </p>
            </div>
            <div className="bg-white/50 backdrop-blur-xl border border-white p-6 rounded-3xl shadow-xl w-full lg:w-auto">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-blue rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary-blue/30">
                  <Shield size={24} />
                </div>
                <div>
                  <h4 className="text-[10px] md:text-xs font-black uppercase tracking-widest text-gray-900">Secure Vault</h4>
                  <p className="text-[9px] md:text-[10px] font-bold text-gray-400">Keys are encrypted before storage.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Global Feedback */}
        <AnimatePresence>
          {globalError && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-red-50 border border-red-100 text-red-600 p-6 rounded-3xl mb-8 flex items-center gap-4">
              <AlertCircle className="shrink-0" />
              <p className="font-bold text-sm tracking-tight">{globalError}</p>
            </motion.div>
          )}
          {globalSuccess && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-green-50 border border-green-100 text-green-600 p-6 rounded-3xl mb-8 flex items-center gap-4">
              <CheckCircle className="shrink-0" />
              <p className="font-bold text-sm tracking-tight">{globalSuccess}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-10 pb-20">
          
          {/* 1. SMTP CONFIGURATION */}
          <SectionWrapper 
            title="Communication Bridge (SMTP)" 
            subtitle="Required for email notifications and credentials delivery" 
            icon={<Mail className="text-primary-blue" size={20} />}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="SMTP Host" name="smtp_host" type="text" value={values.smtp_host} error={errors.smtp_host} touched={touched.smtp_host} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. smtp.gmail.com" />
              <InputGroup label="SMTP Port" name="smtp_port" type="text" value={values.smtp_port} error={errors.smtp_port} touched={touched.smtp_port} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. 587" />
              <InputGroup label="SMTP Username" name="smtp_user" type="email" value={values.smtp_user} error={errors.smtp_user} touched={touched.smtp_user} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. admin@techcorp.com" />
              <InputGroup label="SMTP Password" name="smtp_pass" type="password" value={values.smtp_pass} error={errors.smtp_pass} touched={touched.smtp_pass} onChange={handleChange} onBlur={handleBlur} placeholder="••••••••" />
            </div>
          </SectionWrapper>

          {/* 2. OPENAI CONFIGURATION */}
          <SectionWrapper 
            title="Intelligence Core (OpenAI)" 
            subtitle="Enable AI-powered resume analysis and interview assistance" 
            icon={<Zap className="text-primary-blue" size={20} />}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="OpenAI API Key" name="openai_api_key" type="password" value={values.openai_api_key} error={errors.openai_api_key} touched={touched.openai_api_key} onChange={handleChange} onBlur={handleBlur} placeholder="sk-..." />
              <InputGroup label="Preferred Model" name="openai_model" type="text" value={values.openai_model} error={errors.openai_model} touched={touched.openai_model} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. gpt-4o-mini" />
            </div>
          </SectionWrapper>

          {/* 3. ZOOM CONFIGURATION */}
          <SectionWrapper 
            title="Virtual Room Bridge (Zoom)" 
            subtitle="Automate interview scheduling and link generation" 
            icon={<Video className="text-primary-blue" size={20} />}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="Zoom Client ID" name="zoom_client_id" type="text" value={values.zoom_client_id} error={errors.zoom_client_id} touched={touched.zoom_client_id} onChange={handleChange} onBlur={handleBlur} placeholder="..." />
              <InputGroup label="Zoom Client Secret" name="zoom_client_secret" type="password" value={values.zoom_client_secret} error={errors.zoom_client_secret} touched={touched.zoom_client_secret} onChange={handleChange} onBlur={handleBlur} placeholder="..." />
              <InputGroup label="Zoom Account ID" name="zoom_account_id" type="text" value={values.zoom_account_id} error={errors.zoom_account_id} touched={touched.zoom_account_id} onChange={handleChange} onBlur={handleBlur} placeholder="..." />
              <InputGroup label="Zoom Secret Token" name="zoom_secret_token" type="password" value={values.zoom_secret_token} error={errors.zoom_secret_token} touched={touched.zoom_secret_token} onChange={handleChange} onBlur={handleBlur} placeholder="..." />
            </div>
          </SectionWrapper>

          {/* Submission Area */}
          <div className="flex flex-col items-center gap-6 pt-12">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.4em] text-center max-w-sm leading-loose">
              Once committed, these keys will initialize <br /> the external communication protocols.
            </p>
            <button
              type="submit"
              disabled={submitting || isSubmitting}
              className="group relative flex items-center gap-4 bg-gray-900 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-primary-blue transition-all shadow-2xl shadow-gray-900/10 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting || isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  Synchronizing Vault...
                </>
              ) : (
                <>
                  Commit System Keys
                  <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SectionWrapper({ title, subtitle, icon, children }: { title: string, subtitle: string, icon: React.ReactNode, children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="relative">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
          {icon}
        </div>
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-none uppercase">{title}</h2>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-1">{subtitle}</p>
        </div>
      </div>
      {children}
    </motion.div>
  );
}

function InputGroup({ label, name, type, value, error, touched, onChange, onBlur, placeholder }: any) {
  return (
    <div className="relative group">
      <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 ml-4 mb-2 block">{label}</label>
      <input 
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        className={`w-full bg-white/50 border ${error && touched ? 'border-red-500' : 'border-gray-100'} focus:border-primary-blue rounded-2xl py-4 px-6 outline-none transition-all font-bold text-gray-900 shadow-sm`}
      />
      {error && touched && (
        <div className="absolute -bottom-5 left-4 text-[8px] font-black uppercase text-red-500 tracking-widest flex items-center gap-1">
          <AlertCircle size={8} /> {error}
        </div>
      )}
    </div>
  );
}
