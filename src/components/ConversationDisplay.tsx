// Conversation Display Component

import React, { useEffect, useRef } from 'react';
import { User, Bot, Clock } from 'lucide-react';
import { EnhancedAIConversationEngine } from '../data/enhancedAIConversationEngine';

interface ConversationDisplayProps {
  aiEngine: EnhancedAIConversationEngine;
  isActive: boolean;
}

export const ConversationDisplay: React.FC<ConversationDisplayProps> = ({ aiEngine, isActive }) => {
  const conversationEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (conversationEndRef.current) {
      conversationEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiEngine.getContext().conversationHistory]);

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getMessageIcon = (speaker: 'user' | 'ai') => {
    return speaker === 'user' ? (
      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
        <User className="w-4 h-4 text-white" />
      </div>
    ) : (
      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
        <Bot className="w-4 h-4 text-white" />
      </div>
    );
  };

  const getMessageStyle = (speaker: 'user' | 'ai') => {
    return speaker === 'user' 
      ? 'bg-blue-500 text-white ml-auto' 
      : 'bg-slate-700 text-white mr-auto';
  };

  const getContainerStyle = (speaker: 'user' | 'ai') => {
    return speaker === 'user' 
      ? 'flex justify-end' 
      : 'flex justify-start';
  };

  if (!isActive) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700">
        <div className="text-center text-slate-400">
          <Bot className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">Start a Call to Begin Conversation</h3>
          <p className="text-sm">
            Click "Start Call" to begin a simulated phone conversation with our AI receptionist.
            The AI will demonstrate intelligent appointment scheduling capabilities.
          </p>
        </div>
      </div>
    );
  }

  const conversationHistory = aiEngine.getContext().conversationHistory;

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 overflow-hidden">
      {/* Header */}
      <div className="bg-slate-700/50 px-6 py-4 border-b border-slate-600">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Live Conversation</h3>
          <div className="flex items-center space-x-2 text-green-400">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">Live</span>
          </div>
        </div>
      </div>

      {/* Conversation Messages */}
      <div className="h-96 overflow-y-auto p-6 space-y-4">
        {conversationHistory.length === 0 ? (
          <div className="text-center text-slate-400 mt-16">
            <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>AI is initializing the conversation...</p>
          </div>
        ) : (
          conversationHistory.map((message, index) => (
            <div key={index} className={getContainerStyle(message.speaker)}>
              <div className={`flex items-start space-x-3 max-w-[80%] ${message.speaker === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                
                {/* Speaker Icon */}
                <div className="flex-shrink-0 mt-1">
                  {getMessageIcon(message.speaker)}
                </div>

                {/* Message Content */}
                <div className={`rounded-2xl px-4 py-3 ${getMessageStyle(message.speaker)}`}>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.message}
                  </div>
                  
                  {/* Timestamp */}
                  <div className={`flex items-center space-x-1 mt-2 text-xs ${
                    message.speaker === 'user' ? 'text-blue-100' : 'text-slate-300'
                  }`}>
                    <Clock className="w-3 h-3" />
                    <span>{formatTime(message.timestamp)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
        
        {/* Typing Indicator */}
        {aiEngine.getContext().conversationHistory.length > 0 && (
          <div className="flex justify-start">
            <div className="flex items-start space-x-3 max-w-[80%]">
              <div className="flex-shrink-0 mt-1">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white animate-pulse" />
                </div>
              </div>
              <div className="bg-slate-700 rounded-2xl px-4 py-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={conversationEndRef} />
      </div>

      {/* Footer with conversation status */}
      <div className="bg-slate-700/30 px-6 py-3 border-t border-slate-600">
        <div className="flex items-center justify-between text-sm text-slate-400">
          <span>
            {conversationHistory.length > 0 
              ? `${conversationHistory.length} message${conversationHistory.length !== 1 ? 's' : ''}` 
              : 'Conversation starting...'
            }
          </span>
          <span className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span>AI Assistant Active</span>
          </span>
        </div>
      </div>
    </div>
  );
};