import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { Menu, Bell, Search, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useParking } from '../context/ParkingContext';
import { useLocation, useNavigate } from 'react-router-dom';

const Layout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Maintenance Alert', message: 'Sensors in Sector B are undergoing maintenance.', unread: true },
    { id: 2, title: 'Booking Confirmed', message: 'Your slot A12 has been confirmed.', unread: true }
  ]);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path === '/slots') return 'Parking Slots';
    if (path === '/bookings') return 'My Bookings';
    if (path === '/profile') return 'My Profile';
    if (path === '/settings') return 'Settings';
    if (path === '/help') return 'Support Center';
    return 'Smart Parking';
  };

  return (
    <div className="min-h-screen gradient-bg flex">
      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      {/* Main Content */}
      <main className="flex-1 lg:ml-72 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 glass sticky top-0 z-30 flex items-center justify-between px-6 lg:px-10 border-b border-white/5">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-gray-400 hover:text-white"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-xl font-bold text-white tracking-tight">{getPageTitle()}</h2>
          </div>

          <div className="flex items-center gap-4 lg:gap-6 relative">
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
                className="relative p-2 text-gray-400 hover:text-neon-green transition-colors"
              >
                <Bell size={22} />
                {notifications.some(n => n.unread) && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-neon-red rounded-full border-2 border-dark-900" />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 glass-dark border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
                      <h3 className="font-bold text-white">Notifications</h3>
                      {notifications.some(n => n.unread) && (
                        <button 
                          onClick={() => setNotifications(notifications.map(n => ({ ...n, unread: false })))} 
                          className="text-xs text-neon-green hover:underline"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.map(notif => (
                        <div 
                          key={notif.id} 
                          className={`p-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors cursor-pointer ${notif.unread ? 'bg-white/[0.02]' : 'opacity-60'}`}
                        >
                          <div className="flex justify-between items-start">
                            <p className="text-sm text-white font-medium">{notif.title}</p>
                            {notif.unread && <span className="w-2 h-2 rounded-full bg-neon-red mt-1 shrink-0 shadow-[0_0_8px_rgba(255,51,102,0.6)]" />}
                          </div>
                          <p className="text-xs text-gray-400 mt-1">{notif.message}</p>
                        </div>
                      ))}
                      {notifications.length === 0 && (
                        <div className="p-8 text-center text-sm text-gray-500">No new notifications</div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="h-8 w-[1px] bg-white/10" />
            
            {/* User Profile */}
            <div className="relative">
              <div 
                className="flex items-center gap-3 cursor-pointer"
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
              >
                <span className="hidden sm:block text-sm font-medium text-gray-300">Welcome, <span className="text-neon-green">{user?.name}</span></span>
                <div className="w-10 h-10 rounded-full border-2 border-neon-green/20 p-[2px] overflow-hidden hover:border-neon-green transition-colors">
                  <img src={user?.avatar} alt="Profile" className="w-full h-full rounded-full" />
                </div>
              </div>

              <AnimatePresence>
                {showProfileMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-48 glass-dark border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-2">
                      <button 
                        onClick={() => { navigate('/profile'); setShowProfileMenu(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                      >
                        Profile
                      </button>
                      <button 
                        onClick={() => { navigate('/settings'); setShowProfileMenu(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                      >
                        Settings
                      </button>
                      <div className="h-[1px] bg-white/5 my-1" />
                      <button 
                        onClick={() => {
                          logout();
                          navigate('/login');
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-neon-red hover:bg-neon-red/10 rounded-xl transition-colors"
                      >
                        Logout
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 lg:p-10 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Decorative background elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[-1] overflow-hidden">
        <div className="absolute top-[10%] left-[5%] w-96 h-96 bg-neon-green/10 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[10%] right-[5%] w-[500px] h-[500px] bg-neon-blue/5 rounded-full blur-[150px] animate-float" />
      </div>
    </div>
  );
};

export default Layout;
