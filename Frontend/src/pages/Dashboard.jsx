import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  ParkingCircle, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  ArrowRight,
  ParkingSquare,
  AlertTriangle
} from 'lucide-react';
import SummaryCard from '../components/SummaryCard';
import Detection from './Detection';
import { useParking } from '../context/ParkingContext';
import { toast } from 'react-hot-toast';
import { occupancyData, hourlyData } from '../data/mockData';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';

const Dashboard = () => {
  const { totalSlots, availableSlots, occupiedSlots, loading, lastUpdated, mlStats } = useParking();
  const [showReport, setShowReport] = useState(false);
  
  // Keep the boxes 0 until the image is processed (ML stats available)
  const displayAvailable = mlStats ? mlStats.empty : 0;
  const displayOccupied = mlStats ? mlStats.occupied : 0;
  const displayTotal = displayAvailable + displayOccupied;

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
    <div className="space-y-10">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white m-0">System Overview</h1>
          <p className="text-gray-400 mt-1">Real-time monitoring and analytics</p>
        </div>
        <div className="flex items-center gap-3 glass px-4 py-2 rounded-2xl border-white/5">
          <div className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-500 animate-pulse' : 'bg-neon-green shadow-[0_0_10px_rgba(0,255,136,0.5)]'}`} />
          <span className="text-sm font-medium text-gray-300">
            {loading ? 'Updating...' : `Last updated: ${lastUpdated?.toLocaleTimeString()}`}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <SummaryCard 
          title="Total Slots" 
          value={displayTotal} 
          icon={ParkingSquare} 
          color="blue"
          isLoading={loading}
        />
        <SummaryCard 
          title="Available Slots" 
          value={displayAvailable} 
          icon={CheckCircle2} 
          color="green"
          trend={mlStats ? null : "+5%"}
          isLoading={loading}
        />
        <SummaryCard 
          title="Occupied Slots" 
          value={displayOccupied} 
          icon={Clock} 
          color="red"
          trend={mlStats ? null : "+2%"}
          isLoading={loading}
        />
        <SummaryCard 
          title="Active Users" 
          value="1,284" 
          icon={Users} 
          color="purple"
          trend="+12%"
          isLoading={loading}
        />
      </motion.div>

      {/* Embedded Live Detection Component */}
      <Detection />

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Occupancy Trend */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-dark p-8 rounded-[2.5rem] border border-white/5"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-white">Occupancy Trend</h3>
            <div className="flex items-center gap-2 text-xs font-medium text-neon-green bg-neon-green/10 px-3 py-1.5 rounded-full">
              <TrendingUp size={14} />
              <span>Weekly High: 92%</span>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={occupancyData}>
                <defs>
                  <linearGradient id="colorAvail" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00ff88" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOccu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff3366" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ff3366" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip />
                <Area type="monotone" dataKey="available" stroke="#00ff88" fillOpacity={1} fill="url(#colorAvail)" strokeWidth={3} />
                <Area type="monotone" dataKey="occupied" stroke="#ff3366" fillOpacity={1} fill="url(#colorOccu)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Peak Hours */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-dark p-8 rounded-[2.5rem] border border-white/5"
        >
          <h3 className="text-xl font-bold text-white mb-8">Today's Peak Hours</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  contentStyle={{background: '#0a0f1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px'}}
                />
                <Bar dataKey="occupancy" radius={[6, 6, 0, 0]}>
                  {hourlyData.map((entry, index) => (
                    <cell key={`cell-${index}`} fill={entry.occupancy > 80 ? '#ff3366' : '#00d4ff'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Quick Alert Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-3xl bg-gradient-to-r from-neon-red/20 to-transparent border border-neon-red/20 flex items-center gap-6"
      >
        <div className="w-12 h-12 rounded-2xl bg-neon-red/20 flex items-center justify-center text-neon-red shrink-0">
          <AlertTriangle size={24} />
        </div>
        <div>
          <h4 className="font-bold text-white">Camera Feed Calibration Required</h4>
          <p className="text-sm text-gray-400">Parking zone camera 2 is experiencing low visibility due to lighting. Automated calibration scheduled for tomorrow at 10 AM.</p>
        </div>
        <button onClick={() => setShowReport(true)} className="ml-auto text-sm font-bold text-neon-red hover:underline whitespace-nowrap">View Report</button>
      </motion.div>

      <AnimatePresence>
        {showReport && (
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
              className="glass-dark p-8 rounded-[2.5rem] w-full max-w-lg border border-white/10"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Camera Diagnostic Report</h2>
                <button onClick={() => setShowReport(false)} className="text-gray-400 hover:text-white">✕</button>
              </div>
              <div className="space-y-4 mb-6">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Issue Detected</p>
                  <p className="font-bold text-white">Low Contrast / Lens Glare</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Affected Area</p>
                  <p className="font-bold text-white">Zone 2 (Slots B01 - B10)</p>
                </div>
                <div className="p-4 rounded-xl bg-neon-red/10 border border-neon-red/20">
                  <p className="text-xs text-neon-red uppercase tracking-widest mb-1">System Recommendation</p>
                  <p className="font-medium text-white">Run auto-exposure calibration script. If issue persists, physical lens cleaning may be required.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowReport(false)}
                  className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-white font-bold hover:bg-white/5 transition-colors"
                >
                  Close
                </button>
                <button 
                  onClick={() => {
                    toast.success('Calibration sequence initiated');
                    setShowReport(false);
                  }}
                  className="flex-1 px-4 py-3 rounded-xl bg-neon-red text-white font-bold hover:bg-red-600 transition-colors"
                >
                  Run Calibration
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
