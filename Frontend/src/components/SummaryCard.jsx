import React from 'react';
import { motion } from 'framer-motion';

import AnimatedCounter from './AnimatedCounter';

const SummaryCard = ({ title, value, icon: Icon, trend, color, isLoading }) => {
  const colorMap = {
    green: 'from-neon-green/20 to-neon-green/5 text-neon-green border-neon-green/20',
    red: 'from-neon-red/20 to-neon-red/5 text-neon-red border-neon-red/20',
    blue: 'from-neon-blue/20 to-neon-blue/5 text-neon-blue border-neon-blue/20',
    purple: 'from-neon-purple/20 to-neon-purple/5 text-neon-purple border-neon-purple/20',
  };

  const iconBgMap = {
    green: 'bg-neon-green/20',
    red: 'bg-neon-red/20',
    blue: 'bg-neon-blue/20',
    purple: 'bg-neon-purple/20',
  };

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className={`relative p-6 rounded-3xl glass border ${colorMap[color] || colorMap.blue} overflow-hidden group`}
    >
      {/* Background Decor */}
      <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-10 blur-2xl ${iconBgMap[color] || iconBgMap.blue}`} />

      <div className="flex items-start justify-between">
        <div className="space-y-4">
          <p className="text-sm font-medium text-gray-400 group-hover:text-gray-300 transition-colors">{title}</p>
          <div className="flex items-baseline gap-2">
            {isLoading ? (
              <div className="h-10 w-24 skeleton rounded-lg" />
            ) : (
              <h3 className="text-4xl font-bold tracking-tight text-white">
                <AnimatedCounter to={typeof value === 'number' ? value : parseInt(value.replace(/,/g, ''))} />
                {typeof value === 'string' && value.includes(',') && ','}
                {typeof value === 'string' && isNaN(value) && value}
              </h3>
            )}
            {!isLoading && trend && (
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${trend.startsWith('+') ? 'bg-neon-green/10 text-neon-green' : 'bg-neon-red/10 text-neon-red'}`}>
                {trend}
              </span>
            )}
          </div>
        </div>
        <div className={`p-4 rounded-2xl ${iconBgMap[color] || iconBgMap.blue} group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={28} />
        </div>
      </div>
      
      {/* Progress Line */}
      {!isLoading && (
        <div className="mt-6 h-[2px] w-full bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '70%' }}
            transition={{ duration: 1, delay: 0.2 }}
            className={`h-full ${color === 'green' ? 'bg-neon-green' : color === 'red' ? 'bg-neon-red' : 'bg-neon-blue'}`}
          />
        </div>
      )}
    </motion.div>
  );
};

export default SummaryCard;
