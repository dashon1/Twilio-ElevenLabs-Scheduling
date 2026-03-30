// Enhanced AI Conversation Engine with better state management

import { APPOINTMENT_TYPES, BUSINESS_HOURS, BUSINESS_INFO, MOCK_APPOINTMENTS } from './businessData';

export interface AIResponse {
  message: string;
  thinking?: string;
  action?: 'check_availability' | 'create_appointment' | 'update_appointment' | 'none';
  nextStep?: string;
}

export interface ConversationState {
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

export class EnhancedAIConversationEngine {
  private state: ConversationState;

  constructor() {
    this.state = {
      currentStep: 'greeting',
      collectedInfo: {},
      conversationHistory: []
    };
  }

  // Process user input and generate AI response
  processUserInput(userInput: string): AIResponse {
    console.log('Processing input:', userInput); // Debug log
    console.log('Current state:', this.state); // Debug log
    
    // Add user message to history
    this.state.conversationHistory.push({
      speaker: 'user',
      message: userInput,
      timestamp: new Date()
    });

    // Analyze intent and generate response
    const response = this.analyzeIntentAndRespond(userInput);
    
    // Add AI response to history
    this.state.conversationHistory.push({
      speaker: 'ai',
      message: response.message,
      timestamp: new Date()
    });

    console.log('Updated state:', this.state); // Debug log
    return response;
  }

  private analyzeIntentAndRespond(input: string): AIResponse {
    const lowerInput = input.toLowerCase();
    
    // Check for greetings
    if (this.isGreeting(lowerInput) && this.state.currentStep === 'greeting') {
      this.state.currentStep = 'collecting_info';
      return {
        message: `Hello! Thank you for calling ${BUSINESS_INFO.name}. I'm here to help you schedule an appointment. How can I assist you today?`,
        thinking: "User greeted me. I should introduce myself and ask how I can help with appointment scheduling.",
        nextStep: 'collect_service_type'
      };
    }

    // Check for service inquiries
    if (this.isServiceInquiry(lowerInput)) {
      return this.handleServiceInquiry();
    }

    // Check if user is providing their name
    if (this.isNameInput(lowerInput)) {
      this.state.collectedInfo.name = this.extractName(input);
      return {
        message: `Nice to meet you, ${this.state.collectedInfo.name}! What service would you like to book today?`,
        thinking: "User provided their name. I should ask about their preferred service.",
        nextStep: 'collect_service'
      };
    }

    // Check if user is providing a phone number
    if (this.isPhoneInput(lowerInput)) {
      this.state.collectedInfo.phone = this.extractPhone(input);
      return {
        message: `Perfect, I've got your number as ${this.state.collectedInfo.phone}. What service brings you in today?`,
        thinking: "User provided phone number. I should ask about their preferred service.",
        nextStep: 'collect_service'
      };
    }

    // Check if user is selecting a service
    if (this.isServiceSelection(lowerInput)) {
      const service = this.extractService(lowerInput);
      if (service) {
        this.state.collectedInfo.service = service.id;
        this.state.currentStep = 'checking_availability';
        return {
          message: `Great choice! ${service.name} takes about ${service.duration} minutes and costs $${service.price}. When would you like to come in?`,
          thinking: `User selected ${service.name}. I should ask about their preferred date and time.`,
          nextStep: 'collect_date_time'
        };
      } else {
        return {
          message: `I didn't catch that service. We offer: Haircut & Style ($45, 30min), Hair Color ($85, 2hr), Manicure ($25, 45min), and Massage ($75, 60min). Which would you prefer?`,
          thinking: "Service not recognized. I should list all available services.",
          nextStep: 'select_service'
        };
      }
    }

    // Check for time/date preferences
    if (this.isDateTimeRequest(lowerInput)) {
      const dateTime = this.extractDateTime(lowerInput);
      if (dateTime) {
        this.state.collectedInfo.preferredDate = dateTime.date;
        this.state.collectedInfo.preferredTime = dateTime.time;
        return this.checkAvailability(dateTime.date, dateTime.time);
      }
    }

    // Check for availability questions
    if (this.isAvailabilityQuestion(lowerInput)) {
      return this.handleAvailabilityQuestion();
    }

    // Check for business hours questions
    if (this.isBusinessHoursQuestion(lowerInput)) {
      return this.handleBusinessHoursQuestion();
    }

    // Check for appointment requests
    if (this.isAppointmentRequest(lowerInput)) {
      this.state.currentStep = 'collecting_info';
      return {
        message: `I'd be happy to help you book an appointment! We offer several services. What type of service are you looking for?`,
        thinking: "User wants to book an appointment. I should present the available services.",
        action: 'none',
        nextStep: 'present_services'
      };
    }

    // Check for rescheduling
    if (this.isRescheduleRequest(lowerInput)) {
      return {
        message: `I can help you reschedule your appointment. What date and time would work better for you?`,
        thinking: "User wants to reschedule. I should ask for new preferred date and time.",
        nextStep: 'collect_new_date_time'
      };
    }

    // Check for location questions
    if (this.isLocationQuestion(lowerInput)) {
      return {
        message: `We're located at ${BUSINESS_INFO.address}. Would you like to book an appointment when you visit us?`,
        thinking: "User asked about location. I should offer to help with appointment booking.",
        nextStep: 'offer_appointment'
      };
    }

    // Default responses for unclear inputs
    return this.generateContextualResponse(lowerInput);
  }

