import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  CreditCard,
  Edit2,
  Camera
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user?.name || 'John Doe',
    email: user?.email || 'john.doe@example.com',
    phone: user?.phone || '9876543210',
    countryCode: user?.countryCode || '+91'
  });
  const fileInputRef = useRef(null);

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        setIsSaving(true);
        toast.loading('Uploading avatar...', { id: 'avatar' });
        await updateUser({ ...editForm, avatar: reader.result });
        toast.success('Avatar updated successfully!', { id: 'avatar' });
      } catch (error) {
        toast.error('Failed to update avatar', { id: 'avatar' });
      } finally {
        setIsSaving(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await updateUser(editForm);
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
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
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white m-0">My Profile</h1>
          <p className="text-gray-400 mt-1">Manage your personal information and preferences</p>
        </div>
        <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition-all active:scale-95">
          <Edit2 size={18} className="text-neon-green" />
          <span>Edit Profile</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 space-y-6"
        >
          <div className="glass-dark p-8 rounded-[2.5rem] border border-white/5 flex flex-col items-center text-center">
            <div className="relative group">
              <div className="w-32 h-32 rounded-[2rem] bg-gradient-to-tr from-neon-green to-neon-blue p-1 mb-6">
                <div className="w-full h-full rounded-[1.8rem] bg-dark-900 flex items-center justify-center overflow-hidden">
                  {user?.avatar ? (
                    <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User size={64} className="text-gray-600" />
                  )}
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleAvatarUpload} 
                accept="image/*" 
                className="hidden" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()} 
                disabled={isSaving}
                className="absolute bottom-6 right-0 w-10 h-10 rounded-xl bg-dark-800 border border-white/10 flex items-center justify-center text-white hover:text-neon-green transition-colors shadow-xl opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all disabled:opacity-50"
              >
                <Camera size={18} />
              </button>
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-1">{editForm.name}</h2>
            <p className="text-neon-green text-sm font-medium px-3 py-1 bg-neon-green/10 rounded-full mb-6">Premium Member</p>
            
            <div className="w-full grid grid-cols-2 gap-4 mt-2">
              <div className="glass p-4 rounded-2xl border-white/5">
                <p className="text-gray-500 text-xs mb-1 uppercase tracking-wider">Total Bookings</p>
                <p className="text-xl font-bold text-white">42</p>
              </div>
              <div className="glass p-4 rounded-2xl border-white/5">
                <p className="text-gray-500 text-xs mb-1 uppercase tracking-wider">Loyalty Points</p>
                <p className="text-xl font-bold text-white">1.2k</p>
              </div>
            </div>
          </div>

          <div className="glass-dark p-6 rounded-[2rem] border border-white/5 space-y-4">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest px-2">Account Security</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={18} className="text-neon-green" />
                  <span className="text-sm text-gray-300">2FA Enabled</span>
                </div>
                <div className="w-10 h-5 bg-neon-green/20 rounded-full relative">
                  <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-neon-green rounded-full shadow-[0_0_8px_rgba(0,255,136,0.5)]" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Details Section */}
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="lg:col-span-2 space-y-8"
        >
          <motion.div variants={item} className="glass-dark p-8 rounded-[2.5rem] border border-white/5">
            <h3 className="text-xl font-bold text-white mb-8">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2 px-1">
                  <User size={14} /> Full Name
                </label>
                <div className="glass px-5 py-4 rounded-2xl border-white/5 text-gray-200 font-medium">
                  {editForm.name}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2 px-1">
                  <Mail size={14} /> Email Address
                </label>
                <div className="glass px-5 py-4 rounded-2xl border-white/5 text-gray-200 font-medium">
                  {editForm.email}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2 px-1">
                  <Phone size={14} /> Phone Number
                </label>
                <div className="glass px-5 py-4 rounded-2xl border-white/5 text-gray-200 font-medium">
                  {editForm.countryCode} {editForm.phone}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2 px-1">
                  <Calendar size={14} /> Member Since
                </label>
                <div className="glass px-5 py-4 rounded-2xl border-white/5 text-gray-200 font-medium">
                  January 2024
                </div>
              </div>
            </div>
          </motion.div>



          <motion.div variants={item} className="p-6 rounded-3xl bg-neon-blue/10 border border-neon-blue/20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-neon-blue/20 flex items-center justify-center text-neon-blue">
                <MapPin size={24} />
              </div>
              <div>
                <h4 className="font-bold text-white">Favorite Parking Zone</h4>
                <p className="text-sm text-gray-400">Sector 12, Downtown Mall (Level 2)</p>
              </div>
            </div>
            <button onClick={() => toast.success('Map feature loading...')} className="text-sm font-bold text-neon-blue hover:underline">Change</button>
          </motion.div>
        </motion.div>
      </div>

      <AnimatePresence>
        {isEditing && (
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
              <h2 className="text-2xl font-bold text-white mb-6">Edit Profile</h2>
              <div className="space-y-4 mb-8">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Full Name</label>
                  <input 
                    type="text" 
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-neon-green/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Email Address</label>
                  <input 
                    type="email" 
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-neon-green/50"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Phone Number</label>
                  <div className="flex gap-3">
                    <select
                      value={editForm.countryCode}
                      onChange={(e) => setEditForm({...editForm, countryCode: e.target.value})}
                      className="bg-white/5 border border-white/10 rounded-xl py-3 px-3 text-white focus:outline-none focus:border-neon-green/50 cursor-pointer w-24"
                    >
                      <option value="+91" className="bg-dark-900">🇮🇳 +91</option>
                      <option value="+1" className="bg-dark-900">🇺🇸 +1</option>
                      <option value="+44" className="bg-dark-900">🇬🇧 +44</option>
                      <option value="+61" className="bg-dark-900">🇦🇺 +61</option>
                      <option value="+81" className="bg-dark-900">🇯🇵 +81</option>
                    </select>
                    <input 
                      type="tel" 
                      value={editForm.phone}
                      onChange={(e) => setEditForm({...editForm, phone: e.target.value.replace(/[^0-9]/g, '')})}
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-neon-green/50"
                      placeholder="9876543210"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-white font-bold hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 px-4 py-3 rounded-xl bg-neon-green text-dark-900 font-bold glow-green hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
