import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ParkingCircle, 
  MapPin, 
  Info, 
  Zap, 
  Accessibility, 
  RefreshCw,
  Filter,
  CheckCircle2,
  XCircle,
  Car
} from 'lucide-react';
import { useParking } from '../context/ParkingContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Slots = () => {
  const { slots, loading, refreshing, fetchSlots, bookSlot, mlStats } = useParking();
  const { user } = useAuth();
  const [filter, setFilter] = useState('all');
  const [selectedDuration, setSelectedDuration] = useState(1);

  // Only display slots if mlStats is present (matching Dashboard behavior)
  const displaySlots = mlStats ? slots : [];

  const filteredSlots = displaySlots.filter(slot => {
    return filter === 'all' || slot.status === filter;
  });

  const handleBooking = async (slot) => {
    try {
      await bookSlot(slot.dbId, selectedDuration);
      toast.success(`Slot ${slot.slot_number} booked for ${selectedDuration}h successfully!`);
    } catch (error) {
      toast.error(error || 'Booking failed. Please try again.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white m-0">Live Parking Grid</h1>
          <p className="text-gray-400 mt-1">Select a slot to start booking</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex glass p-1 rounded-2xl border-white/5">
            {['all', 'available', 'occupied'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${filter === f ? 'bg-neon-green text-dark-900 glow-green' : 'text-gray-400 hover:text-white'}`}
              >
                {f}
              </button>
            ))}
          </div>

          <button 
            onClick={() => fetchSlots(true)}
            className={`p-2.5 rounded-2xl glass border-white/5 text-gray-400 hover:text-neon-green transition-all ${refreshing ? 'animate-spin' : ''}`}
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-6 px-2">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-neon-green" />
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-neon-red" />
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Occupied</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-neon-blue" />
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">EV Charging</span>
        </div>
        <div className="flex items-center gap-2">
          <Accessibility size={14} className="text-neon-purple" />
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Handicapped</span>
        </div>
      </div>

      {/* Slots Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {[...Array(32)].map((_, i) => (
            <div key={i} className="aspect-square skeleton rounded-3xl" />
          ))}
        </div>
      ) : (
        <motion.div 
          layout
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4"
        >
          <AnimatePresence>
            {filteredSlots.map((slot) => (
              <motion.div
                key={slot.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -5 }}
                className={`relative aspect-square rounded-[2rem] p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                  slot.status === 'available' ? 'slot-available' : 'slot-occupied'
                }`}
                onClick={() => slot.status === 'available' && handleBooking(slot)}
              >
                <div className="absolute top-3 right-3 flex gap-1">
                  {slot.type === 'ev' && <Zap size={14} className="text-neon-blue" />}
                  {slot.type === 'handicapped' && <Accessibility size={14} className="text-neon-purple" />}
                </div>
                
                <Car size={32} className={`${slot.status === 'available' ? 'text-neon-green opacity-40' : 'text-neon-red shadow-neon-red'}`} />
                
                <span className="text-xl font-black tracking-tighter text-white">{slot.id}</span>
                
                <div className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                  slot.status === 'available' ? 'bg-neon-green/10 text-neon-green' : 'bg-neon-red/10 text-neon-red'
                }`}>
                  {slot.status}
                </div>
                
                {/* Hover Info Overlay */}
                <div className="absolute inset-0 bg-dark-900/90 backdrop-blur-sm rounded-[2rem] opacity-0 hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4 text-center">
                   <p className="text-xs font-bold text-gray-400 mb-1">{slot.floor}</p>
                   <p className="text-sm font-black text-white mb-2">{slot.type.toUpperCase()}</p>
                   
                   {slot.status === 'available' ? (
                     <>
                       <div className="flex gap-2 mb-3">
                         {[1, 2, 4].map(h => (
                           <button 
                             key={h}
                             onClick={(e) => {
                               e.stopPropagation();
                               setSelectedDuration(h);
                             }}
                             className={`w-8 h-8 rounded-lg text-[10px] font-black border transition-all ${selectedDuration === h ? 'bg-neon-green text-dark-900 border-neon-green glow-green' : 'border-white/10 text-gray-400'}`}
                           >
                             {h}h
                           </button>
                         ))}
                       </div>
                       <button 
                         onClick={(e) => {
                           e.stopPropagation();
                           handleBooking(slot);
                         }}
                         className="text-xs font-black bg-neon-green text-dark-900 px-4 py-2 rounded-xl glow-green uppercase hover:scale-105 active:scale-95 transition-all"
                       >
                         Book Now
                       </button>
                     </>
                   ) : (
                     <p className="text-[10px] font-bold text-neon-red uppercase">Reserved</p>
                   )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {filteredSlots.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500">
          <ParkingCircle size={64} className="mb-4 opacity-20" />
          <p className="text-xl font-medium">No slots found matching your criteria</p>
        </div>
      )}
    </div>
  );
};

export default Slots;
