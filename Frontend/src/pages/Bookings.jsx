import React from 'react';
import { motion } from 'framer-motion';
import { 
  History, 
  Download, 
  Filter, 
  Calendar,
  Clock,
  ArrowUpRight,
  MoreVertical,
  CheckCircle2,
  XCircle,
  HelpCircle
} from 'lucide-react';
import { useParking } from '../context/ParkingContext';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Bookings = () => {
  const { bookings, loading, releaseSlot } = useParking();
  const navigate = useNavigate();

  const handleCheckOut = async (bookingId) => {
    try {
      await releaseSlot(bookingId);
      toast.success('Checked out successfully! Slot released.');
    } catch (error) {
      toast.error('Failed to checkout.');
    }
  };

  const exportToCSV = () => {
    if (!bookings || bookings.length === 0) {
      toast.error('No bookings to export');
      return;
    }

    const headers = ['Booking ID', 'Slot', 'Date', 'Duration', 'Status'];
    const rows = bookings.map(b => [
      b.id,
      b.slotId,
      new Date(b.startTime).toLocaleDateString(),
      b.duration,
      b.status
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'smart_parking_bookings.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('CSV downloaded successfully!');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-neon-green/10 text-neon-green border-neon-green/20';
      case 'active': return 'bg-neon-blue/10 text-neon-blue border-neon-blue/20';
      case 'cancelled': return 'bg-neon-red/10 text-neon-red border-neon-red/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white m-0">Booking History</h1>
          <p className="text-gray-400 mt-1">Manage and track your parking reservations</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-2 glass px-6 py-3 rounded-2xl border-white/5 text-gray-300 hover:text-white transition-all"
          >
            <Download size={18} />
            <span className="font-semibold text-sm">Export CSV</span>
          </button>
          <button 
            onClick={() => navigate('/slots')}
            className="bg-neon-green text-dark-900 px-6 py-3 rounded-2xl font-bold text-sm glow-green hover:scale-105 active:scale-95 transition-all"
          >
            New Booking
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-dark p-2 rounded-3xl border border-white/5 flex flex-wrap items-center justify-end gap-2">
        <button onClick={() => toast.success('Date filter clicked')} className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white transition-colors">
          <Calendar size={18} />
          <span className="text-sm font-medium">All Time</span>
        </button>
        <button onClick={() => toast.success('Status filter clicked')} className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white transition-colors">
          <Filter size={18} />
          <span className="text-sm font-medium">Status</span>
        </button>
      </div>

      {/* Bookings Table/Cards */}
      <div className="glass-dark rounded-[2.5rem] border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="px-8 py-5 text-xs font-bold text-gray-500 uppercase tracking-widest">Booking ID</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-500 uppercase tracking-widest">Slot</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-500 uppercase tracking-widest">Duration</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-500 uppercase tracking-widest">Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking, index) => (
                <motion.tr 
                  key={booking.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group hover:bg-white/[0.02] transition-colors border-b border-white/5 last:border-0"
                >
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-white group-hover:text-neon-blue transition-colors">{booking.id}</span>
                      <span className="text-[10px] text-gray-500 mt-1">{new Date(booking.startTime).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-xs font-black text-gray-400 group-hover:text-neon-green border border-white/5">
                        {booking.slotId}
                      </div>
                      <span className="text-sm font-medium text-gray-300">Level 1</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Clock size={14} />
                      <span className="text-sm">{booking.duration}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase border ${getStatusColor(booking.status)}`}>
                      {booking.status === 'completed' && <CheckCircle2 size={12} />}
                      {booking.status === 'cancelled' && <XCircle size={12} />}
                      {booking.status === 'active' && <div className="w-1.5 h-1.5 rounded-full bg-neon-blue animate-pulse" />}
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    {booking.status === 'active' ? (
                      <button 
                        onClick={() => handleCheckOut(booking.id)}
                        className="bg-neon-blue text-dark-900 px-4 py-1.5 rounded-xl font-bold text-[10px] uppercase glow-blue hover:scale-105 active:scale-95 transition-all"
                      >
                        Check Out
                      </button>
                    ) : (
                      <button 
                        onClick={() => toast.success('Options clicked')}
                        className="p-2 text-gray-500 hover:text-white transition-colors"
                      >
                        <MoreVertical size={18} />
                      </button>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {loading && (
          <div className="p-20 space-y-4">
             {[...Array(5)].map((_, i) => (
               <div key={i} className="h-12 w-full skeleton rounded-xl" />
             ))}
          </div>
        )}

        {bookings.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <History size={64} className="mb-4 opacity-20" />
            <p className="text-xl font-medium">No bookings found</p>
          </div>
        )}
      </div>


    </div>
  );
};

export default Bookings;
