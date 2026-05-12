'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Briefcase,
  Settings,
  Menu,
  X,
  Bell,
  CheckCheck,
  Clock,
  Zap,
  Mail,
  UserPlus,
  Trash2
} from 'lucide-react';
import { signOut } from 'next-auth/react';
import axiosInstance from '@/lib/axios';
import { motion, AnimatePresence } from 'framer-motion';

interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  is_read: number;
  created_at: string;
  reference_id?: number;
}

export default function Navbar({ onToggle, isOpen }: { onToggle: () => void; isOpen: boolean }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const response = await axiosInstance.get('/notifications');
      if (response.data.success) {
        setNotifications(response.data.data.notifications);
        setUnreadCount(response.data.data.unreadCount);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 5 seconds
    const interval = setInterval(fetchNotifications, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAsRead = async (id: number) => {
    try {
      await axiosInstance.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axiosInstance.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem('token');
    await signOut({ callbackUrl: '/login' });
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_application': return <UserPlus size={14} />;
      case 'assessment_booked': return <Zap size={14} />;
      case 'interview_booked': return <Calendar size={14} />;
      case 'email_sent': return <Mail size={14} />;
      default: return <Bell size={14} />;
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSecs = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSecs < 60) return 'Just now';
    if (diffInSecs < 3600) return `${Math.floor(diffInSecs / 60)}m ago`;
    if (diffInSecs < 86400) return `${Math.floor(diffInSecs / 3600)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <nav className="fixed top-0 z-[110] w-full bg-white border-b border-gray-100 shadow-sm">
      <div className="px-4 py-3 lg:px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-start">
            <button
              onClick={onToggle}
              className="inline-flex items-center p-2 text-sm text-gray-500 rounded-lg lg:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <Link href="/dashboard" className="flex items-center gap-2 ml-2 md:mr-24 font-bold">
              <span className="text-xl font-black tracking-tighter text-gray-900">
                HR<span className="text-primary-blue">CODESTEEM</span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2 rounded-xl transition-all relative ${showNotifications ? 'bg-primary-blue/10 text-primary-blue' : 'text-gray-500 hover:bg-gray-50'}`}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-error-red text-[8px] font-black text-white ring-2 ring-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-80 md:w-96 bg-white rounded-[2rem] shadow-2xl border border-gray-100 overflow-hidden z-50"
                  >
                    <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                      <div>
                        <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest italic">Notifications</h3>
                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter mt-0.5">You have {unreadCount} unread messages</p>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-blue/5 text-primary-blue rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-primary-blue hover:text-white transition-all active:scale-95"
                        >
                          <CheckCheck size={12} />
                          Mark all as read
                        </button>
                      )}
                    </div>

                    <div className="max-h-[400px] overflow-y-auto premium-scrollbar">
                      {notifications.length > 0 ? (
                        <div className="divide-y divide-gray-50">
                          {notifications.map((notification) => (
                            <div
                              key={notification.id}
                              onClick={() => !notification.is_read && markAsRead(notification.id)}
                              className={`p-5 hover:bg-gray-50 transition-colors cursor-pointer group relative ${!notification.is_read ? 'bg-primary-blue/[0.02]' : ''}`}
                            >
                              <div className="flex gap-4">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${!notification.is_read ? 'bg-primary-blue text-white' : 'bg-gray-100 text-gray-400'
                                  }`}>
                                  {getNotificationIcon(notification.type)}
                                </div>
                                <div className="space-y-1 pr-4">
                                  <div className="flex items-center justify-between gap-2">
                                    <h4 className={`text-[11px] font-black uppercase tracking-tight line-clamp-1 ${!notification.is_read ? 'text-gray-900' : 'text-gray-500'}`}>
                                      {notification.title}
                                    </h4>
                                    <span className="text-[8px] font-bold text-gray-400 whitespace-nowrap uppercase tracking-widest flex items-center gap-1">
                                      <Clock size={8} />
                                      {formatTime(notification.created_at)}
                                    </span>
                                  </div>
                                  <p className={`text-[11px] leading-relaxed ${!notification.is_read ? 'text-gray-600 font-medium' : 'text-gray-400'}`}>
                                    {notification.message}
                                  </p>
                                </div>
                              </div>
                              {!notification.is_read && (
                                <div className="absolute right-5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-primary-blue rounded-full"></div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-12 text-center">
                          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 mx-auto mb-4">
                            <Bell size={24} />
                          </div>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No notifications yet</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center ml-3 gap-3">
              <button
                onClick={handleLogout}
                className="hidden md:block text-xs font-black uppercase tracking-widest text-gray-400 hover:text-red-500 transition-colors"
              >
                Logout
              </button>
              <button className="flex text-sm bg-gray-800 rounded-full focus:ring-4 focus:ring-gray-300 shadow-lg shadow-gray-200">
                <div className="w-9 h-9 rounded-full bg-primary-blue flex items-center justify-center text-white font-black text-xs border-2 border-white">
                  JS
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