  private isGreeting(input: string): boolean {
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'];
    return greetings.some(greeting => input.includes(greeting));
  }

  private isServiceInquiry(input: string): boolean {
    const keywords = ['services', 'what do you offer', 'what services', 'menu', 'price', 'cost', 'pricing'];
    return keywords.some(keyword => input.includes(keyword));
  }

  private isNameInput(input: string): boolean {
    return input.includes('name is') || input.includes("i'm ") || input.includes('my name is') ||
           !!input.match(/\b(my name is|i am|i'm)\s+([a-zA-Z]+)/);
  }

  private isPhoneInput(input: string): boolean {
    const phonePatterns = [
      /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/,
      /\(\d{3}\)\s*\d{3}[-.]?\d{4}/,
      /\b\d{3}\s+\d{3}\s+\d{4}\b/
    ];
    return phonePatterns.some(pattern => pattern.test(input)) || 
           input.includes('phone') || input.includes('number');
  }

  private isServiceSelection(input: string): boolean {
    // Check for specific services
    if (input.includes('haircut') || input.includes('hair cut') || input.includes('style')) {
      return true;
    }
    if (input.includes('color') || input.includes('colour') || input.includes('hair color')) {
      return true;
    }
    if (input.includes('manicure') || input.includes('nail')) {
      return true;
    }
    if (input.includes('massage')) {
      return true;
    }
    
    // Check for appointment booking intent
    const bookingKeywords = ['book', 'appointment', 'schedule', 'reserve'];
    return bookingKeywords.some(keyword => input.includes(keyword));
  }

  private isDateTimeRequest(input: string): boolean {
    const keywords = ['today', 'tomorrow', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
                     'morning', 'afternoon', 'evening', 'am', 'pm', 'o\'clock', 'clock'];
    return keywords.some(keyword => input.includes(keyword)) ||
           /\b\d{1,2}[:.]\d{2}\b/.test(input) ||
           /\b\d{1,2}\s*(am|pm)\b/.test(input);
  }

  private isAvailabilityQuestion(input: string): boolean {
    const keywords = ['available', 'free', 'open', 'when can', 'what times', 'schedule'];
    return keywords.some(keyword => input.includes(keyword));
  }

  private isAppointmentRequest(input: string): boolean {
    const keywords = ['appointment', 'schedule', 'book', 'booking', 'reserve', 'reservation'];
    return keywords.some(keyword => input.includes(keyword));
  }

  private isRescheduleRequest(input: string): boolean {
    const keywords = ['reschedule', 'change', 'move', 'different time', 'different day'];
    return keywords.some(keyword => input.includes(keyword));
  }

  private isBusinessHoursQuestion(input: string): boolean {
    const keywords = ['hours', 'open', 'closed', 'when do you', 'what time', 'business hours'];
    return keywords.some(keyword => input.includes(keyword));
  }

  private isLocationQuestion(input: string): boolean {
    const keywords = ['location', 'address', 'where', 'directions', 'find you'];
    return keywords.some(keyword => input.includes(keyword));
  }

  private extractName(input: string): string {
    const match = input.match(/\b(my name is|i am|i'm)\s+([a-zA-Z]+)/);
    if (match) return match[2];
    
    const words = input.split(' ');
    // Skip common words and return what seems like a name
    for (let i = 0; i < words.length; i++) {
      if (words[i].length > 2 && !['name', 'is', 'my', 'the', 'a', 'an'].includes(words[i].toLowerCase())) {
        return words[i];
      }
    }
    return 'Customer';
  }

  private extractPhone(input: string): string {
    const phonePatterns = [
      /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/,
      /\(\d{3}\)\s*\d{3}[-.]?\d{4}/,
      /\b\d{3}\s+\d{3}\s+\d{4}\b/
    ];
    
    for (const pattern of phonePatterns) {
      const match = input.match(pattern);
      if (match) return match[0];
    }
    return 'Not provided';
  }

  private extractService(input: string): any {
    // Handle specific service matches
    if (input.includes('haircut') || input.includes('hair cut') || input.includes('style')) {
      return APPOINTMENT_TYPES.find(s => s.id === 'haircut');
    }
    if (input.includes('color') || input.includes('colour') || input.includes('hair color')) {
      return APPOINTMENT_TYPES.find(s => s.id === 'color');
    }
    if (input.includes('manicure')) {
      return APPOINTMENT_TYPES.find(s => s.id === 'manicure');
    }
    if (input.includes('massage')) {
      return APPOINTMENT_TYPES.find(s => s.id === 'massage');
    }
    
    return null;
  }

  private extractDateTime(input: string): { date: string; time: string } | null {
    const now = new Date();
    
    // Handle relative dates
    if (input.includes('today')) {
      return { date: this.formatDate(now), time: this.extractTime(input) };
    }
    if (input.includes('tomorrow')) {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return { date: this.formatDate(tomorrow), time: this.extractTime(input) };
    }
    
    // Handle day names
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    for (let i = 0; i < days.length; i++) {
      if (input.includes(days[i])) {
        const targetDate = new Date(now);
        const currentDay = now.getDay();
        const daysUntil = (i - currentDay + 7) % 7;
        targetDate.setDate(now.getDate() + daysUntil);
        return { date: this.formatDate(targetDate), time: this.extractTime(input) };
      }
    }
    
    // Handle specific dates
    const time = this.extractTime(input);
    if (time) {
      return { date: this.formatDate(now), time };
    }
    
    return null;
  }

  private extractTime(input: string): string {
    // Handle various time formats
    const timePatterns = [
      /\b(\d{1,2})[:.](\d{2})\s*(am|pm)\b/i,
      /\b(\d{1,2})\s*(am|pm)\b/i,
      /\b(\d{1,2})[:.](\d{2})\b/
    ];
    
    for (const pattern of timePatterns) {
      const match = input.match(pattern);
      if (match) {
        if (match.length === 4) {
          // Format: HH:MM AM/PM
          return `${match[1].padStart(2, '0')}:${match[2]} ${match[3].toUpperCase()}`;
        } else if (match.length === 3) {
          // Format: HH AM/PM
          return `${match[1].padStart(2, '0')}:00 ${match[2].toUpperCase()}`;
        } else {
          // Format: HH:MM (24-hour)
          return `${match[1].padStart(2, '0')}:${match[2]}`;
        }
      }
    }
    
    return '09:00'; // Default time
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private handleServiceInquiry(): AIResponse {
    const serviceList = APPOINTMENT_TYPES.map(service => 
      `${service.name} - ${service.duration} minutes - $${service.price}`
    ).join('\n');
    
    return {
      message: `Here are our available services:\n${serviceList}\n\nWhich service interests you?`,
      thinking: "User asked about services. I should list all available services with prices and durations.",
      nextStep: 'select_service'
    };
  }

  private checkAvailability(date: string, time: string): AIResponse {
    const appointmentType = APPOINTMENT_TYPES.find(s => s.id === this.state.collectedInfo.service);
    if (!appointmentType) {
      return {
        message: "I'm sorry, I need to know which service you'd like first. What type of appointment are you looking for?",
        thinking: "Service type not selected. I need to collect this information first.",
        nextStep: 'collect_service'
      };
    }

    // Simulate checking availability
    const isAvailable = this.isTimeSlotAvailable(date, time, appointmentType.duration);
    
    if (isAvailable) {
      this.state.currentStep = 'confirming';
      return {
        message: `Perfect! I have ${appointmentType.name} available on ${this.formatDisplayDate(date)} at ${time}. This will take ${appointmentType.duration} minutes and cost $${appointmentType.price}. Should I book this for you?`,
        thinking: `Availability confirmed for ${appointmentType.name} on ${date} at ${time}. I should confirm the booking details with the customer.`,
        action: 'create_appointment',
        nextStep: 'confirm_booking'
      };
    } else {
      const alternativeTimes = this.findAlternativeTimes(date, appointmentType.duration);
      if (alternativeTimes.length > 0) {
        return {
          message: `I'm sorry, that time isn't available. However, I do have openings on ${this.formatDisplayDate(date)} at ${alternativeTimes.join(', ')}. Would any of these times work for you?`,
          thinking: "Requested time is not available. I should suggest alternative times.",
          nextStep: 'select_alternative_time'
        };
      } else {
        return {
          message: `I'm sorry, we don't have any availability on ${this.formatDisplayDate(date)}. Could you suggest another date that works for you?`,
          thinking: "No availability on requested date. I should ask for an alternative date.",
          nextStep: 'collect_alternative_date'
        };
      }
    }
  }

  private handleAvailabilityQuestion(): AIResponse {
    return {
      message: `I can check our availability for you. What service are you interested in, and what date and time works best for you?`,
      thinking: "User is asking about availability. I need to collect service preference and preferred date/time.",
      nextStep: 'collect_availability_info'
    };
  }

  private handleBusinessHoursQuestion(): AIResponse {
    const hoursText = Object.entries(BUSINESS_HOURS).map(([day, hours]) => {
      if (hours.closed) {
        return `${day.charAt(0).toUpperCase() + day.slice(1)}: Closed`;
      }
      return `${day.charAt(0).toUpperCase() + day.slice(1)}: ${hours.open} - ${hours.close}`;
    }).join('\n');
    
    return {
      message: `Our business hours are:\n${hoursText}\n\nHow can I help you schedule an appointment?`,
      thinking: "User asked about business hours. I should provide the schedule and offer to help with appointments.",
      nextStep: 'offer_appointment'
    };
  }

  private generateContextualResponse(input: string): AIResponse {
    // Check what information we already have
    const hasName = !!this.state.collectedInfo.name;
    const hasService = !!this.state.collectedInfo.service;
    const hasDateTime = !!this.state.collectedInfo.preferredDate;

    if (!hasName && !hasService) {
      return {
        message: "I'd be happy to help you! To get started, could you tell me your name and what service you're interested in?",
        thinking: "User input unclear. I should ask for basic information to help guide the conversation.",
        nextStep: 'collect_basic_info'
      };
    } else if (hasName && !hasService) {
      return {
        message: `Thanks, ${this.state.collectedInfo.name}! What service would you like to book today?`,
        thinking: "I have the user's name but need to know their preferred service.",
        nextStep: 'collect_service'
      };
    } else if (hasName && hasService && !hasDateTime) {
      return {
        message: `Great! When would you like to come in for your ${APPOINTMENT_TYPES.find(s => s.id === this.state.collectedInfo.service)?.name}?`,
        thinking: "I have name and service, now I need the preferred date and time.",
        nextStep: 'collect_date_time'
      };
    }

    // Default fallback responses
    const responses = [
      "I'm not sure I understood that. Could you please rephrase your question?",
      "I may have missed something. Can you clarify what you're looking for?",
      "Let me make sure I understand correctly. Could you say that again?",
      "I want to make sure I help you correctly. What specifically can I assist you with?"
    ];
    
    return {
      message: responses[Math.floor(Math.random() * responses.length)],
      thinking: "User input was unclear. I should ask for clarification to better understand their needs.",
      nextStep: 'clarify_request'
    };
  }

  private isTimeSlotAvailable(date: string, time: string, duration: number): boolean {
    // Simulate availability check
    const conflictingAppointments = MOCK_APPOINTMENTS.filter(apt => 
      apt.date === date && 
      apt.status === 'booked' &&
      this.timesOverlap(time, apt.time, duration, apt.duration)
    );
    
    return conflictingAppointments.length === 0;
  }

  private timesOverlap(time1: string, time2: string, duration1: number, duration2: number): boolean {
    const parseTime = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };
    
    const start1 = parseTime(time1);
    const start2 = parseTime(time2);
    const end1 = start1 + duration1;
    const end2 = start2 + duration2;
    
    return start1 < end2 && start2 < end1;
  }

  private findAlternativeTimes(date: string, duration: number): string[] {
    // Generate alternative times for the same day
    const alternatives = ['09:00', '10:30', '13:00', '14:30', '16:00'];
    return alternatives.filter(time => this.isTimeSlotAvailable(date, time, duration)).slice(0, 3);
  }

  private formatDisplayDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  // Reset conversation context
  resetConversation(): void {
    this.state = {
      currentStep: 'greeting',
      collectedInfo: {},
      conversationHistory: []
    };
  }

  // Get current conversation context
  getContext() {
    return this.state;
  }
}