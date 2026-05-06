import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings as SettingsIcon,
  Bell, 
  Lock, 
  Eye, 
  Palette, 
  Smartphone, 
  Globe, 
  HelpCircle,
  LogOut,
  ChevronRight,
  UserCheck,
  Moon,
  Sun,
  ShieldCheck,
  Mail
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const Settings = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('general');
  const [activeModal, setActiveModal] = useState(null);

  const [toggles, setToggles] = useState({
    privacyMode: true,
    twoFactor: true,
    pushNotifs: true,
    emailAlerts: false,
    smsNotifs: true,
    darkMode: true,
    lightMode: false,
  });

  const handleToggle = (key) => {
    setToggles(prev => {
      if (key === 'darkMode' && !prev.darkMode) return { ...prev, darkMode: true, lightMode: false };
      if (key === 'lightMode' && !prev.lightMode) return { ...prev, lightMode: true, darkMode: false };
      return { ...prev, [key]: !prev[key] };
    });
  };

  const handleRowClick = (title) => {
    toast.success(`${title} settings opened`, {
      style: { background: '#333', color: '#fff' },
      icon: '⚙️',
    });
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  const SettingRow = ({ icon: Icon, title, description, color = 'blue', action, onClick }) => (
    <motion.div 
      variants={item}
      onClick={onClick || (() => handleRowClick(title))}
      className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all border border-transparent hover:border-white/5 group cursor-pointer"
    >
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-neon-${color}/10 text-neon-${color} group-hover:scale-110 transition-transform`}>
          <Icon size={20} />
        </div>
        <div>
          <h4 className="text-sm font-bold text-white group-hover:text-neon-green transition-colors">{title}</h4>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </div>
      {action ? action : <ChevronRight size={18} className="text-gray-600 group-hover:text-neon-green group-hover:translate-x-1 transition-all" />}
    </motion.div>
  );

  const Toggle = ({ enabled }) => (
    <div className={`w-10 h-5 rounded-full relative transition-colors ${enabled ? 'bg-neon-green/20' : 'bg-white/10'}`}>
      <div className={`absolute top-0.5 w-4 h-4 rounded-full transition-all ${enabled ? 'right-0.5 bg-neon-green shadow-[0_0_8px_rgba(0,255,136,0.5)]' : 'left-0.5 bg-gray-500'}`} />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white m-0">Settings</h1>
          <p className="text-gray-400 mt-1">Customize your system preferences and account</p>
        </div>
        <button 
          onClick={() => {
            logout();
            toast.success('Logged out successfully');
          }}
          className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 font-bold hover:bg-red-500/20 transition-all active:scale-95"
        >
          <LogOut size={18} />
          <span>Log Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <div className="md:col-span-1 space-y-2">
          {[
            { id: 'general', label: 'General', icon: SettingsIcon },
            { id: 'security', label: 'Security', icon: Lock },
            { id: 'notifications', label: 'Alerts', icon: Bell },
            { id: 'appearance', label: 'Display', icon: Palette },
            { id: 'help', label: 'Support', icon: HelpCircle },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === tab.id 
                ? 'bg-neon-green/10 text-neon-green border border-neon-green/20 font-bold' 
                : 'text-gray-500 hover:text-white hover:bg-white/5 font-medium'
              }`}
            >
              <tab.icon size={18} />
              <span className="text-sm">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="md:col-span-3">
          <motion.div 
            key={activeTab}
            variants={container}
            initial="hidden"
            animate="show"
            className="glass-dark p-8 rounded-[2.5rem] border border-white/5 space-y-8"
          >
            {activeTab === 'general' && (
              <>
                <h3 className="text-xl font-bold text-white">General Settings</h3>
                <div className="space-y-4">
                  <SettingRow 
                    icon={Globe} 
                    title="Language" 
                    description="English (US)" 
                    color="blue"
                  />
                  <SettingRow 
                    icon={Smartphone} 
                    title="Mobile App" 
                    description="Linked to iPhone 15 Pro" 
                    color="purple"
                    action={<span className="text-xs font-bold text-neon-green uppercase bg-neon-green/10 px-2 py-1 rounded">Active</span>}
                  />
                  <SettingRow 
                    icon={UserCheck} 
                    title="Privacy Mode" 
                    description="Hide your booking activity from others" 
                    color="green"
                    action={<Toggle enabled={toggles.privacyMode} />}
                    onClick={() => handleToggle('privacyMode')}
                  />
                </div>
              </>
            )}

            {activeTab === 'security' && (
              <>
                <h3 className="text-xl font-bold text-white">Security & Login</h3>
                <div className="space-y-4">
                  <SettingRow 
                    icon={Lock} 
                    title="Change Password" 
                    description="Last changed 3 months ago" 
                    color="red"
                    onClick={() => setActiveModal('password')}
                  />
                  <SettingRow 
                    icon={ShieldCheck} 
                    title="Two-Factor Authentication" 
                    description="Secure your account with 2FA" 
                    color="green"
                    action={<Toggle enabled={toggles.twoFactor} />}
                    onClick={() => {
                      handleToggle('twoFactor');
                      toast.success(toggles.twoFactor ? '2FA Disabled' : '2FA Enabled');
                    }}
                  />
                  <SettingRow 
                    icon={Eye} 
                    title="Login Activity" 
                    description="Check recent login history" 
                    color="blue"
                    onClick={() => setActiveModal('activity')}
                  />
                </div>
              </>
            )}

            {activeTab === 'notifications' && (
              <>
                <h3 className="text-xl font-bold text-white">Notification Preferences</h3>
                <div className="space-y-4">
                  <SettingRow 
                    icon={Bell} 
                    title="Push Notifications" 
                    description="Receive alerts on your device" 
                    color="blue"
                    action={<Toggle enabled={toggles.pushNotifs} />}
                    onClick={() => {
                      handleToggle('pushNotifs');
                      toast.success(toggles.pushNotifs ? 'Push Notifications Disabled' : 'Push Notifications Enabled');
                    }}
                  />
                  <SettingRow 
                    icon={Mail} 
                    title="Email Alerts" 
                    description="Get booking receipts via email" 
                    color="purple"
                    action={<Toggle enabled={toggles.emailAlerts} />}
                    onClick={() => {
                      handleToggle('emailAlerts');
                      toast.success(toggles.emailAlerts ? 'Email Alerts Disabled' : 'Email Alerts Enabled');
                    }}
                  />
                  <SettingRow 
                    icon={Smartphone} 
                    title="SMS Notifications" 
                    description="Important updates via text" 
                    color="green"
                    action={<Toggle enabled={toggles.smsNotifs} />}
                    onClick={() => {
                      handleToggle('smsNotifs');
                      toast.success(toggles.smsNotifs ? 'SMS Notifications Disabled' : 'SMS Notifications Enabled');
                    }}
                  />
                </div>
              </>
            )}

            {activeTab === 'appearance' && (
              <>
                <h3 className="text-xl font-bold text-white">Display & Theme</h3>
                <div className="space-y-4">
                  <SettingRow 
                    icon={Moon} 
                    title="Dark Mode" 
                    description="The default sleek interface" 
                    color="blue"
                    action={<Toggle enabled={toggles.darkMode} />}
                    onClick={() => {
                      if (!toggles.darkMode) {
                        handleToggle('darkMode');
                        toast.success('Dark Mode enabled');
                      }
                    }}
                  />
                  <SettingRow 
                    icon={Sun} 
                    title="Light Mode" 
                    description="Switch to a lighter experience" 
                    color="yellow"
                    action={<Toggle enabled={toggles.lightMode} />}
                    onClick={() => {
                      if (!toggles.lightMode) {
                        handleToggle('lightMode');
                        toast.success('Light Mode is currently in beta testing', { icon: '🚧' });
                      }
                    }}
                  />
                  <SettingRow 
                    icon={Palette} 
                    title="Accent Color" 
                    description="Customize the primary system color" 
                    color="green"
                    action={<div className="w-4 h-4 rounded-full bg-neon-green glow-green" />}
                    onClick={() => toast.success('Custom accent colors coming in v1.3', { icon: '🎨' })}
                  />
                </div>
              </>
            )}

            {activeTab === 'help' && (
              <>
                <h3 className="text-xl font-bold text-white">Support & Info</h3>
                <div className="space-y-4">
                  <SettingRow 
                    icon={HelpCircle} 
                    title="Help Center" 
                    description="FAQs and system tutorials" 
                    color="blue"
                    onClick={() => navigate('/help')}
                  />
                  <SettingRow 
                    icon={Smartphone} 
                    title="Version Information" 
                    description="Smart Parking v1.2.0-stable" 
                    color="gray"
                    action={<span className="text-xs text-gray-500 font-medium">Up to date</span>}
                  />
                </div>
              </>
            )}

            <div className="pt-6 border-t border-white/5">
              <button className="text-sm font-bold text-gray-500 hover:text-red-500 transition-colors uppercase tracking-widest">
                Delete Account
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {activeModal === 'password' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-dark p-8 rounded-[2.5rem] w-full max-w-md border border-white/10"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Change Password</h2>
              <div className="space-y-4 mb-8">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Current Password</label>
                  <input 
                    type="password" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-neon-green/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">New Password</label>
                  <input 
                    type="password" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-neon-green/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Confirm New Password</label>
                  <input 
                    type="password" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-neon-green/50"
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => setActiveModal(null)}
                  className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-white font-bold hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    toast.success('Password changed successfully');
                    setActiveModal(null);
                  }}
                  className="flex-1 px-4 py-3 rounded-xl bg-neon-green text-dark-900 font-bold glow-green hover:scale-105 active:scale-95 transition-all"
                >
                  Update Password
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {activeModal === 'activity' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-dark p-8 rounded-[2.5rem] w-full max-w-md border border-white/10"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Login Activity</h2>
                <button onClick={() => setActiveModal(null)} className="text-gray-400 hover:text-white">✕</button>
              </div>
              <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-white">Windows • Chrome</p>
                    <span className="text-xs text-neon-green font-bold">Active now</span>
                  </div>
                  <p className="text-xs text-gray-400">IP: 192.168.1.100 • Patiala, IN</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-white">MacBook Pro • Safari</p>
                    <span className="text-xs text-gray-500">2 days ago</span>
                  </div>
                  <p className="text-xs text-gray-400">IP: 192.168.1.102 • Patiala, IN</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-bold text-white">iPhone 15 • App</p>
                    <span className="text-xs text-gray-500">1 week ago</span>
                  </div>
                  <p className="text-xs text-gray-400">IP: 10.0.0.5 • New Delhi, IN</p>
                </div>
              </div>
              <button 
                onClick={() => toast.success('Logged out from all other devices')}
                className="w-full px-4 py-3 rounded-xl border border-red-500/30 text-red-500 font-bold hover:bg-red-500/10 transition-colors"
              >
                Log out of all other sessions
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Settings;
