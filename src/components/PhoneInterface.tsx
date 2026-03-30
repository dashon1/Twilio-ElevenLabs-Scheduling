// Main Phone Interface Component

import React, { useState, useEffect, useRef } from 'react';
import { Phone, PhoneCall, PhoneOff, Mic, MicOff, Volume2 } from 'lucide-react';
import { EnhancedAIConversationEngine } from '../data/enhancedAIConversationEngine';
import { ConversationDisplay } from './ConversationDisplay';
import { CallStatus } from './CallStatus';
import { CalendarView } from './CalendarView';

interface PhoneInterfaceProps {}

export const PhoneInterface: React.FC<PhoneInterfaceProps> = () => {
  const [isCallActive, setIsCallActive] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [aiEngine] = useState(() => new EnhancedAIConversationEngine());
  const [conversationVersion, setConversationVersion] = useState(0); // Force re-renders
  
  const callTimerRef = useRef<NodeJS.Timeout | null>(null);
  const thinkingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Start call
  const startCall = () => {
    setIsCallActive(true);
    setCallDuration(0);
    
    // Reset conversation engine
    aiEngine.resetConversation();
    
    // Simulate AI thinking and first response
    simulateAIResponse("Hello! Thank you for calling Elite Hair Salon & Spa. I'm here to help you schedule an appointment. How can I assist you today?");
    
    // Process the greeting through the AI engine
    setTimeout(() => {
      aiEngine.processUserInput("greeting"); // Trigger initial greeting
      setConversationVersion(prev => prev + 1); // Force re-render
    }, 1000);
    
    // Start call timer
    callTimerRef.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
  };

  // End call
  const endCall = () => {
    setIsCallActive(false);
    setCallDuration(0);
    setUserInput('');
    setIsAIThinking(false);
    
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
      callTimerRef.current = null;
    }
    
    if (thinkingTimerRef.current) {
      clearTimeout(thinkingTimerRef.current);
      thinkingTimerRef.current = null;
    }
    
    // Reset conversation
    aiEngine.resetConversation();
  };

  // Simulate AI response with thinking delay
  const simulateAIResponse = (message: string, thinkingDelay = 2000) => {
    setIsAIThinking(true);
    
    // Clear any existing thinking timer
    if (thinkingTimerRef.current) {
      clearTimeout(thinkingTimerRef.current);
    }
    
    thinkingTimerRef.current = setTimeout(() => {
      setIsAIThinking(false);
      // The conversation display will be updated by the parent component
    }, thinkingDelay);
  };

  // Handle user input submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || !isCallActive || isAIThinking) return;

    const currentInput = userInput;
    setUserInput('');
    setIsAIThinking(true);
    
    // Simulate AI processing time
    const processingTime = Math.random() * 3000 + 1000; // 1-4 seconds
    
    setTimeout(() => {
      // Process user input with AI engine
      const aiResponse = aiEngine.processUserInput(currentInput);
      
      // Force re-render of conversation display
      setConversationVersion(prev => prev + 1);
      
      // Simulate additional thinking time for complex operations
      let totalThinkingTime = processingTime;
      if (aiResponse.action === 'check_availability') {
        totalThinkingTime += 1500; // Extra time for calendar check
      } else if (aiResponse.action === 'create_appointment') {
        totalThinkingTime += 2000; // Extra time for booking
      }
      
      setTimeout(() => {
        setIsAIThinking(false);
      }, Math.max(0, totalThinkingTime - processingTime));
    }, processingTime);
  };

  // Format call duration
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      if (thinkingTimerRef.current) clearTimeout(thinkingTimerRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <Phone className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  AI Phone Receptionist
                </h1>
                <p className="text-slate-400 text-sm">
                  Elite Hair Salon & Spa - Appointment Scheduling Demo
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowCalendar(!showCalendar)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
              >
                {showCalendar ? 'Hide Calendar' : 'Show Calendar'}
              </button>
              
              {isCallActive && (
                <div className="flex items-center space-x-2 text-green-400">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">{formatDuration(callDuration)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Phone Interface */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Call Controls */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
              <div className="text-center space-y-6">
                
                {/* Phone Visual */}
                <div className="relative mx-auto w-32 h-32">
                  <div className={`absolute inset-0 rounded-full transition-all duration-500 ${
                    isCallActive 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 shadow-lg shadow-green-500/30' 
                      : 'bg-gradient-to-r from-slate-600 to-slate-700'
                  }`}>
                    <div className="absolute inset-2 rounded-full bg-slate-800 flex items-center justify-center">
                      {isCallActive ? (
                        <PhoneCall className="w-12 h-12 text-green-400 animate-pulse" />
                      ) : (
                        <Phone className="w-12 h-12 text-slate-400" />
                      )}
                    </div>
                  </div>
                  
                  {/* Call status indicator */}
                  {isCallActive && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
                    </div>
                  )}
                </div>

                {/* Call Status Text */}
                <div className="space-y-2">
                  <h2 className="text-xl font-semibold">
                    {isCallActive ? 'Call in Progress' : 'Ready to Call'}
                  </h2>
                  <p className="text-slate-400">
                    {isCallActive 
                      ? 'AI Assistant is listening...' 
                      : 'Click to start a simulated phone conversation'
                    }
                  </p>
                </div>

                {/* Call Controls */}
                <div className="flex justify-center space-x-4">
                  {!isCallActive ? (
                    <button
                      onClick={startCall}
                      className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 rounded-xl font-medium transition-all transform hover:scale-105 shadow-lg"
                    >
                      <Phone className="w-5 h-5" />
                      <span>Start Call</span>
                    </button>
                  ) : (
                    <button
                      onClick={endCall}
                      className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 rounded-xl font-medium transition-all transform hover:scale-105 shadow-lg"
                    >
                      <PhoneOff className="w-5 h-5" />
                      <span>End Call</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Call Status Indicator */}
            {isCallActive && <CallStatus isAIThinking={isAIThinking} />}

            {/* Conversation Display */}
            <ConversationDisplay 
              aiEngine={aiEngine} 
              isActive={isCallActive} 
              key={conversationVersion}
            />

            {/* User Input */}
            {isCallActive && (
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Mic className="w-5 h-5" />
                    <span className="text-sm font-medium">Your Response</span>
                  </div>
                  
                  <div className="flex space-x-3">
                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      placeholder={isAIThinking ? "AI is thinking..." : "Type your response here..."}
                      disabled={isAIThinking}
                      className="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-slate-400 disabled:opacity-50"
                    />
                    <button
                      type="submit"
                      disabled={!userInput.trim() || isAIThinking}
                      className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      <Volume2 className="w-5 h-5" />
                      <span>Send</span>
                    </button>
                  </div>
                  
                  <p className="text-xs text-slate-500">
                    This simulates talking on the phone. The AI will respond with voice-like text responses.
                  </p>
                </form>
              </div>
            )}
          </div>

          {/* Right Column - Calendar & Info */}
          <div className="space-y-6">
            
            {/* Business Info */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold mb-4 text-blue-400">Business Information</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-slate-400">Name:</span>
                  <span className="ml-2 text-white">Elite Hair Salon & Spa</span>
                </div>
                <div>
                  <span className="text-slate-400">Phone:</span>
                  <span className="ml-2 text-white">(555) 123-4567</span>
                </div>
                <div>
                  <span className="text-slate-400">Address:</span>
                  <span className="ml-2 text-white">123 Beauty Lane, Hair City</span>
                </div>
                <div>
                  <span className="text-slate-400">Hours:</span>
                  <div className="ml-2 text-white space-y-1">
                    <div>Mon-Fri: 9AM-6PM</div>
                    <div>Sat: 9AM-4PM</div>
                    <div>Sun: Closed</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Available Services */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold mb-4 text-purple-400">Available Services</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-slate-700/50 rounded-lg">
                  <div>
                    <div className="font-medium text-white">Haircut & Style</div>
                    <div className="text-xs text-slate-400">30 minutes</div>
                  </div>
                  <div className="text-blue-400 font-medium">$45</div>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-700/50 rounded-lg">
                  <div>
                    <div className="font-medium text-white">Hair Color</div>
                    <div className="text-xs text-slate-400">2 hours</div>
                  </div>
                  <div className="text-blue-400 font-medium">$85</div>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-700/50 rounded-lg">
                  <div>
                    <div className="font-medium text-white">Manicure</div>
                    <div className="text-xs text-slate-400">45 minutes</div>
                  </div>
                  <div className="text-blue-400 font-medium">$25</div>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-700/50 rounded-lg">
                  <div>
                    <div className="font-medium text-white">Massage</div>
                    <div className="text-xs text-slate-400">60 minutes</div>
                  </div>
                  <div className="text-blue-400 font-medium">$75</div>
                </div>
              </div>
            </div>

            {/* Calendar View */}
            {showCalendar && <CalendarView />}
          </div>
        </div>
      </div>
    </div>
  );
};