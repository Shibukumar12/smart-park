// Mock parking slots
export const generateSlots = () => {
  const slots = [];
  const sections = ['A', 'B', 'C', 'D'];
  for (let s = 0; s < sections.length; s++) {
    for (let i = 1; i <= 8; i++) {
      const id = `${sections[s]}${String(i).padStart(2, '0')}`;
      slots.push({
        id,
        section: sections[s],
        number: i,
        status: Math.random() > 0.45 ? 'available' : 'occupied',
        floor: s < 2 ? 'Ground Floor' : '1st Floor',
        type: i <= 2 ? 'handicapped' : i === 8 ? 'ev' : 'regular',
        bookedBy: null,
        bookedAt: null,
      });
    }
  }
  return slots;
};

// Mock bookings history
export const mockBookings = [
  {
    id: 'BK001',
    slotId: 'A03',
    userId: 'user@example.com',
    startTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    status: 'completed',
    duration: '1 hr',
    amount: 50,
  },
  {
    id: 'BK002',
    slotId: 'B05',
    userId: 'user@example.com',
    startTime: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    status: 'completed',
    duration: '2 hrs',
    amount: 100,
  },
  {
    id: 'BK003',
    slotId: 'C02',
    userId: 'user@example.com',
    startTime: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
    status: 'completed',
    duration: '2 hrs',
    amount: 100,
  },
  {
    id: 'BK004',
    slotId: 'D07',
    userId: 'user@example.com',
    startTime: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 45 * 60 * 60 * 1000).toISOString(),
    status: 'cancelled',
    duration: '3 hrs',
    amount: 0,
  },
];

// Occupancy chart data (last 7 days)
export const occupancyData = [
  { day: 'Mon', available: 18, occupied: 14 },
  { day: 'Tue', available: 22, occupied: 10 },
  { day: 'Wed', available: 12, occupied: 20 },
  { day: 'Thu', available: 16, occupied: 16 },
  { day: 'Fri', available: 8, occupied: 24 },
  { day: 'Sat', available: 10, occupied: 22 },
  { day: 'Sun', available: 20, occupied: 12 },
];

// Hourly data for today
export const hourlyData = [
  { hour: '6AM', occupancy: 20 },
  { hour: '8AM', occupancy: 65 },
  { hour: '10AM', occupancy: 80 },
  { hour: '12PM', occupancy: 90 },
  { hour: '2PM', occupancy: 75 },
  { hour: '4PM', occupancy: 85 },
  { hour: '6PM', occupancy: 95 },
  { hour: '8PM', occupancy: 55 },
  { hour: '10PM', occupancy: 30 },
];
