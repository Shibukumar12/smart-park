import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../api/axios';

const ParkingContext = createContext(null);

export const ParkingProvider = ({ children }) => {
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [mlStats, setMlStats] = useState(null);

  const fetchSlots = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const { data } = await API.get('/slots');
      // Transform for frontend compatibility
      const transformedSlots = data.map(s => ({
        ...s,
        id: s.slot_number, // Use slot_number for display IDs like 'A1'
        dbId: s._id,       // Keep real ID for API calls
        status: s.status === 'empty' ? 'available' : s.status,
        type: s.type || 'standard', // Add default type
        floor: s.floor || 'Level 1' // Add default floor
      }));
      setSlots(transformedSlots);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching slots:', error);
    } finally {
      if (isRefresh) setRefreshing(false);
      else setLoading(false);
    }
  }, []);

  const fetchMyBookings = useCallback(async () => {
    try {
      const { data } = await API.get('/bookings/user');
      const transformed = data.map(b => ({
        ...b,
        id: b._id,
        startTime: b.entry_time,
        slotId: b.slot_id?.slot_number || 'N/A',
        duration: b.status === 'active' ? 'Ongoing' : 'Finished'
      }));
      setBookings(transformed);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchSlots();
    fetchMyBookings();
  }, [fetchSlots, fetchMyBookings]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => fetchSlots(true), 30000);
    return () => clearInterval(interval);
  }, [fetchSlots]);

  const bookSlot = async (slotId, duration) => {
    try {
      const { data } = await API.post('/bookings', { slot_id: slotId, duration });
      await fetchSlots(true); // Refresh slots
      await fetchMyBookings(); // Refresh history
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Booking failed';
    }
  };

  const releaseSlot = async (bookingId) => {
    try {
      await API.delete(`/bookings/${bookingId}`);
      await fetchSlots(true);
      await fetchMyBookings();
    } catch (error) {
      console.error('Error releasing slot:', error);
    }
  };



  const totalSlots = slots.length;
  const availableSlots = slots.filter((s) => s.status === 'empty' || s.status === 'available').length;
  const occupiedSlots = slots.filter((s) => s.status === 'occupied').length;

  return (
    <ParkingContext.Provider
      value={{
        slots,
        bookings,
        loading,
        refreshing,
        lastUpdated,
        totalSlots,
        availableSlots,
        occupiedSlots,
        mlStats,
        setMlStats,
        fetchSlots,
        bookSlot,
        releaseSlot,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
};

export const useParking = () => {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error('useParking must be used within ParkingProvider');
  return ctx;
};
