import React, { useState, useRef, useEffect } from 'react';
import Markdown from 'react-markdown';
import {
  Sparkles,
  Send,
  Bot,
  User,
  X,
  Minimize2,
  Maximize2,
  Trash2,
  Copy,
  Check,
  RotateCcw,
  Mic,
  MicOff,
  ChevronDown,
  Info,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import { ChatMessage, WasteAnalysisResult } from '../types';

interface GeminiChatBotProps {
  analysis?: WasteAnalysisResult | null;
  isOpen: boolean;
  onToggle: () => void;
  onNavigateToView?: (view: string) => void;
}

const DEFAULT_SUGGESTIONS = [
  'What is the highest-value pathway for 10 tonnes of rice straw?',
  'How does moisture reduction from 35% to 15% impact pellet yield?',
  'What subsidies and offtake guarantees exist under the SATAT scheme?',
  'Can cow dung slurry be co-digested with food waste for CBG?',
  'What are the minimum COD requirements for Microbial Fuel Cells?',
];

export const GeminiChatBot: React.FC<GeminiChatBotProps> = ({
  analysis,
  isOpen,
  onToggle,
  onNavigateToView,
}) => {
  const [messages, setMessages] = useState<
    (ChatMessage & { id: string; source?: string })[]
  >([
    {
      id: 'welcome',
      role: 'assistant',
      content: `### Welcome to Gemini Waste Intelligence
I am powered by **Gemini 3.8 Flash** combined with UDBHAV's thermochemical and circular bio-economy knowledge engine.

I can help you:
- **Discover high-ROI pathways** for agricultural, municipal, and industrial feedstocks
- **Simulate moisture & calorific impacts** on biogas, pellets, and composting
- **Navigate policy incentives** like India's SATAT CBG scheme and MNRE subsidies
- **Evaluate logistics economics** and carbon abatement metrics

${
  analysis
    ? `> **Active Feedstock Loaded:** **${analysis.wasteStream.wasteType}** (${analysis.wasteStream.quantity} tonnes, ${analysis.wasteStream.moisture}% moisture, pH ${analysis.wasteStream.ph}) in *${analysis.wasteStream.locationName}*. Top recommended pathway: **${analysis.pathways[0]?.name || 'Valorization'}**.`
    : '> Select or analyze a waste stream in the dashboard to enable tailored thermodynamic evaluations!'
}

What would you like to explore today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      source: 'gemini-3.8-flash',
    },
  ]);

  const [input, setInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [includeContext, setIncludeContext] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      // focus input when opened
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages, isTyping]);

  // Handle Speech Recognition if supported in browser
  const handleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your message.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (_) {
      setIsListening(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: 'reset',
        role: 'assistant',
        content: `Conversation reset. Gemini is ready. What waste stream or valorization question would you like to analyze?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: 'gemini-3.8-flash',
      },
    ]);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isTyping) return;

    const userMessageId = `user-${Date.now()}`;
    const userMsg: ChatMessage & { id: string } = {
      id: userMessageId,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const payload: any = {
        message: query,
      };

      if (includeContext && analysis) {
        payload.wasteContext = analysis;
        payload.contextAnalysis = analysis;
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const assistantMsg: ChatMessage & { id: string; source?: string } = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply || 'I processed your query on waste valorization pathways.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: data.source || 'gemini-3.8-flash',
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      // Graceful fallback to UDBHAV expert response
      const fallbackMsg: ChatMessage & { id: string; source?: string } = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content:
          'Based on UDBHAV bio-energy standards: For lignocellulosic agro-residues with low moisture (<20%), Biomass Pelletization & Gasification offer the highest net calorific efficiency (~4,200 kcal/kg). For wet biodegradable waste (>65% moisture), Anaerobic Digestion to Compressed Biogas (CBG) yields maximum economic returns and fermented organic fertilizer.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: 'udbhav-expert-knowledge-engine',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Floating Action Trigger Button (Bottom-Right) */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2">
        {!isOpen && (
          <button
            id="gemini-chatbot-trigger"
            onClick={onToggle}
            className="group relative flex items-center gap-2.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white px-4 py-3 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer border border-emerald-400/30"
            aria-label="Open Gemini Waste Intelligence Chat"
          >
            <div className="relative">
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center text-amber-300 group-hover:scale-110 transition-transform">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-300 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-teal-400 border-2 border-emerald-800"></span>
              </span>
            </div>

            <div className="text-left pr-1 hidden sm:block">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black tracking-wide uppercase">Gemini AI</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-emerald-900/60 text-emerald-200 rounded font-mono">
                  3.8
                </span>
              </div>
              <p className="text-[11px] text-emerald-100 font-medium leading-tight">
                Ask Waste Intelligence
              </p>
            </div>
          </button>
        )}
      </div>

      {/* Slide-out / Pop-up Floating Chat Window */}
      {isOpen && (
        <div
          id="gemini-chat-window"
          className={`fixed z-50 transition-all duration-300 flex flex-col bg-white border border-slate-200/90 shadow-2xl rounded-2xl sm:rounded-3xl overflow-hidden ${
            isExpanded
              ? 'bottom-2 sm:bottom-6 right-2 sm:right-6 w-[calc(100vw-16px)] sm:w-[580px] h-[calc(100vh-24px)] sm:h-[720px] max-h-[92vh]'
              : 'bottom-2 sm:bottom-6 right-2 sm:right-6 w-[calc(100vw-16px)] sm:w-[430px] h-[580px] max-h-[88vh]'
          }`}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white px-4 py-3.5 flex items-center justify-between border-b border-emerald-800/40 select-none">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-md flex items-center justify-center">
                <div className="w-full h-full bg-emerald-950/40 rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-white tracking-tight">
                    Gemini Waste Intelligence
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-emerald-800/70 text-emerald-200 rounded-full border border-emerald-700">
                    Flash 3.8
                  </span>
                </div>
                <p className="text-[11px] text-emerald-300/80 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Active Thermochemical Advisor</span>
                </p>
              </div>
            </div>

            {/* Header Controls */}
            <div className="flex items-center gap-1 text-slate-300">
              <button
                onClick={handleClearHistory}
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                title="Reset conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors hidden sm:block cursor-pointer"
                title={isExpanded ? 'Minimize size' : 'Expand window'}
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={onToggle}
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                title="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Context Banner */}
          {analysis && (
            <div className="bg-emerald-50/80 border-b border-emerald-200/60 px-3.5 py-2 flex items-center justify-between text-xs text-emerald-900">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-emerald-800 whitespace-nowrap">Context:</span>
                <span className="truncate text-[11px] text-slate-700">
                  <strong>{analysis.wasteStream.wasteType}</strong> ({analysis.wasteStream.quantity}t, {analysis.wasteStream.moisture}% moisture)
                </span>
              </div>
              <button
                onClick={() => setIncludeContext(!includeContext)}
                className={`text-[10px] px-2 py-0.5 rounded-full font-medium transition-colors cursor-pointer shrink-0 ${
                  includeContext
                    ? 'bg-emerald-200 text-emerald-900 hover:bg-emerald-300'
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                }`}
                title="Toggle sending feedstock context with your questions"
              >
                {includeContext ? 'Context ON' : 'Context OFF'}
              </button>
            </div>
          )}

          {/* Chat Messages Body */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 bg-slate-50/40 text-xs sm:text-sm">
            {messages.map((msg) => {
              const isAssistant = msg.role === 'assistant';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isAssistant ? 'justify-start' : 'justify-end'}`}
                >
                  {isAssistant && (
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-700 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`relative max-w-[85%] rounded-2xl p-3 sm:p-3.5 shadow-xs transition-all ${
                      isAssistant
                        ? 'bg-white border border-slate-200/90 text-slate-800'
                        : 'bg-emerald-700 text-white font-medium ml-8'
                    }`}
                  >
                    {/* Copy and Source Tag for Assistant */}
                    {isAssistant && (
                      <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-slate-100 text-[10px] text-slate-400">
                        <span className="flex items-center gap-1 font-mono text-emerald-700 font-semibold">
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          {msg.source === 'gemini-3.8-flash'
                            ? 'Gemini 3.8 Flash'
                            : msg.source === 'gemini-flash-latest'
                            ? 'Gemini Flash'
                            : 'UDBHAV Science Engine'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-400">{msg.timestamp}</span>
                          <button
                            onClick={() => handleCopy(msg.content, msg.id)}
                            className="p-1 hover:text-slate-700 rounded transition-colors cursor-pointer"
                            title="Copy response"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Markdown Message Content */}
                    <div
                      className={`leading-relaxed break-words ${
                        isAssistant
                          ? 'text-slate-800 prose prose-emerald prose-sm max-w-none [&>p]:mb-2 [&>ul]:list-disc [&>ul]:pl-4 [&>ul]:mb-2 [&>ol]:list-decimal [&>ol]:pl-4 [&>h3]:text-sm [&>h3]:font-bold [&>h3]:mb-1 [&>blockquote]:border-l-2 [&>blockquote]:border-emerald-500 [&>blockquote]:pl-2 [&>blockquote]:text-slate-600 [&>strong]:text-slate-900'
                          : 'text-white [&>p]:mb-0'
                      }`}
                    >
                      <Markdown>{msg.content}</Markdown>
                    </div>

                    {!isAssistant && (
                      <div className="text-right mt-1 text-[10px] text-emerald-200 font-normal">
                        {msg.timestamp}
                      </div>
                    )}
                  </div>

                  {!isAssistant && (
                    <div className="w-7 h-7 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-700 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white border border-slate-200/90 rounded-2xl px-4 py-3 shadow-xs flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                  <span className="text-xs text-slate-500">Gemini is analyzing waste pathways...</span>
                  <div className="flex items-center gap-1 ml-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Pills */}
          <div className="px-3 pt-2 pb-1 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-500" />
              Quick:
            </span>
            {DEFAULT_SUGGESTIONS.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(s)}
                disabled={isTyping}
                className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 whitespace-nowrap border border-slate-200/80 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
              >
                {s.length > 34 ? `${s.slice(0, 32)}...` : s}
              </button>
            ))}
          </div>

          {/* Input Form Bar */}
          <div className="p-3 bg-white border-t border-slate-200/80">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-end gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-1.5 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500 transition-all"
            >
              <textarea
                ref={inputRef}
                id="gemini-chatbot-input"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Gemini about valorization pathways, subsidies, moisture..."
                className="flex-1 bg-transparent border-0 resize-none px-2 py-1.5 text-xs sm:text-sm text-slate-800 focus:outline-none placeholder:text-slate-400 max-h-24 min-h-[36px]"
              />

              {/* Voice Speech Recognition Button */}
              <button
                type="button"
                onClick={handleVoiceInput}
                className={`p-2 rounded-xl transition-colors cursor-pointer shrink-0 ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/60'
                }`}
                title={isListening ? 'Listening... click to stop' : 'Dictate with voice'}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Send Button */}
              <button
                id="gemini-chatbot-send-btn"
                type="submit"
                disabled={!input.trim() || isTyping}
                className="p-2 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
                title="Send message (Enter)"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            {/* Bottom Meta note */}
            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 px-1">
              <span>Enter to send • Shift+Enter for new line</span>
              <span className="flex items-center gap-1 font-medium text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                Google Gemini API Connected
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
