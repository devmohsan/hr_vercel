'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  Clock, 
  ArrowLeft, 
  CalendarDays, 
  Loader2, 
  AlertCircle,
  Download,
  Building2,
  Briefcase,
  X,
  Info,
  Coffee,
  Activity,
  LogOut,
  LogIn,
  MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '@/lib/axios';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function EmployeeAttendancePage() {
  const { id } = useParams();
  const [employee, setEmployee] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [empLoading, setEmpLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Logs Modal State
  const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<any>(null);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const fetchEmployeeDetails = useCallback(async () => {
    try {
      setEmpLoading(true);
      const response = await axiosInstance.get(`/employees/${id}`);
      if (response.data.success) {
        setEmployee(response.data.employee);
      }
    } catch (err) {
      console.error("Failed to fetch employee details");
    } finally {
      setEmpLoading(false);
    }
  }, [id]);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;

      const response = await axiosInstance.get(`/attendance/employee-history/${id}`, { params });
      if (response.data.success) {
        setHistory(response.data.data || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to retrieve logs from the matrix.");
    } finally {
      setLoading(false);
    }
  }, [id, startDate, endDate]);

  const fetchActivityLogs = useCallback(async (attendanceId: number) => {
    try {
      setLogsLoading(true);
      const response = await axiosInstance.get(`/attendance/${attendanceId}/logs`);
      console.log("Activity logs synced:", response.data);
      if (response.data.success) {
        setActivityLogs(response.data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch activity logs");
    } finally {
      setLogsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployeeDetails();
    fetchHistory();
  }, [id]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Link 
            href="/dashboard/employees"
            className="w-12 h-12 bg-white border border-gray-100 rounded-2xl flex items-center justify-center text-gray-400 hover:text-primary-blue hover:border-primary-blue/30 transition-all shadow-sm active:scale-95 group"
          >
            <ArrowLeft className="group-hover:-translate-x-1 transition-transform" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Attendance History</h1>
              <span className="px-3 py-1 bg-warning-orange/10 text-warning-orange text-[10px] rounded-full uppercase tracking-widest font-black border border-warning-orange/20">
                Personnel Logs
              </span>
            </div>
            {empLoading ? (
              <div className="h-4 w-48 bg-gray-100 animate-pulse rounded mt-2" />
            ) : (
              <p className="text-gray-500 font-medium mt-1 uppercase text-[10px] tracking-[0.2em] flex items-center gap-2">
                Viewing activity for <span className="text-primary-blue font-black">{employee?.first_name} {employee?.last_name}</span> • ID: {employee?.id_code || `EMP-${id}`}
              </p>
            )}
          </div>
        </div>
{/*         
        <div className="flex gap-3">
          <button className="flex items-center justify-center gap-2 bg-white border border-gray-100 text-gray-900 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-gray-50 transition-all active:scale-95 shadow-sm">
            <Download className="w-4 h-4" />
            Download PDF Report
          </button>
        </div> */}
      </div>

      {/* Employee Quick Info Card */}
      {!empLoading && employee && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-10"
        >
          <div className="w-24 h-24 rounded-[2rem] bg-primary-blue/10 flex items-center justify-center text-primary-blue text-3xl font-black border-2 border-white shadow-xl rotate-3 hover:rotate-0 transition-transform">
            {employee.first_name?.[0]}{employee.last_name?.[0]}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 flex-1">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Building2 size={12} /> Department
              </p>
              <p className="text-lg font-black text-gray-900">{employee.department || 'General'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Briefcase size={12} /> Designation
              </p>
              <p className="text-lg font-black text-gray-900">{employee.designation || 'Staff'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Clock size={12} /> Status
              </p>
              <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-block border-2 ${
                employee.status === 'active' ? 'bg-success-green/10 text-success-green border-success-green/20' : 'bg-red-50 text-red-500 border-red-100'
              }`}>
                {employee.status || 'Active'}
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Control Center (Filters) */}
      <div className="bg-white/70 backdrop-blur-2xl border border-white p-6 rounded-[2.5rem] shadow-xl shadow-gray-200/40 flex flex-col lg:flex-row justify-between items-center gap-6 sticky top-4 z-40">
        <div className="flex flex-col md:flex-row items-center gap-4 w-full">
           <div className="relative flex-1 group w-full">
              <CalendarDays className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4 group-focus-within:text-primary-blue transition-colors" />
              <input 
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-gray-50 focus:bg-white border border-gray-100 focus:border-primary-blue rounded-2xl py-4 pl-14 pr-4 text-[11px] font-black uppercase tracking-widest outline-none transition-all shadow-sm"
              />
           </div>
           <div className="text-gray-300 font-bold hidden md:block select-none">TO</div>
           <div className="relative flex-1 group w-full">
              <CalendarDays className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4 group-focus-within:text-primary-blue transition-colors" />
              <input 
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-gray-50 focus:bg-white border border-gray-100 focus:border-primary-blue rounded-2xl py-4 pl-14 pr-4 text-[11px] font-black uppercase tracking-widest outline-none transition-all shadow-sm"
              />
           </div>
           <button 
             onClick={fetchHistory}
             className="bg-gray-900 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-primary-blue transition-all shadow-2xl shadow-gray-900/10 active:scale-95 w-full md:w-auto"
           >
             Filter Logs
           </button>
        </div>
      </div>

      {/* Main Data Matrix */}
      <div className="bg-white rounded-[3rem] border border-gray-100 overflow-hidden shadow-sm min-h-[500px] relative">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-50">
                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Attendance Date</th>
                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Entry Protocol</th>
                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Exit Protocol</th>
                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Ops Time</th>
                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              <AnimatePresence mode="popLayout">
                {loading ? (
                  <tr key="loader">
                    <td colSpan={5} className="py-32 text-center">
                       <div className="flex flex-col items-center gap-4">
                          <Loader2 className="animate-spin text-primary-blue" size={48} />
                          <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">Synchronizing Matrix...</p>
                       </div>
                    </td>
                  </tr>
                ) : error ? (
                  <tr key="error">
                    <td colSpan={5} className="py-32 text-center">
                       <div className="max-w-md mx-auto p-10 bg-red-50 rounded-[3rem] border border-red-100 flex flex-col items-center gap-4">
                          <AlertCircle size={48} className="text-red-500" />
                          <p className="text-sm font-black text-red-600 uppercase tracking-tight">{error}</p>
                          <button onClick={fetchHistory} className="text-[10px] font-black text-primary-blue uppercase tracking-widest hover:underline">Re-initialize scan</button>
                       </div>
                    </td>
                  </tr>
                ) : history.length === 0 ? (
                  <tr key="empty">
                    <td colSpan={5} className="py-32 text-center">
                       <div className="flex flex-col items-center gap-6 opacity-40">
                          <div className="w-24 h-24 bg-gray-50 rounded-[2.5rem] flex items-center justify-center text-gray-200">
                            <Clock size={48} />
                          </div>
                          <div>
                            <p className="text-sm font-black text-gray-900 uppercase">No Data Found</p>
                            <p className="text-xs text-gray-400 mt-1 uppercase font-bold tracking-widest text-[9px]">The system archive is empty for this period.</p>
                          </div>
                       </div>
                    </td>
                  </tr>
                ) : (
                  history.map((record, i) => (
                    <motion.tr 
                      key={record.id || i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="group hover:bg-gray-50/50 transition-all cursor-pointer"
                    >
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-primary-blue group-hover:text-white transition-all transform group-hover:rotate-6 shadow-inner">
                            <CalendarDays size={16} />
                          </div>
                          <p className="text-[11px] font-black text-gray-900 uppercase tracking-tight">
                            {new Date(record.attendance_date).toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'long', year: 'numeric' })}
                          </p>
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-[11px] font-black text-success-green bg-success-green/5 border border-success-green/10 px-3 py-1.5 rounded-xl inline-flex items-center gap-2 self-start shadow-sm">
                            <div className="w-1.5 h-1.5 rounded-full bg-success-green animate-pulse" />
                            {record.first_check_in ? new Date(record.first_check_in).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : '--:--'}
                          </span>
                          <span className="text-[8px] font-black text-gray-400 uppercase tracking-[0.1em] ml-1">Arrival Log</span>
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-[11px] font-black text-red-500 bg-red-50 border border-red-100 px-3 py-1.5 rounded-xl inline-flex items-center gap-2 self-start shadow-sm">
                             <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            {record.last_check_out ? new Date(record.last_check_out).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : '--:--'}
                          </span>
                           <span className="text-[8px] font-black text-gray-400 uppercase tracking-[0.1em] ml-1">Departure Log</span>
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-3">
                           <div className="text-xl font-black text-gray-900 tracking-tighter">
                             {record.total_working_hours || '00:00'}
                           </div>
                           <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest pt-1">HRS</span>
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <span className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.15em] border-2 shadow-sm ${
                          record.status === 'present' ? 'bg-success-green/10 text-success-green border-success-green/20' :
                          record.status === 'absent' ? 'bg-red-50 text-red-500 border-red-100' :
                          record.status === 'late' ? 'bg-warning-orange/10 text-warning-orange border-warning-orange/20' :
                          'bg-gray-100 text-gray-400 border-gray-200'
                        }`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="px-10 py-6 text-right">
                         <button 
                           onClick={(e) => {
                             e.stopPropagation();
                             setSelectedAttendance(record);
                             setIsLogsModalOpen(true);
                             fetchActivityLogs(record.id);
                           }}
                           className="w-10 h-10 bg-gray-50 rounded-xl text-primary-blue hover:bg-primary-blue hover:text-white transition-all flex items-center justify-center border border-transparent hover:border-white shadow-sm active:scale-95 group"
                         >
                            <Activity size={16} className="group-hover:animate-pulse" />
                         </button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity Logs Modal */}
      <LogsModal 
        isOpen={isLogsModalOpen}
        onClose={() => setIsLogsModalOpen(false)}
        attendance={selectedAttendance}
        logs={activityLogs}
        loading={logsLoading}
      />
    </div>
  );
}

function LogsModal({ isOpen, onClose, attendance, logs, loading }: any) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl border border-gray-50 flex flex-col max-h-[80vh] overflow-hidden"
        >
          {/* Header */}
          <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-primary-blue/10 rounded-2xl flex items-center justify-center text-primary-blue">
                <Activity size={28} />
              </div>
              <div>
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Timeline Dossier</h3>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">
                  Activity Audit Log • ID: {attendance?.id}
                </p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="w-10 h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-900 transition-all shadow-sm"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                 <Loader2 className="animate-spin text-primary-blue" size={40} />
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Analyzing Activity Matrix...</p>
              </div>
            ) : logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-6 opacity-30">
                 <Info size={64} className="text-gray-200" />
                 <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No detailed logs available</p>
              </div>
            ) : (
              <div className="relative space-y-8 before:absolute before:left-7 before:top-2 before:bottom-2 before:w-px before:bg-gray-100">
                {logs.map((log: any, i: number) => (
                  <motion.div 
                    key={log.id || i} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="relative pl-16 group"
                  >
                    {/* Icon Node */}
                    <div className={`absolute left-0 w-14 h-14 rounded-2xl flex items-center justify-center z-10 transition-all border-4 border-white shadow-sm ${
                      log.log_type === 'work' ? 'bg-success-green/10 text-success-green' :
                      log.log_type === 'break' ? 'bg-warning-orange/10 text-warning-orange' :
                      'bg-primary-blue/10 text-primary-blue'
                    }`}>
                      {log.log_type === 'work' ? <LogIn size={20} /> :
                       log.log_type === 'break' ? <Coffee size={20} /> :
                       <LogOut size={20} />}
                    </div>

                    <div className="bg-gray-50/50 p-5 rounded-[2rem] border border-gray-100 group-hover:bg-white group-hover:shadow-lg group-hover:border-primary-blue/20 transition-all group-hover:-translate-y-1">
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                           log.log_type === 'work' ? 'bg-success-green text-white' :
                           log.log_type === 'break' ? 'bg-warning-orange text-white' :
                           'bg-primary-blue text-white'
                        }`}>
                          {log.log_type || 'Activity'}
                        </span>
                        <span className="text-[11px] font-black text-gray-900 bg-white px-3 py-1 rounded-lg shadow-sm border border-gray-50">
                          {log.start_time ? new Date(log.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                          {log.end_time && ` - ${new Date(log.end_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-gray-600 leading-relaxed uppercase tracking-tight italic">
                        {log.remarks || 'No detailed remarks for this point.'}
                      </p>
                      {(log.duration_minutes !== null && log.duration_minutes !== undefined) && (
                        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                          <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Duration Profile</span>
                          <span className="text-[10px] font-black text-gray-900">{log.duration_minutes} MINS</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Info */}
          <div className="p-8 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-400">
                   <Info size={14} />
                </div>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Encrypted audit log</p>
             </div>
             <button 
               onClick={onClose}
               className="px-8 py-3 bg-white border border-gray-200 rounded-xl font-black uppercase tracking-widest text-[10px] text-gray-400 hover:text-gray-900 transition-all shadow-sm"
             >
               Dismiss
             </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
