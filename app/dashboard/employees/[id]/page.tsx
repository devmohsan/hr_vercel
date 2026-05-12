'use client';

import { useState, useEffect, useCallback } from 'react';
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
  ChevronLeft, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Building2,
  Calendar,
  Zap,
  Cpu,
  ShieldCheck,
  ClipboardList,
  Target,
  TrendingUp,
  MoreVertical,
  Activity,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '@/lib/axios';
import Link from 'next/link';

export default function EmployeeDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [employee, setEmployee] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dossier' | 'tasks' | 'history'>('dossier');

  const fetchEmployeeDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // Endpoint provided by user: /api/employees/:id/view 
      // Base URL in axiosInstance includes /api
      const response = await axiosInstance.get(`/employees/${id}/view`);

      console.log("Employee Details:", response.data.success);
      
      if (response.data.success === true) {
        setEmployee(response.data.data);
        setTasks(response.data.data.tasks || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to retrieve employee profile.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEmployeeDetails();
  }, [fetchEmployeeDetails]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <Loader2 className="animate-spin text-primary-blue" size={64} />
            <Cpu className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-400" size={24} />
          </div>
          <div className="text-center">
            <p className="text-[12px] font-black text-gray-900 uppercase tracking-[0.4em] mb-1">Retrieving Employee Records...</p>
            <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">Employee ID: {id}</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="bg-white p-12 rounded-[3.5rem] border border-gray-100 shadow-2xl text-center max-w-lg">
          <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-8 border border-red-100">
            <AlertCircle size={48} />
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-4">{error || "Employee Not Found"}</h2>
          <p className="text-gray-500 font-medium mb-10 leading-relaxed">
            The requested employee profile could not be retrieved from the database.
          </p>
          <button 
            onClick={() => router.back()}
            className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-primary-blue transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            <ChevronLeft size={18} />
            Back to Employee List
          </button>
        </div>
      </div>
    );
  }

  const taskStats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    pending: tasks.filter(t => t.status !== 'completed').length,
    highPriority: tasks.filter(t => t.priority === 'high').length,
    completionRate: tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) : 0
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 animate-in fade-in duration-700">
      {/* Top Banner Control */}
      <div className="bg-white border-b border-gray-100 py-6 sticky top-0 z-[60] backdrop-blur-xl bg-white/80 px-6">
        <div className="max-w-[1800px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => router.back()}
              className="p-3.5 bg-gray-50 hover:bg-white hover:shadow-lg rounded-2xl transition-all border border-gray-100 text-gray-900"
            >
              <ChevronLeft size={22} />
            </button>
            <div className="h-10 w-px bg-gray-100 hidden md:block" />
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-black text-gray-900 tracking-tight">{employee.first_name} {employee.last_name}</h1>
                <div className="h-4 w-px bg-gray-200" />
                <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-gray-200 ${
                  employee.status === 'active' ? 'bg-success-green/10 text-success-green border-success-green/20' : 'bg-warning-orange/10 text-warning-orange border-warning-orange/20'
                }`}>
                  {employee.status}
                </span>
              </div>
              <p className="text-[10px] font-black text-primary-blue uppercase tracking-widest mt-1">Employee Profile & Details</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
              <div className="hidden lg:flex items-center gap-8 mx-4">
                <HeaderStat icon={<ShieldCheck size={14} className="text-primary-blue"/>} label="Verified" value="Identity Verified" />
                <HeaderStat icon={<Activity size={14} className="text-success-green"/>} label="Activity" value="Active Attendance" />
              </div>
              <Link 
                href={`/dashboard/employees/${id}/edit`}
                className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-primary-blue transition-all shadow-xl shadow-gray-900/10 flex items-center gap-3"
              >
                Update Profile
                <Zap size={16} />
              </Link>
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto px-6 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Sidebar Area */}
          <div className="lg:col-span-3 space-y-8">
            {/* Personnel Card */}
            <div className="bg-white rounded-[3rem] p-8 border border-gray-100 shadow-sm hover:shadow-xl transition-all relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:rotate-12 transition-transform">
                <User size={80} />
              </div>
              
              <div className="w-24 h-24 bg-primary-blue text-white rounded-[2.5rem] flex items-center justify-center font-black text-4xl mb-8 shadow-2xl shadow-primary-blue/30 mx-auto border-4 border-white">
                {employee.first_name?.[0]}{employee.last_name?.[0]}
              </div>
              
              <div className="text-center mb-10">
                <h3 className="text-[11px] font-black text-primary-blue uppercase tracking-[0.3em] mb-2">Internal Employee</h3>
                <h2 className="text-xl font-black text-gray-900 tracking-tight truncate">{employee.first_name} {employee.last_name}</h2>
                <div className="flex items-center justify-center gap-2 mt-3 text-gray-400">
                  <Building2 size={14} className="text-primary-blue" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">{employee.department || 'General'}</span>
                </div>
              </div>

              <div className="space-y-4">
                <ContactItem icon={<Mail size={16}/>} label="Work Email" value={employee.email} />
                <ContactItem icon={<Phone size={16}/>} label="Phone Number" value={employee.phone} />
                <ContactItem icon={<Briefcase size={16}/>} label="Staff Code" value={employee.employee_code || `EMP-${id}`} />
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="bg-white p-3 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-2">
              <TabButton active={activeTab === 'dossier'} onClick={() => setActiveTab('dossier')} icon={<User size={18}/>} label="Employee Info" />
              <TabButton active={activeTab === 'tasks'} onClick={() => setActiveTab('tasks')} icon={<ClipboardList size={18}/>} label="Assigned Tasks" />
              {/* <TabButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<History size={18}/>} label="Activity History" /> */}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-9">
            <AnimatePresence mode="wait">
              {activeTab === 'dossier' && (
                <motion.div 
                  key="dossier"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-10"
                >
                  {/* Performance Indicators */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FeatureStat icon={<Target size={22}/>} label="Task Completion" value={`${taskStats.completionRate}%`} desc="Operational Success" color="blue" />
                    <FeatureStat icon={<TrendingUp size={22}/>} label="Employment Status" value="Active" desc="Onboarding Complete" color="green" />
                    <FeatureStat icon={<ClipboardList size={22}/>} label="Active Tasks" value={taskStats.pending.toString()} desc="Pending Submissions" color="orange" />
                  </div>

                  {/* Employment Dossier Section */}
                  <div className="bg-white p-10 md:p-14 rounded-[3.5rem] border border-gray-100 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-blue/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-50">
                      <div className="w-12 h-12 bg-gray-900 text-white rounded-2xl flex items-center justify-center">
                        <Zap size={20} />
                      </div>
                      <h2 className="text-xl font-black text-gray-900 tracking-tight uppercase tracking-widest">Professional & Personal Info</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative z-10">
                       <div className="space-y-8">
                          <DetailRow label="Designation" value={employee.designation} />
                          <DetailRow label="Department" value={employee.department} />
                          <DetailRow label="Monthly Salary" value={`PKR ${Number(employee.salary).toLocaleString()}`} />
                       </div>
                       <div className="space-y-8">
                          <DetailRow label="Joining Date" value={new Date(employee.joining_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} />
                          <DetailRow label="Date of Birth" value={new Date(employee.dob).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} />
                          <DetailRow label="Gender" value={employee.gender} />
                       </div>
                       <div className="md:col-span-2 pt-8 border-t border-gray-50">
                          <DetailRow label="Permanent Address" value={employee.address} />
                       </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'tasks' && (
                <motion.div 
                   key="tasks"
                   initial={{ opacity: 0, x: 20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: -20 }}
                   className="space-y-6"
                >
                   <div className="bg-gray-900 text-white p-12 rounded-[4rem] shadow-2xl relative overflow-hidden mb-10">
                    <div className="absolute -right-20 -top-20 w-96 h-96 bg-primary-blue/20 blur-[100px] rounded-full" />
                    <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                      <div className="w-24 h-24 bg-white/10 backdrop-blur-xl rounded-[2.5rem] flex items-center justify-center border border-white/20">
                        <ClipboardList className="text-primary-blue" size={40} />
                      </div>
                      <div className="text-center md:text-left">
                        <h2 className="text-3xl font-black tracking-tight mb-2">Employee Task Management</h2>
                        <p className="text-gray-400 font-medium max-w-xl">
                          Assigned tasks and goals for this employee. Performance is recorded and reviewed periodically.
                        </p>
                      </div>
                    </div>
                  </div>

                  {tasks.length === 0 ? (
                    <div className="bg-white p-20 rounded-[4rem] border border-dashed border-gray-200 text-center">
                       <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                          <ClipboardList className="text-gray-200" size={40} />
                       </div>
                       <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-2">No Tasks Found</h3>
                       <p className="text-gray-400 font-medium text-sm">This employee has no active tasks at the moment.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                       {tasks.map((task, idx) => (
                          <motion.div 
                            key={task.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 group"
                          >
                             <div className="flex items-center gap-6">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all ${
                                  task.status === 'completed' ? 'bg-success-green/5 border-success-green/10 text-success-green' : 'bg-gray-50 border-gray-100 text-gray-400'
                                }`}>
                                   {task.status === 'completed' ? <CheckCircle2 size={24}/> : <Target size={24}/>}
                                </div>
                                <div>
                                   <div className="flex items-center gap-3 mb-1">
                                      <h4 className="text-lg font-black text-gray-900 tracking-tight">{task.title}</h4>
                                      <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${
                                        task.priority === 'high' ? 'bg-red-50 text-red-500 border-red-100' :
                                        task.priority === 'medium' ? 'bg-warning-orange/10 text-warning-orange border-warning-orange/20' :
                                        'bg-primary-blue/5 text-primary-blue border-primary-blue/10'
                                      }`}>
                                         {task.priority || 'Normal'} Priority
                                      </span>
                                   </div>
                                   <div className="flex items-center gap-4 text-gray-400">
                                      <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                                         <Clock size={12} />
                                         Deadline: {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'N/A'}
                                      </span>
                                      <span className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 capitalize">
                                         <Activity size={12} />
                                         {task.status}
                                      </span>
                                   </div>
                                </div>
                             </div>
                             <div className="flex items-center gap-3">
                                <button className="p-3 bg-gray-50 hover:bg-white text-gray-400 hover:text-primary-blue rounded-xl transition-all border border-transparent hover:border-gray-100">
                                   <MoreVertical size={16} />
                                </button>
                             </div>
                          </motion.div>
                       ))}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'history' && (
                <motion.div 
                   key="history"
                   initial={{ opacity: 0, x: 20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: -20 }}
                   className="bg-white p-20 rounded-[4rem] border border-dashed border-gray-200 text-center"
                >
                   <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <History className="text-gray-200" size={40} />
                   </div>
                   <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-2">History Logs Empty</h3>
                   <p className="text-gray-400 font-medium text-sm">No recent modifications detected for this personnel node.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

// Subcomponents for cleaner code
function HeaderStat({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{label}</p>
        <p className="text-[10px] font-black text-gray-900 uppercase tracking-tighter">{value}</p>
      </div>
    </div>
  );
}

function ContactItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="p-4 bg-gray-50/50 border border-gray-100 rounded-2xl group-hover:bg-white transition-all">
      <div className="flex items-center gap-3 mb-1">
        <div className="text-primary-blue">{icon}</div>
        <p className="text-[8px] font-black text-gray-400 uppercase tracking-[0.2em]">{label}</p>
      </div>
      <p className="text-xs font-bold text-gray-900 pl-7 break-all">{value || 'N/A'}</p>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all relative overflow-hidden group ${
        active ? 'bg-primary-blue text-white shadow-xl shadow-primary-blue/20' : 'text-gray-500 hover:bg-gray-50'
      }`}
    >
      <div className={`transition-colors ${active ? 'text-white' : 'text-gray-400 group-hover:text-primary-blue'}`}>
        {icon}
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
      {active && (
        <motion.div 
          layoutId="tab-active"
          className="absolute right-4 w-1.5 h-1.5 rounded-full bg-white"
        />
      )}
    </button>
  );
}

function FeatureStat({ icon, label, value, desc, color }: { icon: React.ReactNode, label: string, value: string, desc: string, color: 'blue' | 'green' | 'orange' }) {
  const colors = {
    blue: 'bg-primary-blue shadow-primary-blue/20',
    green: 'bg-success-green shadow-success-green/20',
    orange: 'bg-warning-orange shadow-warning-orange/20'
  };
  
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg ${colors[color]}`}>
        {icon}
      </div>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <div className="flex items-baseline gap-2">
        <h4 className="text-2xl font-black text-gray-900 tracking-tighter">{value}</h4>
        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tight">{desc}</span>
      </div>
    </div>
  );
}

function DetailRow({ label, value, isLink = false }: { label: string, value: any, isLink?: boolean }) {
  return (
    <div className="space-y-1">
      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{label}</p>
      {isLink ? (
        <a href={value} target="_blank" className="text-sm font-bold text-primary-blue hover:underline break-all block">{value || 'N/A'}</a>
      ) : (
        <p className="text-sm font-bold text-gray-900 capitalize">{value || 'N/A'}</p>
      )}
    </div>
  );
}
