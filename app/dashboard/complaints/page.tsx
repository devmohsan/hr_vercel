'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  Clock,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Eye,
  CheckCircle2,
  XCircle,
  User,
  ShieldAlert,
  CalendarDays,
  MoreVertical,
  Activity,
  ArrowUpRight,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '@/lib/axios';
import Link from 'next/link';

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });

  // Analytics Stats
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    resolved: 0,
    rejected: 0
  });

  // Filter States
  const [filters, setFilters] = useState({
    status: '',
    type: '',
  });

  const fetchData = useCallback(async (resetPage = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {
        page: resetPage ? 1 : pagination.page,
        limit: pagination.limit,
      };

      if (filters.status) params.status = filters.status;
      if (filters.type) params.type = filters.type;
      if (searchQuery) params.search = searchQuery;

      const response = await axiosInstance.get('/complaints', { params });
      
      if (response.data.success) {
        const data = response.data.data || [];
        setComplaints(data);
        
        if (response.data.pagination) {
          setPagination(prev => ({
            ...prev,
            ...response.data.pagination,
            page: resetPage ? 1 : response.data.pagination.page
          }));
        }

        // Mocking/Calculating stats from result set if backend doesn't provide it
        // Ideally backend should provide this in a separate 'meta' field
        setStats({
          total: response.data.pagination?.total || data.length,
          pending: data.filter((c: any) => c.status === 'pending').length,
          resolved: data.filter((c: any) => c.status === 'resolved').length,
          rejected: data.filter((c: any) => c.status === 'rejected').length,
        });
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to sync with Grievance Protocol.");
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters, searchQuery]);

  useEffect(() => {
    fetchData();
  }, [pagination.page, filters, fetchData]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData(true);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'bg-warning-orange/10 text-warning-orange border-warning-orange/20';
      case 'resolved':
        return 'bg-success-green/10 text-success-green border-success-green/20';
      case 'rejected':
        return 'bg-red-50 text-red-500 border-red-100';
      default:
        return 'bg-gray-100 text-gray-400 border-gray-200';
    }
  };

  const getTypeStyle = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'anonymous':
        return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'general':
        return 'bg-primary-blue/10 text-primary-blue border-primary-blue/20';
      default:
        return 'bg-gray-100 text-gray-400 border-gray-200';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
        <div className="relative">
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tighter flex items-center gap-3">
            Grievance Matrix
            <div className="hidden sm:flex h-2 w-2 rounded-full bg-primary-blue animate-ping" />
          </h1>
          <p className="text-gray-400 font-bold mt-1 uppercase text-[10px] tracking-[0.3em] flex items-center gap-2">
            Secure Feedback Monitoring Stream
          </p>
        </div>
        
        <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm self-start md:self-center">
            <button className="px-5 py-2.5 bg-gray-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-blue transition-all flex items-center gap-2">
                <FileText size={14} />
                Export Protocol
            </button>
        </div>
      </div>

      {/* Analytics Matrix Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[
          { label: 'Total Logs', value: pagination.total, icon: MessageSquare, color: 'primary-blue', trend: '+12%' },
          { label: 'Awaiting', value: stats.pending, icon: Clock, color: 'warning-orange', trend: 'Critical' },
          { label: 'Cleared', value: stats.resolved, icon: CheckCircle2, color: 'success-green', trend: '98%' },
          { label: 'Denied', value: stats.rejected, icon: XCircle, color: 'red-500', trend: 'Secure' }
        ].map((stat, i) => (
          <motion.div 
            key={i} 
            whileHover={{ y: -5 }}
            className="bg-white p-5 md:p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between group relative overflow-hidden"
          >
            <div className={`absolute -right-4 -top-4 w-20 h-20 bg-${stat.color}/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700`} />
            <div className="flex items-center justify-between relative z-10">
                <div className={`w-10 h-10 md:w-12 md:h-12 bg-white rounded-xl shadow-sm border border-gray-50 flex items-center justify-center text-${stat.color}`}>
                    <stat.icon size={20} className="md:size-24" />
                </div>
                <span className={`text-[8px] font-black uppercase px-2 py-1 rounded bg-${stat.color}/10 text-${stat.color}`}>
                    {stat.trend}
                </span>
            </div>
            <div className="mt-4 relative z-10">
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                <h3 className="text-2xl md:text-3xl font-black text-gray-900 mt-1">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Control Terminal - Filters & Search */}
      <div className="bg-white/80 backdrop-blur-xl border border-white/50 p-4 md:p-5 rounded-[2.5rem] shadow-xl shadow-gray-200/40 flex flex-col lg:flex-row justify-between items-center gap-4 sticky top-4 z-40">
        <div className="relative w-full lg:w-1/2 group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 w-4 h-4 group-focus-within:text-primary-blue transition-all" />
          <input 
            type="text" 
            placeholder="Search identity or content hash..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-50 border border-gray-100 focus:border-primary-blue focus:bg-white rounded-2xl py-4 pl-14 pr-4 outline-none transition-all font-bold text-xs text-gray-900 placeholder:text-gray-400"
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex-1 lg:flex-none flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
             <Filter className="w-4 h-4 text-gray-400 mx-2 self-center" />
             <select 
               name="status"
               value={filters.status}
               onChange={handleFilterChange}
               className="bg-transparent border-none outline-none text-[10px] font-black uppercase tracking-widest text-gray-600 cursor-pointer px-2 min-w-[100px] py-1.5"
             >
               <option value="">Status: All</option>
               <option value="pending">Pending</option>
               <option value="resolved">Resolved</option>
               <option value="rejected">Rejected</option>
             </select>
          </div>

          <div className="flex-1 lg:flex-none flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
             <ShieldAlert className="w-4 h-4 text-gray-400 mx-2 self-center" />
             <select 
               name="type"
               value={filters.type}
               onChange={handleFilterChange}
               className="bg-transparent border-none outline-none text-[10px] font-black uppercase tracking-widest text-gray-600 cursor-pointer px-2 min-w-[100px] py-1.5"
             >
               <option value="">Type: All</option>
               <option value="general">General</option>
               <option value="anonymous">Anonymous</option>
             </select>
          </div>
        </div>
      </div>

      {/* Responsive Data Container */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm min-h-[400px]">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-50 bg-gray-50/50">
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Source Entity</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Grievance Payload</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Protocol</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              <AnimatePresence mode="popLayout">
                {loading ? (
                  <tr key="loader">
                    <td colSpan={5} className="py-20 text-center">
                       <div className="flex flex-col items-center gap-3">
                          <Loader2 className="animate-spin text-primary-blue" size={32} />
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Decrypting Stream...</p>
                       </div>
                    </td>
                  </tr>
                ) : complaints.length === 0 ? (
                  <EmptyState reset={() => setFilters({ status: '', type: '' })} />
                ) : (
                  complaints.map((complaint, idx) => (
                    <motion.tr 
                      key={complaint.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="group hover:bg-gray-50/50 transition-all cursor-pointer"
                    >
                      <td className="px-8 py-6">
                        <UserCell complaint={complaint} />
                      </td>
                      <td className="px-8 py-6">
                        <PayloadCell complaint={complaint} />
                      </td>
                      <td className="px-8 py-6 text-center">
                         <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${getTypeStyle(complaint.type)}`}>
                           {complaint.type}
                         </span>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 border-2 mx-auto max-w-fit ${getStatusStyle(complaint.status)}`}>
                            {complaint.status}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right">
                         <ActionButtons id={complaint.id} />
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden p-4 space-y-4">
           {loading ? (
              <div className="py-20 text-center flex flex-col items-center gap-3">
                 <Loader2 className="animate-spin text-primary-blue" size={32} />
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Syncing Matrix...</p>
              </div>
           ) : complaints.length === 0 ? (
              <div className="py-20 text-center px-6">
                <p className="text-sm font-black text-gray-900 uppercase">Buffer Empty</p>
                <p className="text-xs text-gray-400 mt-1">No protocol data found matching current criteria.</p>
              </div>
           ) : (
              complaints.map((complaint, idx) => (
                <motion.div 
                   key={complaint.id}
                   initial={{ opacity: 0, scale: 0.95 }}
                   animate={{ opacity: 1, scale: 1 }}
                   transition={{ delay: idx * 0.05 }}
                   className="p-5 rounded-3xl border border-gray-100 bg-white shadow-sm space-y-4"
                >
                    <div className="flex items-center justify-between">
                        <UserCell complaint={complaint} small />
                        <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase border ${getTypeStyle(complaint.type)}`}>
                            {complaint.type}
                        </span>
                    </div>
                    <div className="py-2">
                        <PayloadCell complaint={complaint} />
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                        <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase border-2 ${getStatusStyle(complaint.status)}`}>
                            {complaint.status}
                        </span>
                        <ActionButtons id={complaint.id} />
                    </div>
                </motion.div>
              ))
           )}
        </div>
      </div>

      {/* Responsive Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-10">
           <button 
             disabled={pagination.page <= 1 || loading}
             onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
             className="p-3 bg-white border border-gray-100 rounded-xl text-gray-400 disabled:opacity-30 hover:text-primary-blue transition-all"
           >
             <ChevronLeft size={16} />
           </button>
           
           <div className="flex gap-1 overflow-x-auto no-scrollbar max-w-[200px] md:max-w-none">
             {[...Array(pagination.totalPages)].map((_, i) => (
               <button 
                 key={i}
                 onClick={() => setPagination(prev => ({ ...prev, page: i + 1 }))}
                 className={`w-9 h-9 md:w-10 md:h-10 rounded-xl text-[10px] font-black transition-all flex-shrink-0 ${
                   pagination.page === i + 1 ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-400 border border-gray-100'
                 }`}
               >
                 {i + 1}
               </button>
             ))}
           </div>

           <button 
             disabled={pagination.page >= pagination.totalPages || loading}
             onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
             className="p-3 bg-white border border-gray-100 rounded-xl text-gray-400 disabled:opacity-30 hover:text-primary-blue transition-all"
           >
             <ChevronRight size={16} />
           </button>
        </div>
      )}

      {error && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce z-[60]">
            <AlertCircle size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">{error}</span>
        </div>
      )}
    </div>
  );
}

// Sub-components for better organization
function UserCell({ complaint, small = false }: { complaint: any, small?: boolean }) {
    const isAnon = complaint.type === 'anonymous';
    return (
        <div className="flex items-center gap-3">
            <div className={`relative ${small ? 'w-10 h-10' : 'w-12 h-12'}`}>
                {isAnon ? (
                    <div className="w-full h-full rounded-2xl bg-gray-900 flex items-center justify-center text-white border border-gray-800 shadow-sm">
                        <ShieldAlert size={16} className="text-purple-400" />
                    </div>
                ) : (
                    <div className="w-full h-full rounded-2xl bg-primary-blue/5 border border-primary-blue/10 flex items-center justify-center text-primary-blue font-black uppercase text-xs">
                        {complaint.employee?.first_name?.[0]}{complaint.employee?.last_name?.[0] || 'U'}
                    </div>
                )}
            </div>
            <div>
                <p className={`text-xs md:text-sm font-black tracking-tight ${isAnon ? 'text-gray-400 italic' : 'text-gray-900 group-hover:text-primary-blue'}`}>
                    {isAnon ? 'Protected' : `${complaint.employee?.first_name} ${complaint.employee?.last_name}`}
                </p>
                <p className="text-[8px] md:text-[9px] font-bold text-gray-400 uppercase mt-0.5">
                    {isAnon ? 'Identity Denied' : (complaint.employee?.email || 'No Email')}
                </p>
            </div>
        </div>
    );
}

function PayloadCell({ complaint }: { complaint: any }) {
    return (
        <div className="flex flex-col gap-1 max-w-xs">
            <h3 className="text-xs md:text-[13px] font-black text-gray-900 line-clamp-1">{complaint.title}</h3>
            <p className="text-[10px] font-bold text-gray-400 line-clamp-1 italic italic">"{complaint.description}"</p>
            <div className="flex items-center gap-2 mt-1">
                <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
                    <CalendarDays size={8} />
                    {new Date(complaint.created_at).toLocaleDateString()}
                </span>
                <span className="w-0.5 h-0.5 bg-gray-200 rounded-full" />
                <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
                    <Clock size={8} />
                    {new Date(complaint.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
            </div>
        </div>
    );
}

function ActionButtons({ id }: { id: string | number }) {
    return (
        <div className="flex items-center justify-end gap-2 md:opacity-40 group-hover:opacity-100 transition-all">
            <Link 
            href={`/dashboard/complaints/${id}`}
            className="w-9 h-9 md:w-10 md:h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 hover:text-primary-blue hover:shadow-lg transition-all"
            >
                <Eye size={16} />
            </Link>
            <button className="w-9 h-9 md:w-10 md:h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-900 transition-all">
                <MoreVertical size={16} />
            </button>
        </div>
    );
}

function EmptyState({ reset }: { reset: () => void }) {
    return (
        <tr key="empty">
            <td colSpan={5} className="py-20 text-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center border-2 border-dashed border-gray-200">
                    <MessageSquare size={24} className="text-gray-200" />
                    </div>
                    <div>
                    <p className="text-xs font-black text-gray-900 uppercase">Buffer Cleared</p>
                    <p className="text-[10px] text-gray-400 mt-1 uppercase font-bold">No active grievances detected matching filters.</p>
                    </div>
                    <button 
                    onClick={reset}
                    className="bg-gray-900 text-white px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-primary-blue transition-all"
                    >
                    Refuel Matrix
                    </button>
                </div>
            </td>
        </tr>
    );
}
