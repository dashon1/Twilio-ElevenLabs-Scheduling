// Calendar View Component - Shows appointments and availability

import React, { useState } from 'react';
import { Calendar, Clock, User, Phone, MapPin, Plus, X } from 'lucide-react';
import { MOCK_APPOINTMENTS, APPOINTMENT_TYPES, BUSINESS_HOURS } from '../data/businessData';

interface CalendarViewProps {}

export const CalendarView: React.FC<CalendarViewProps> = () => {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Generate dates for the next 2 weeks
  const generateDateRange = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        date: date.toISOString().split('T')[0],
        dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNumber: date.getDate(),
        month: date.toLocaleDateString('en-US', { month: 'short' }),
        isToday: i === 0,
        isWeekend: date.getDay() === 0 || date.getDay() === 6
      });
    }
    
    return dates;
  };

  const dateRange = generateDateRange();

  // Get appointments for selected date
  const getAppointmentsForDate = (date: string) => {
    return MOCK_APPOINTMENTS.filter(apt => apt.date === date);
  };

  // Generate time slots for a day
  const generateTimeSlots = (date: string) => {
    const dayOfWeek = new Date(date).getDay();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNames[dayOfWeek];
    const hours = BUSINESS_HOURS[dayName];
    
    if (!hours || hours.closed) return [];

    const slots = [];
    const [openHour, openMin] = hours.open.split(':').map(Number);
    const [closeHour, closeMin] = hours.close.split(':').map(Number);
    
    let currentHour = openHour;
    let currentMin = openMin;
    
    while (currentHour < closeHour || (currentHour === closeHour && currentMin < closeMin)) {
      const timeString = `${currentHour.toString().padStart(2, '0')}:${currentMin.toString().padStart(2, '0')}`;
      
      // Check if this slot is available
      const hasAppointment = MOCK_APPOINTMENTS.some(apt => 
        apt.date === date && 
        apt.time === timeString && 
        apt.status === 'booked'
      );
      
      const isBlocked = MOCK_APPOINTMENTS.some(apt => 
        apt.date === date && 
        apt.time === timeString && 
        apt.status === 'blocked'
      );
      
      slots.push({
        time: timeString,
        status: isBlocked ? 'blocked' : hasAppointment ? 'booked' : 'available',
        appointment: hasAppointment ? MOCK_APPOINTMENTS.find(apt => apt.date === date && apt.time === timeString) : null
      });
      
      // Move to next 30-minute slot
      currentMin += 30;
      if (currentMin >= 60) {
        currentHour += 1;
        currentMin = 0;
      }
    }
    
    return slots;
  };

  const timeSlots = generateTimeSlots(selectedDate);
  const appointments = getAppointmentsForDate(selectedDate);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500';
      case 'booked': return 'bg-blue-500';
      case 'blocked': return 'bg-red-500';
      default: return 'bg-slate-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'available': return 'Available';
      case 'booked': return 'Booked';
      case 'blocked': return 'Blocked';
      default: return 'Unknown';
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 overflow-hidden">
      {/* Header */}
      <div className="bg-slate-700/50 px-6 py-4 border-b border-slate-600">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Calendar View</span>
          </h3>
          <div className="text-sm text-slate-400">
            Next 2 weeks
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        
        {/* Date Selector */}
        <div>
          <h4 className="text-md font-medium text-white mb-3">Select Date</h4>
          <div className="grid grid-cols-7 gap-2">
            {dateRange.map((date) => (
              <button
                key={date.date}
                onClick={() => setSelectedDate(date.date)}
                className={`p-3 rounded-lg text-center transition-all ${
                  selectedDate === date.date
                    ? 'bg-blue-500 text-white'
                    : date.isToday
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : date.isWeekend
                    ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                }`}
              >
                <div className="text-xs font-medium">{date.dayName}</div>
                <div className="text-lg font-bold">{date.dayNumber}</div>
                <div className="text-xs">{date.month}</div>
                {date.isToday && (
                  <div className="text-xs mt-1">Today</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Time Slots */}
        <div>
          <h4 className="text-md font-medium text-white mb-3">
            Time Slots - {new Date(selectedDate).toLocaleDateString('en-US', { 
              weekday: 'long', 
              month: 'long', 
              day: 'numeric' 
            })}
          </h4>
          
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {timeSlots.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Closed on this day</p>
              </div>
            ) : (
              timeSlots.map((slot) => (
                <div
                  key={slot.time}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    slot.status === 'available'
                      ? 'bg-green-500/10 border-green-500/20'
                      : slot.status === 'booked'
                      ? 'bg-blue-500/10 border-blue-500/20'
                      : 'bg-red-500/10 border-red-500/20'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span className="font-medium text-white">{slot.time}</span>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    {slot.appointment ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-sm text-blue-400">
                          {APPOINTMENT_TYPES.find(t => t.id === slot.appointment?.type)?.name}
                        </span>
                      </div>
                    ) : slot.status === 'available' ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm text-green-400">Available</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <span className="text-sm text-red-400">Blocked</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Appointments List */}
        {appointments.length > 0 && (
          <div>
            <h4 className="text-md font-medium text-white mb-3">Scheduled Appointments</h4>
            <div className="space-y-3">
              {appointments.map((appointment, index) => (
                <div
                  key={index}
                  className="bg-slate-700/50 rounded-lg p-4 border border-slate-600"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-blue-400" />
                        <span className="font-medium text-white">
                          {appointment.time} ({appointment.duration}min)
                        </span>
                      </div>
                      
                      {appointment.customerName && (
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-slate-400" />
                          <span className="text-slate-300">{appointment.customerName}</span>
                        </div>
                      )}
                      
                      {appointment.customerPhone && (
                        <div className="flex items-center space-x-2">
                          <Phone className="w-4 h-4 text-slate-400" />
                          <span className="text-slate-300">{appointment.customerPhone}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-blue-400 text-sm">
                          {APPOINTMENT_TYPES.find(t => t.id === appointment.type)?.name}
                        </span>
                      </div>
                    </div>
                    
                    <div className={`px-2 py-1 rounded text-xs font-medium ${
                      appointment.status === 'booked' 
                        ? 'bg-blue-500/20 text-blue-400' 
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {appointment.status.toUpperCase()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="border-t border-slate-600 pt-4">
          <h4 className="text-sm font-medium text-white mb-3">Legend</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-slate-300">Available</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-slate-300">Booked</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm text-slate-300">Blocked</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500/20 border border-green-500/30 rounded-full"></div>
              <span className="text-sm text-slate-300">Today</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};