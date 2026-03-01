// components/AITutorAssistant.jsx - Updated with foldable interface
"use client";

import { useState, useEffect, useRef } from 'react';
import { FiMessageSquare, FiX, FiMic, FiMicOff, FiChevronRight, FiChevronLeft, FiMaximize2, FiMinimize2 } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import AvatarAnimation from './AvatarAnimation';
import AIChatInterface from './AIChatInterface';
import { useAITutor } from '../hooks/useAITutor';
import { useWebSocket } from '../hooks/useWebSocket';

export default function AITutorAssistant({ className = '' }) {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isChatExpanded, setIsChatExpanded] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const { 
    sendMessage, 
    messages, 
    isLoading, 
    error,
    clearConversation
  } = useAITutor();
  
  const { isConnected } = useWebSocket();
  const containerRef = useRef(null);

  const handleQuickAction = (action) => {
    switch(action) {
      case 'what_courses':
        sendMessage("What courses do I have available?");
        break;
      case 'explain_ai':
        sendMessage("Explain AI concepts in simple terms");
        break;
      case 'help_assignment':
        sendMessage("I need help with my current assignment");
        break;
      case 'study_schedule':
        sendMessage("Help me set up a study schedule");
        break;
      default:
        sendMessage(action);
    }
    if (!isOpen) setIsOpen(true);
  };

  const toggleVoiceInput = () => {
    if (!isListening) {
      // Start voice recognition
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        
        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          sendMessage(transcript);
        };
        recognition.onend = () => setIsListening(false);
        recognition.start();
      }
    }
  };

  const quickActions = [
    { id: 'what_courses', label: 'What courses do I have?', icon: '📚' },
    { id: 'explain_ai', label: 'Explain AI concepts', icon: '🤖' },
    { id: 'help_assignment', label: 'Help with assignment', icon: '✍️' },
    { id: 'study_schedule', label: 'Set study schedule', icon: '📅' },
  ];

  // Handle fullscreen toggle
  const toggleFullscreen = () => {
    if (!isFullscreen) {
      containerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  return (
    <>
      {/* Main Dashboard Card - Always visible in overview */}
      <div className={`${className} ${theme === 'dark' ? 'text-gray-100' : 'text-gray-800'}`}>
        <div className={`rounded-xl p-4 md:p-6 h-full flex flex-col justify-between ${
          theme === 'dark' 
            ? 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700' 
            : 'bg-gradient-to-br from-blue-50 to-white border border-blue-100'
        }`}>
          <div>
            <h3 className="font-bold text-lg mb-3 md:mb-4 flex items-center gap-2">
              <span className="text-blue-500">🤖</span> AI Tutor Assistant
              <span className={`text-xs px-2 py-1 rounded-full ml-auto ${
                theme === 'dark' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-blue-500 text-white'
              }`}>
                {isConnected ? 'Live' : 'Offline'}
              </span>
            </h3>
            <p className="text-sm opacity-75 mb-4 md:mb-6">Powered by Upperclass AI</p>
            
            <div className="space-y-2 md:space-y-3">
              {quickActions.map((action) => (
                <button
                  key={action.id}
                  onClick={() => handleQuickAction(action.id)}
                  className={`w-full p-2 md:p-3 rounded-lg text-left transition-all hover:translate-x-1 ${
                    theme === 'dark'
                      ? 'bg-gray-700 hover:bg-gray-600'
                      : 'bg-white hover:bg-blue-50 border border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2 md:gap-3">
                    <span className="text-xl">{action.icon}</span>
                    <span className="text-sm font-medium">{action.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
          
          <div className="mt-4 md:mt-6 pt-3 md:pt-4 border-t border-gray-700 dark:border-gray-600">
            <div className="flex items-center justify-between text-xs md:text-sm">
              <span className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${
                  isConnected ? 'bg-green-500' : 'bg-yellow-500'
                }`}></div>
                {isConnected ? 'Ready to help' : 'Connecting...'}
              </span>
              <button
                onClick={() => setIsOpen(true)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  theme === 'dark'
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                Open Tutor
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Tutor Button - Always visible */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 md:w-16 md:h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 ${
          theme === 'dark' 
            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
            : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
        }`}
      >
        <FiMessageSquare className="text-xl md:text-2xl" />
        {isConnected && (
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
        )}
      </button>

      {/* Tutor Assistant Panel - Popup modal */}
      {isOpen && (
        <div className="fixed inset-0 z-40">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Panel */}
          <div 
            ref={containerRef}
            className={`absolute ${
              isFullscreen ? 'ins-0 rounded-none' : 'right-4 left-4 md:right-6 md:left-auto bottom-20 md:bottom-24 rounded-2xl'
            } w-auto md:w-full max-w-6xl h-[70vh] md:h-[600px] shadow-2xl overflow-hidden flex flex-col transition-all duration-300 ${
              theme === 'dark' 
                ? 'bg-gray-800 border border-gray-700' 
                : 'bg-white border border-gray-200'
            } ${isMinimized ? 'h-16' : ''}`}
          >
            
            {/* Header */}
            <div className={`p-3 md:p-4 border-b ${
              theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
            } flex items-center justify-between`}>
              <div className="flex items-center gap-2 md:gap-3">
                <div className="relative">
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                    <span className="text-white font-bold text-sm md:text-base">AI</span>
                  </div>
                  {isConnected && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 md:w-3 md:h-3 bg-green-500 rounded-full"></div>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-sm md:text-base">AI Tutor Assistant</h3>
                  <p className="text-xs opacity-75">Powered by Upperclass AI</p>
                </div>
              </div>
              
              <div className="flex items-center gap-1 md:gap-2">
                {/* Toggle Chat Panel */}
                <button
                  onClick={() => setIsChatExpanded(!isChatExpanded)}
                  className={`p-1.5 md:p-2 rounded-lg ${
                    theme === 'dark' 
                      ? 'hover:bg-gray-700' 
                      : 'hover:bg-gray-100'
                  }`}
                  title={isChatExpanded ? 'Hide chat' : 'Show chat'}
                >
                  {isChatExpanded ? <FiChevronRight /> : <FiChevronLeft />}
                </button>
                
                {/* Fullscreen Toggle */}
                <button
                  onClick={toggleFullscreen}
                  className={`p-1.5 md:p-2 rounded-lg ${
                    theme === 'dark' 
                      ? 'hover:bg-gray-700' 
                      : 'hover:bg-gray-100'
                  }`}
                  title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                >
                  {isFullscreen ? <FiMinimize2 /> : <FiMaximize2 />}
                </button>
                
                <button
                  onClick={toggleVoiceInput}
                  className={`p-1.5 md:p-2 rounded-lg ${
                    isListening 
                      ? 'bg-red-500 text-white animate-pulse' 
                      : theme === 'dark' 
                        ? 'hover:bg-gray-700' 
                        : 'hover:bg-gray-100'
                  }`}
                  title={isListening ? 'Listening...' : 'Voice input'}
                >
                  {isListening ? <FiMicOff className="text-sm md:text-base" /> : <FiMic className="text-sm md:text-base" />}
                </button>
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className={`p-1.5 md:p-2 rounded-lg ${
                    theme === 'dark' 
                      ? 'hover:bg-gray-700' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  {isMinimized ? '↥' : '↧'}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className={`p-1.5 md:p-2 rounded-lg ${
                    theme === 'dark' 
                      ? 'hover:bg-gray-700' 
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <FiX className="text-sm md:text-base" />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <div className="flex-1 flex overflow-hidden">
                {/* 3D Animation Area - Always visible */}
                <div className={`flex-1 transition-all duration-300 ${isChatExpanded ? 'w-1/2' : 'w-full'}`}>
                  <div className="w-full h-full relative">
                    <AvatarAnimation 
                      messages={messages}
                      theme={theme}
                    />
                    
                    {/* Controls overlay */}
                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                      <div className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                        theme === 'dark' 
                          ? 'bg-gray-800/80 text-gray-300' 
                          : 'bg-white/80 text-gray-700'
                      }`}>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            isConnected ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <span>3D Avatar</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Chat Interface - Collapsible */}
                <div className={`transition-all duration-300 overflow-hidden ${
                  isChatExpanded ? 'w-1/2 border-l' : 'w-0'
                } ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  {isChatExpanded && (
                    <div className="w-full h-full">
                      <AIChatInterface
                        messages={messages}
                        isLoading={isLoading}
                        error={error}
                        onSendMessage={sendMessage}
                        onClear={clearConversation}
                        theme={theme}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}