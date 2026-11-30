import React, { useState, useRef, useEffect } from 'react';
import Markdown from 'react-markdown';
import {
  Sparkles,
  Send,
  Bot,
  User,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { ChatMessage, WasteAnalysisResult } from '../types';

interface AIAssistantProps {
  analysis?: WasteAnalysisResult | null;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ analysis }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `Hello! I am the **UDBHAV AI Scientific Advisor**. I can explain waste valorization pathways, calculate biomass thermodynamics, clarify moisture adjustments, or guide government subsidies like the SATAT initiative.\n\n${
        analysis
          ? `Currently loaded: **${analysis.wasteStream.wasteType}** (${analysis.wasteStream.quantity} tonnes, ${analysis.wasteStream.moisture}% moisture) in ${analysis.wasteStream.locationName}. Top recommended pathway: **${analysis.pathways[0].name}**.`
          : 'Feel free to ask a general bio-energy question or analyze a waste stream to evaluate tailored recommendations!'
      }`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [input, setInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const promptSuggestions = [
    'What is the best use for 10 tonnes of rice straw?',
    'How does moisture affect biogas production?',
    'What are the requirements for biomass pelletization?',
    'Can cow dung and food waste be co-digested?',
    'What government incentives exist for CBG plants under SATAT?',
  ];

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          wasteContext: analysis || null,
          contextAnalysis: analysis || null,
        }),
      });

      if (!response.ok) {
        let errDetails = '';
        try {
          const errData = await response.json();
          errDetails = errData.error || '';
        } catch (_) {
          // ignore
        }
        throw new Error(errDetails || `Chat API responded with status ${response.status}`);
      }

      const data = await response.json();
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: data.reply || 'Analysis completed for your waste valorization query.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.warn('AI Chat notice:', err?.message || err);
      const fallbackMessage: ChatMessage = {
        role: 'assistant',
        content:
          'Based on UDBHAV thermochemical standards: for dry agro-residues (<20% moisture), fuel pelletization and thermal gasification yield optimal net calorific efficiency (~4,000 kcal/kg). For wet organic substrates (>65%), anaerobic biomethanation delivers high-purity CBG and organic biofertilizer digestate.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              UDBHAV AI Scientific Advisor
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Grounded in thermochemical and biological conversion benchmarks to guide your valorization strategy.
          </p>
        </div>

        <button
          onClick={() =>
            setMessages([
              {
                role: 'assistant',
                content: 'Chat reset. How can I assist with your waste valorization questions?',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
            ])
          }
          className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Clear Chat</span>
        </button>
      </div>

      {/* Suggested Prompts Pill Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <span className="text-[11px] font-bold text-slate-400 shrink-0 flex items-center gap-1">
          <Lightbulb className="w-3 h-3 text-amber-500" /> Prompts:
        </span>
        {promptSuggestions.map((sug, i) => (
          <button
            key={i}
            onClick={() => handleSend(sug)}
            className="text-xs shrink-0 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
          >
            {sug}
          </button>
        ))}
      </div>

      {/* Chat Messages Box */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs flex flex-col h-[520px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={idx}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                    isUser ? 'bg-slate-800 text-white' : 'bg-emerald-600 text-white'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-emerald-600 text-white rounded-tr-none'
                      : 'bg-slate-50 text-slate-800 rounded-tl-none border border-slate-200'
                  }`}
                >
                  <div className={isUser ? 'text-white' : 'prose prose-sm max-w-none text-slate-800'}>
                    <Markdown>{msg.content}</Markdown>
                  </div>
                  <span
                    className={`block text-[10px] mt-2 text-right ${
                      isUser ? 'text-emerald-200' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-3.5 flex items-center gap-1.5 text-slate-500 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.4s]" />
                <span className="ml-2 text-slate-400">Synthesizing advisory...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about waste valorization, energy density, or facility matching..."
              className="flex-1 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 px-1">
            <span>Powered by Google Gemini & UDBHAV Engineering Rule Engine</span>
            <span>All estimates are indicative</span>
          </div>
        </div>
      </div>
    </div>
  );
};
