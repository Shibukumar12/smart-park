import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Upload, 
  Image as ImageIcon, 
  Video, 
  CheckCircle2, 
  XCircle,
  ParkingSquare,
  Activity,
  AlertCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useParking } from '../context/ParkingContext';

const Detection = () => {
  const { setMlStats, slots, bookSlot, fetchSlots } = useParking();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [duration, setDuration] = useState(1);
  const [isBooking, setIsBooking] = useState(false);
  const fileInputRef = useRef(null);
  
  // Get available slots from DB
  let availableDbSlots = slots.filter(s => s.status === 'available');
  
  // If ML results exist, limit the dropdown options to match the ML's "Empty" count
  if (results && typeof results.empty === 'number') {
    availableDbSlots = availableDbSlots.slice(0, results.empty);
  }

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const isValidImage = selectedFile.type.startsWith('image/');
    const isValidVideo = selectedFile.type.startsWith('video/');

    if (!isValidImage && !isValidVideo) {
      toast.error('Please upload a valid image or video file.');
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setResults(null);
    setMlStats(null);
    setError(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      const isValidImage = selectedFile.type.startsWith('image/');
      const isValidVideo = selectedFile.type.startsWith('video/');

      if (!isValidImage && !isValidVideo) {
        toast.error('Please upload a valid image or video file.');
        return;
      }

      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setResults(null);
      setMlStats(null);
      setError(null);
    }
  };

  const processMedia = async () => {
    if (!file) {
      toast.error('Please upload a file first.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    
    const isVideo = file.type.startsWith('video/');
    const endpoint = isVideo ? 'http://localhost:5001/detect/video' : 'http://localhost:5001/detect/image';
    const formKey = isVideo ? 'video' : 'image';

    const formData = new FormData();
    formData.append(formKey, file);

    try {
      // Show toast that processing started
      toast.loading(isVideo ? 'Analyzing video frames...' : 'Analyzing image...', { id: 'processing' });
      
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to connect to the AI engine. Ensure it is running.');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      // Add full URL to the output file
      data.output_url = `http://localhost:5001/outputs/${data.output_file}`;
      
      setResults(data);
      setMlStats({
        total_slots: data.total_slots,
        empty: data.empty,
        occupied: data.occupied
      });
      
      // Force an immediate refresh of the Live Parking Grid to sync with DB
      await fetchSlots(true);
      
      toast.success('Analysis complete! Database synced.', { id: 'processing' });
    } catch (err) {
      console.error(err);
      setError(err.message);
      toast.error('Processing failed.', { id: 'processing' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMLBooking = async () => {
    if (!selectedSlot) {
      toast.error('Please select a slot to book');
      return;
    }
    
    setIsBooking(true);
    try {
      // The slot.id in dropdown is actually the slot_number (e.g. 'A1'), but bookSlot needs dbId
      const slotObj = availableDbSlots.find(s => s.id === selectedSlot);
      if (!slotObj) throw new Error('Slot not found');
      
      await bookSlot(slotObj.dbId, duration);
      
      // Update local ML stats to reflect the new booking
      setMlStats(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          empty: Math.max(0, prev.empty - 1),
          occupied: prev.occupied + 1
        };
      });
      
      // Also update local results so the Detection box updates
      setResults(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          empty: Math.max(0, prev.empty - 1),
          occupied: prev.occupied + 1
        };
      });
      
      toast.success(`Successfully booked slot ${selectedSlot}!`);
      setSelectedSlot('');
    } catch (err) {
      toast.error(err || 'Failed to book slot');
    } finally {
      setIsBooking(false);
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white m-0">Live ML Detection</h2>
        <p className="text-gray-400 mt-1">Upload parking lot media to test the YOLOv8 ML engine in real-time</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Upload & Preview Section */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="glass-dark p-8 rounded-[2.5rem] border border-white/5">
            <h3 className="text-xl font-bold text-white mb-6">Input Source</h3>
            
            {!file ? (
              <div 
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-64 rounded-[2rem] border-2 border-dashed border-white/20 hover:border-neon-blue/50 bg-white/5 hover:bg-white/10 transition-all flex flex-col items-center justify-center cursor-pointer group"
              >
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-gray-400 group-hover:text-neon-blue group-hover:scale-110 transition-all mb-4">
                  <Upload size={32} />
                </div>
                <p className="text-white font-bold mb-2">Drag & Drop Media</p>
                <p className="text-sm text-gray-500">Supports JPG, PNG, MP4</p>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect}
                  accept="image/*,video/*"
                  className="hidden" 
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative w-full h-64 rounded-[2rem] overflow-hidden bg-black/50 border border-white/10 group">
                  {file.type.startsWith('video/') ? (
                    <video src={previewUrl} className="w-full h-full object-cover" controls muted />
                  ) : (
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  )}
                  
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={() => {
                        setFile(null);
                        setPreviewUrl(null);
                        setResults(null);
                        setMlStats(null);
                      }}
                      className="px-4 py-2 bg-red-500/80 text-white rounded-xl font-bold hover:bg-red-500 transition-colors"
                    >
                      Clear File
                    </button>
                  </div>
                </div>
                
                <button
                  onClick={processMedia}
                  disabled={isProcessing}
                  className="w-full py-4 rounded-2xl bg-neon-blue text-dark-900 font-bold glow-blue hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-dark-900/30 border-t-dark-900 rounded-full animate-spin" />
                      Processing AI Model...
                    </>
                  ) : (
                    <>
                      <Activity size={20} />
                      Run Detection
                    </>
                  )}
                </button>
              </div>
            )}
            
            {error && (
              <div className="mt-4 p-4 rounded-xl bg-neon-red/10 border border-neon-red/20 flex items-start gap-3">
                <AlertCircle size={20} className="text-neon-red shrink-0 mt-0.5" />
                <p className="text-sm text-neon-red font-medium">{error}</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Results Section */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="glass-dark p-8 rounded-[2.5rem] border border-white/5 h-full flex flex-col">
            <h3 className="text-xl font-bold text-white mb-6">Detection Results</h3>
            
            {!results ? (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-white/5 rounded-[2rem] bg-white/[0.02]">
                <Activity size={48} className="mb-4 opacity-20" />
                <p className="font-medium">Run detection to see results</p>
              </div>
            ) : (
              <motion.div 
                variants={container}
                initial="hidden"
                animate="show"
                className="space-y-6 flex-1"
              >
                {/* Metrics */}
                <div className="grid grid-cols-3 gap-4">
                  <motion.div variants={item} className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">Total</p>
                    <p className="text-2xl font-bold text-white">{results.empty + results.occupied}</p>
                  </motion.div>
                  <motion.div variants={item} className="p-4 rounded-2xl bg-neon-green/10 border border-neon-green/20 text-center">
                    <p className="text-xs text-neon-green font-bold uppercase tracking-widest mb-1">Empty</p>
                    <p className="text-2xl font-bold text-neon-green">{results.empty}</p>
                  </motion.div>
                  <motion.div variants={item} className="p-4 rounded-2xl bg-neon-red/10 border border-neon-red/20 text-center">
                    <p className="text-xs text-neon-red font-bold uppercase tracking-widest mb-1">Occupied</p>
                    <p className="text-2xl font-bold text-neon-red">{results.occupied}</p>
                  </motion.div>
                </div>

                {/* Output Visuals */}
                <motion.div variants={item} className="flex-1">
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Annotated Output</h4>
                  <div className="relative w-full h-64 sm:h-72 rounded-[2rem] overflow-hidden bg-black/80 border border-white/10">
                    {file.type.startsWith('video/') ? (
                      <video 
                        src={results.output_url} 
                        className="w-full h-full object-contain" 
                        controls 
                        autoPlay 
                        loop
                      />
                    ) : (
                      <img 
                        src={results.output_url} 
                        alt="Detection Result" 
                        className="w-full h-full object-contain" 
                      />
                    )}
                  </div>
                </motion.div>
                
                {/* Book a Slot Action */}
                <motion.div variants={item} className="pt-4 border-t border-white/10">
                  <h4 className="text-sm font-bold text-white mb-4">Quick Book Available Slot</h4>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <select 
                      value={selectedSlot}
                      onChange={(e) => setSelectedSlot(e.target.value)}
                      className="bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 outline-none focus:border-neon-green transition-colors flex-1"
                    >
                      <option value="" className="bg-dark-900">Select Slot</option>
                      {availableDbSlots.map(s => (
                        <option key={s.id} value={s.id} className="bg-dark-900">{s.id} (Level 1)</option>
                      ))}
                    </select>
                    
                    <select
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      className="bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 outline-none focus:border-neon-green transition-colors w-full sm:w-32"
                    >
                      <option value={1} className="bg-dark-900">1 Hour</option>
                      <option value={2} className="bg-dark-900">2 Hours</option>
                      <option value={4} className="bg-dark-900">4 Hours</option>
                    </select>
                    
                    <button 
                      onClick={handleMLBooking}
                      disabled={isBooking || !selectedSlot}
                      className="bg-neon-green text-dark-900 px-6 py-3 rounded-xl font-bold whitespace-nowrap glow-green hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
                    >
                      {isBooking ? 'Booking...' : 'Book Now'}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default Detection;
