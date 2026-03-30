// Business configuration and mock data for Elite Hair Salon & Spa

export interface AppointmentType {
  id: string;
  name: string;
  duration: number; // in minutes
  price: number;
  description: string;
}

export interface AppointmentSlot {
  date: string;
  time: string;
  duration: number;
  type: string;
  customerName?: string;
  customerPhone?: string;
  status: 'available' | 'booked' | 'blocked';
}

export interface BusinessHours {
  [key: string]: { open: string; close: string; closed?: boolean };
}

export interface ConversationContext {
  currentStep: 'greeting' | 'collecting_info' | 'checking_availability' | 'confirming' | 'completed';
  collectedInfo: {
    name?: string;
    phone?: string;
    service?: string;
    preferredDate?: string;
    preferredTime?: string;
  };
  conversationHistory: Array<{ speaker: 'user' | 'ai'; message: string; timestamp: Date }>;
}

export const APPOINTMENT_TYPES: AppointmentType[] = [
  {
    id: 'haircut',
    name: 'Haircut & Style',
    duration: 30,
    price: 45,
    description: 'Professional haircut with wash and styling'
  },
  {
    id: 'color',
    name: 'Hair Color',
    duration: 120,
    price: 85,
    description: 'Full hair coloring service with consultation'
  },
  {
    id: 'manicure',
    name: 'Manicure',
    duration: 45,
    price: 25,
    description: 'Complete nail care and polish'
  },
  {
    id: 'massage',
    name: 'Relaxation Massage',
    duration: 60,
    price: 75,
    description: 'Therapeutic full-body massage'
  }
];

export const BUSINESS_HOURS: BusinessHours = {
  monday: { open: '09:00', close: '18:00' },
  tuesday: { open: '09:00', close: '18:00' },
  wednesday: { open: '09:00', close: '18:00' },
  thursday: { open: '09:00', close: '18:00' },
  friday: { open: '09:00', close: '18:00' },
  saturday: { open: '09:00', close: '16:00' },
  sunday: { open: '09:00', close: '17:00', closed: true }
};

export const BUSINESS_INFO = {
  name: 'Elite Hair Salon & Spa',
  phone: '(555) 123-4567',
  address: '123 Beauty Lane, Hair City, HC 12345',
  website: 'www.elitehairsalon.com',
  timezone: 'America/New_York',
  minimumLeadTime: 2, // minimum 2 hours in advance
  bufferTime: 15 // 15 minutes between appointments
};

// Generate mock appointments for the next 2 weeks
export const generateMockAppointments = (): AppointmentSlot[] => {
  const appointments: AppointmentSlot[] = [];
  const now = new Date();
  
  // Add some existing appointments
  const existingAppointments = [
    {
      date: '2025-12-15',
      time: '10:00',
      duration: 30,
      type: 'haircut',
      customerName: 'Sarah Johnson',
      customerPhone: '(555) 987-6543',
      status: 'booked' as const
    },
    {
      date: '2025-12-15',
      time: '14:30',
      duration: 120,
      type: 'color',
      customerName: 'Mike Chen',
      customerPhone: '(555) 456-7890',
      status: 'booked' as const
    },
    {
      date: '2025-12-16',
      time: '09:30',
      duration: 60,
      type: 'massage',
      customerName: 'Emma Wilson',
      customerPhone: '(555) 321-0987',
      status: 'booked' as const
    },
    {
      date: '2025-12-16',
      time: '15:00',
      duration: 45,
      type: 'manicure',
      customerName: 'Lisa Rodriguez',
      customerPhone: '(555) 654-3210',
      status: 'booked' as const
    },
    {
      date: '2025-12-17',
      time: '11:00',
      duration: 30,
      type: 'haircut',
      customerName: 'David Park',
      customerPhone: '(555) 789-0123',
      status: 'booked' as const
    }
  ];

  appointments.push(...existingAppointments);

  // Add blocked times (holidays, maintenance, etc.)
  const blockedSlots = [
    { date: '2025-12-25', time: '09:00', duration: 480, type: 'holiday', status: 'blocked' as const },
    { date: '2025-12-26', time: '09:00', duration: 480, type: 'holiday', status: 'blocked' as const }
  ];

  appointments.push(...blockedSlots);

  return appointments;
};

export const MOCK_APPOINTMENTS = generateMockAppointments();