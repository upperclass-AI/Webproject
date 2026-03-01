// components/AIChatInterface.jsx
"use client";

import { useState, useRef, useEffect } from 'react';
import { FiSend, FiTrash2, FiCopy, FiThumbsUp, FiThumbsDown } from 'react-icons/fi';
import { IoSparkles } from 'react-icons/io5';

export default function AIChatInterface({ messages, isLoading, error, onSendMessage, onClear, theme }) {
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const predefinedSuggestions = [
    "Explain neural networks",
    "Show me a code example",
    "Create a study plan",
    "Help me debug this code",
    "What's the difference between AI and ML?",
    "Can you draw a diagram?",
    "Give me a practice problem",
    "Explain in simple terms"
  ];

  useEffect(() => {
    // Auto-focus input on mount
    inputRef.current?.focus();
    
    // Generate random suggestions every minute
    const interval = setInterval(() => {
      const randomSuggestions = [...predefinedSuggestions]
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
      setSuggestions(randomSuggestions);
    }, 60000);
    
    // Initial suggestions
    setSuggestions(predefinedSuggestions.slice(0, 3));
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleQuickSuggestion = (suggestion) => {
    onSendMessage(suggestion);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const copyMessage = (text) => {
    navigator.clipboard.writeText(text);
    // Show toast notification (you can add a toast library)
    console.log('Copied to clipboard');
  };

  const rateMessage = (messageId, rating) => {
    // Send rating to backend
    console.log(`Rating message ${messageId}: ${rating}`);
    // In production: api.rateMessage(messageId, rating)
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = formatDate(message.timestamp);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {});

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className={`p-3 md:p-4 border-b flex justify-between items-center ${
        theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
      }`}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-xs md:text-sm font-medium">AI Tutor • Live</span>
        </div>
        <div className="flex items-center gap-1 md:gap-2">
          <button
            onClick={() => onClear()}
            className={`p-1.5 md:p-2 rounded-lg text-xs md:text-sm flex items-center gap-1 ${
              theme === 'dark' 
                ? 'hover:bg-gray-700 text-gray-400' 
                : 'hover:bg-gray-100 text-gray-600'
            }`}
            title="Clear conversation"
          >
            <FiTrash2 className="text-sm md:text-base" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-3 md:p-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 md:p-8">
            <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mb-3 md:mb-4 ${
              theme === 'dark' ? 'bg-gray-800' : 'bg-blue-50'
            }`}>
              <IoSparkles className="text-2xl md:text-3xl text-blue-500" />
            </div>
            <h3 className={`text-base md:text-lg font-semibold mb-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-800'
            }`}>
              Start a conversation with your AI Tutor
            </h3>
            <p className={`text-xs md:text-sm mb-4 md:mb-6 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Ask questions, get explanations, or request examples. I'm here to help you learn!
            </p>
            
            {/* Quick Suggestions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickSuggestion(suggestion)}
                  className={`p-2 md:p-3 rounded-lg text-left text-xs md:text-sm transition-all hover:scale-[1.02] ${
                    theme === 'dark'
                      ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                      : 'bg-blue-50 hover:bg-blue-100 text-gray-700'
                  }`}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4 md:space-y-6">
            {Object.entries(groupedMessages).map(([date, dateMessages]) => (
              <div key={date}>
                {/* Date Separator */}
                <div className="flex items-center justify-center my-4 md:my-6">
                  <div className={`px-2 py-1 md:px-3 md:py-1 rounded-full text-xs ${
                    theme === 'dark' 
                      ? 'bg-gray-800 text-gray-400' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {date}
                  </div>
                </div>

                {/* Messages for this date */}
                {dateMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`mb-3 md:mb-4 ${
                      message.sender === 'user' ? 'text-right' : 'text-left'
                    }`}
                  >
                    <div className={`inline-block max-w-[90%] md:max-w-[85%] rounded-2xl p-3 md:p-4 ${
                      message.sender === 'user'
                        ? theme === 'dark'
                          ? 'bg-blue-600 text-white rounded-br-none'
                          : 'bg-blue-500 text-white rounded-br-none'
                        : theme === 'dark'
                        ? 'bg-gray-700 text-gray-200 rounded-bl-none'
                        : 'bg-gray-100 text-gray-800 rounded-bl-none'
                    } ${message.isError ? 'bg-red-500 text-white' : ''}`}>
                      
                      {/* Message Header */}
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-xs font-medium ${
                          message.sender === 'user'
                            ? 'text-blue-200'
                            : theme === 'dark'
                            ? 'text-gray-400'
                            : 'text-gray-600'
                        }`}>
                          {message.sender === 'user' ? 'You' : 'AI Tutor'}
                        </span>
                        <span className={`text-xs ${
                          message.sender === 'user'
                            ? 'text-blue-200'
                            : theme === 'dark'
                            ? 'text-gray-400'
                            : 'text-gray-600'
                        }`}>
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                      
                      {/* Message Content */}
                      <p className="whitespace-pre-wrap text-sm md:text-base">{message.text}</p>
                      
                      {/* Action Buttons for AI Messages */}
                      {message.sender === 'ai' && !message.isError && (
                        <div className="flex gap-1 md:gap-2 mt-2 md:mt-3">
                          <button
                            onClick={() => copyMessage(message.text)}
                            className={`p-1 md:p-1.5 rounded ${
                              theme === 'dark'
                                ? 'hover:bg-gray-600 text-gray-400'
                                : 'hover:bg-gray-200 text-gray-600'
                            }`}
                            title="Copy to clipboard"
                          >
                            <FiCopy className="text-xs md:text-sm" />
                          </button>
                          <button
                            onClick={() => rateMessage(message.id, 'good')}
                            className={`p-1 md:p-1.5 rounded ${
                              theme === 'dark'
                                ? 'hover:bg-gray-600 text-gray-400'
                                : 'hover:bg-gray-200 text-gray-600'
                            }`}
                            title="Helpful"
                          >
                            <FiThumbsUp className="text-xs md:text-sm" />
                          </button>
                          <button
                            onClick={() => rateMessage(message.id, 'bad')}
                            className={`p-1 md:p-1.5 rounded ${
                              theme === 'dark'
                                ? 'hover:bg-gray-600 text-gray-400'
                                : 'hover:bg-gray-200 text-gray-600'
                            }`}
                            title="Not helpful"
                          >
                            <FiThumbsDown className="text-xs md:text-sm" />
                          </button>
                        </div>
                      )}
                    </div>
                    
                    {/* Typing Indicator for AI */}
                    {message.sender === 'ai' && message.isLoading && (
                      <div className={`inline-flex gap-1 p-2 md:p-3 rounded-2xl ${
                        theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                      }`}>
                        <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-blue-500 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    )}
                    
                    {/* Suggestions from AI */}
                    {message.suggestions && message.suggestions.length > 0 && (
                      <div className="mt-2 md:mt-3 flex flex-wrap gap-1 md:gap-2">
                        {message.suggestions.map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => onSendMessage(suggestion)}
                            className={`px-2 py-1 md:px-3 md:py-1.5 rounded-full text-xs font-medium transition-all hover:scale-105 ${
                              theme === 'dark'
                                ? 'bg-blue-900/30 text-blue-300 hover:bg-blue-800/30'
                                : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                            }`}
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
            
            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex items-center gap-2 text-xs md:text-sm text-gray-500">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                AI Tutor is thinking...
              </div>
            )}
            
            {/* Error Message */}
            {error && (
              <div className={`p-2 md:p-3 rounded-lg ${
                theme === 'dark' ? 'bg-red-900/30 text-red-300' : 'bg-red-100 text-red-600'
              }`}>
                <p className="text-xs md:text-sm">{error}</p>
                <button
                  onClick={() => onSendMessage(input)}
                  className="text-xs underline mt-1"
                >
                  Try again
                </button>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className={`p-3 md:p-4 border-t ${
        theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
      }`}>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask your AI tutor anything..."
              className={`w-full p-2 md:p-3 pr-8 md:pr-10 rounded-xl resize-none focus:outline-none text-sm md:text-base ${
                theme === 'dark'
                  ? 'bg-gray-700 border border-gray-600 text-white placeholder-gray-400'
                  : 'bg-gray-50 border border-gray-200 text-gray-800 placeholder-gray-500'
              }`}
              rows="1"
              style={{ minHeight: '40px', maxHeight: '100px' }}
            />
            <div className={`absolute right-2 md:right-3 top-1/2 -translate-y-1/2 text-xs md:text-sm ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              ⏎ to send
            </div>
          </div>
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`px-3 md:px-4 rounded-xl flex items-center justify-center transition-all min-w-[44px] md:min-w-[50px] ${
              !input.trim() || isLoading
                ? theme === 'dark'
                  ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : theme === 'dark'
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            <FiSend className="text-lg" />
          </button>
        </form>
        
        {/* Quick Tips */}
        <div className={`mt-2 md:mt-3 text-xs flex flex-wrap gap-1 md:gap-2 ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
        }`}>
          <span>Try:</span>
          {predefinedSuggestions.slice(0, 2).map((tip, idx) => (
            <button
              key={idx}
              onClick={() => handleQuickSuggestion(tip)}
              className={`px-1.5 py-0.5 md:px-2 md:py-1 rounded ${
                theme === 'dark'
                  ? 'hover:bg-gray-700'
                  : 'hover:bg-gray-100'
              }`}
            >
              "{tip}"
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}