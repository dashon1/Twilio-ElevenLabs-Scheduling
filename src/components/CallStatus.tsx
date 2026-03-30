// Call Status Component - Shows AI thinking process and call status

import React from 'react';
import { Brain, Phone, Mic, Volume2, Calendar, CheckCircle } from 'lucide-react';

interface CallStatusProps {
  isAIThinking: boolean;
}

export const CallStatus: React.FC<CallStatusProps> = ({ isAIThinking }) => {
  const statusSteps = [
    { 
      id: 'receive', 
      label: 'Receive Input', 
      icon: Mic, 
      description: 'Listening to customer speech',
      active: true,
      completed: true
    },
    { 
      id: 'process', 
      label: 'Process Intent', 
      icon: Brain, 
      description: 'Analyzing request with Claude AI',
      active: isAIThinking,
      completed: !isAIThinking && true
    },
    { 
      id: 'check', 
      label: 'Check Calendar', 
      icon: Calendar, 
      description: 'Verifying appointment availability',
      active: false,
      completed: false
    },
    { 
      id: 'respond', 
      label: 'Generate Response', 
      icon: Volume2, 
      description: 'Converting to speech with ElevenLabs',
      active: false,
      completed: false
    },
    { 
      id: 'deliver', 
      label: 'Deliver via Twilio', 
      icon: Phone, 
      description: 'Playing response to caller',
      active: false,
      completed: false
    }
  ];

  const getStepStyle = (step: any) => {
    if (step.completed) {
      return 'bg-green-500 border-green-400 text-white';
    } else if (step.active) {
      return 'bg-blue-500 border-blue-400 text-white animate-pulse';
    } else {
      return 'bg-slate-600 border-slate-500 text-slate-300';
    }
  };

  const getIconStyle = (step: any) => {
    if (step.completed) {
      return 'text-white';
    } else if (step.active) {
      return 'text-white animate-spin';
    } else {
      return 'text-slate-400';
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
      <div className="space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Call Processing Status</h3>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm text-green-400 font-medium">Active Call</span>
          </div>
        </div>

        {/* AI Workflow Steps */}
        <div className="space-y-4">
          {statusSteps.map((step, index) => {
            const IconComponent = step.icon;
            
            return (
              <div key={step.id} className="flex items-center space-x-4">
                
                {/* Step Number & Icon */}
                <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${getStepStyle(step)}`}>
                  {step.completed ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    <IconComponent className={`w-6 h-6 ${getIconStyle(step)}`} />
                  )}
                </div>

                {/* Step Info */}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className={`font-medium ${step.active ? 'text-blue-400' : step.completed ? 'text-green-400' : 'text-slate-300'}`}>
                      {step.label}
                    </h4>
                    {step.active && (
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce"></div>
                          <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span className="text-xs text-blue-400 font-medium">Processing</span>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-slate-400 mt-1">{step.description}</p>
                </div>

                {/* Connection Line */}
                {index < statusSteps.length - 1 && (
                  <div className={`absolute left-6 mt-12 w-0.5 h-8 ${
                    step.completed ? 'bg-green-400' : 'bg-slate-600'
                  }`}></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Integration Status */}
        <div className="border-t border-slate-600 pt-6">
          <h4 className="text-md font-medium text-white mb-4">System Integrations</h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-3 p-3 bg-slate-700/50 rounded-lg">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <Phone className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">Twilio</div>
                <div className="text-xs text-green-400">Connected</div>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-slate-700/50 rounded-lg">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                <Volume2 className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">ElevenLabs</div>
                <div className="text-xs text-green-400">Voice Ready</div>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-slate-700/50 rounded-lg">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">Claude AI</div>
                <div className="text-xs text-green-400">Processing</div>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-slate-700/50 rounded-lg">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <Calendar className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">Google Calendar</div>
                <div className="text-xs text-green-400">Synced</div>
              </div>
            </div>
          </div>
        </div>

        {/* Current Activity */}
        {isAIThinking && (
          <div className="border-t border-slate-600 pt-6">
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <Brain className="w-5 h-5 text-blue-400 animate-pulse" />
                <div>
                  <div className="text-sm font-medium text-blue-400">AI is thinking...</div>
                  <div className="text-xs text-slate-400">
                    Processing your request and generating an intelligent response
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};