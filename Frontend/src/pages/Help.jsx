import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  HelpCircle, 
  MessageSquare, 
  Book, 
  Mail, 
  ChevronRight,
  ExternalLink,
  Search
} from 'lucide-react';
import toast from 'react-hot-toast';

const Help = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const faqs = [
    {
      q: "How do I book a parking slot?",
      a: "Navigate to the 'Parking Slots' page, select an available (green) slot, and click the 'Book Now' button. Follow the payment prompts to confirm."
    },
    {
      q: "Can I cancel a booking?",
      a: "Yes, go to 'My Bookings', find your active booking, and select 'Cancel'. Refunds are processed automatically according to our policy."
    },
    {
      q: "What if the sensor doesn't detect my car?",
      a: "If a slot status is incorrect, please use the 'Report Issue' button on the slot details or contact our support team immediately."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <div className="text-center space-y-4">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-20 h-20 rounded-3xl bg-neon-green/10 flex items-center justify-center text-neon-green mx-auto glow-green"
        >
          <HelpCircle size={40} />
        </motion.div>
        <h1 className="text-4xl font-black text-white">How can we help?</h1>
        <p className="text-gray-400 max-w-lg mx-auto">Find answers to common questions or reach out to our technical support team.</p>
        
        <div className="relative max-w-xl mx-auto mt-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search help articles..." 
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-neon-green/50 transition-all shadow-2xl"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { icon: Book, title: "Documentation", desc: "Detailed system guides", color: "blue" },
          { icon: Mail, title: "Email Support", desc: "Response in 24h", color: "purple" },
        ].map((item, i) => (
          <motion.div 
            key={i}
            onClick={() => {
              if (item.title === "Documentation") {
                window.open('/documentation.pdf', '_blank');
              } else if (item.title === "Email Support") {
                window.location.href = 'mailto:support@smartparking.com?subject=Smart Parking Support Request';
              } else {
                toast.success(`${item.title} options opened`);
              }
            }}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass-dark p-6 rounded-[2rem] border border-white/5 hover:border-white/20 transition-all cursor-pointer group"
          >
            <div className={`w-12 h-12 rounded-2xl bg-neon-${item.color}/10 text-neon-${item.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <item.icon size={24} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
            <p className="text-sm text-gray-500 mb-4">{item.desc}</p>
            <div className="flex items-center text-xs font-bold text-neon-green uppercase tracking-wider group-hover:gap-2 transition-all">
              Learn More <ChevronRight size={14} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="glass-dark p-8 rounded-[2.5rem] border border-white/5">
        <h2 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.filter(faq => 
            faq.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
            faq.a.toLowerCase().includes(searchQuery.toLowerCase())
          ).map((faq, i) => (
            <details key={i} className="group glass p-6 rounded-3xl border-white/5 cursor-pointer">
              <summary className="flex items-center justify-between font-bold text-gray-200 list-none">
                {faq.q}
                <ChevronRight size={18} className="text-gray-500 group-open:rotate-90 transition-transform" />
              </summary>
              <p className="mt-4 text-sm text-gray-500 leading-relaxed">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </div>

      <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-neon-green/10 to-neon-blue/10 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div>
          <h3 className="text-xl font-bold text-white mb-2">Still need help?</h3>
          <p className="text-sm text-gray-400">Our support team is available 24/7 for urgent technical issues.</p>
        </div>
        <button 
          onClick={() => window.location.href = 'mailto:support@smartparking.com?subject=Urgent Support Request'} 
          className="px-8 py-3 rounded-2xl bg-white text-dark-900 font-bold hover:bg-neon-green transition-all active:scale-95 flex items-center gap-2"
        >
          Contact Support <ExternalLink size={18} />
        </button>
      </div>
    </div>
  );
};

export default Help;
