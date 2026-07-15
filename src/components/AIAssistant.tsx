import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, CodeSection, LearnedMemory } from '../types';
import { 
  Send, ThumbsUp, ThumbsDown, BookOpen, Brain, 
  Sparkles, RotateCcw, AlertTriangle, CheckCircle, HelpCircle, ArrowRight 
} from 'lucide-react';
import Markdown from 'react-markdown';

interface AIAssistantProps {
  chatHistory: ChatMessage[];
  onSubmitQuery: (question: string) => Promise<void>;
  onRateResponse: (messageId: string, rating: 'thumbs_up' | 'thumbs_down', comment?: string) => void;
  onTeachAI: (messageId: string, topic: string, correction: string) => void;
  standards: CodeSection[];
  memories: LearnedMemory[];
  isQuerying: boolean;
}

export default function AIAssistant({
  chatHistory,
  onSubmitQuery,
  onRateResponse,
  onTeachAI,
  standards,
  memories,
  isQuerying
}: AIAssistantProps) {
  const [inputText, setInputText] = useState('');
  
  // Feedback / Teaching Dialog State
  const [teachingMessageId, setTeachingMessageId] = useState<string | null>(null);
  const [teachTopic, setTeachTopic] = useState('');
  const [teachCorrection, setTeachCorrection] = useState('');
  const [teachSuccessMsg, setTeachSuccessMsg] = useState(false);

  // Suggestion Queries
  const suggestions = [
    {
      title: "SBC 801 Corridor Width",
      query: "What is the minimum corridor width for residential buildings under SBC 801?",
      badge: "SBC 801"
    },
    {
      title: "NFPA Egress Door Width",
      query: "What are the door width restrictions for means of egress under NFPA 101?",
      badge: "NFPA 101"
    },
    {
      title: "SBC 401 Electrical Grounding",
      query: "Explain protective grounding bonding and temperature derating under Saudi Code?",
      badge: "SBC 401"
    },
    {
      title: "IPC Water Closet Fixtures",
      query: "What are the minimum toilet fixtures required for office buildings under IPC?",
      badge: "IPC"
    }
  ];

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isQuerying]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isQuerying) return;
    
    onSubmitQuery(inputText.trim());
    setInputText('');
  };

  const handleSuggestionClick = (queryText: string) => {
    if (isQuerying) return;
    onSubmitQuery(queryText);
  };

  const handleTeachSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teachingMessageId || !teachTopic || !teachCorrection) return;

    onTeachAI(teachingMessageId, teachTopic, teachCorrection);
    setTeachSuccessMsg(true);

    // Reset teach fields slowly
    setTimeout(() => {
      setTeachingMessageId(null);
      setTeachTopic('');
      setTeachCorrection('');
      setTeachSuccessMsg(false);
    }, 2000);
  };

  // Find standard references of the most recent message to display on the side drawer
  const lastAiMessage = [...chatHistory].reverse().find(msg => msg.role === 'model');
  const matchedCodes = lastAiMessage?.referencedSections || [];
  const matchedMemories = lastAiMessage?.matchedMemories || [];

  return (
    <div className="flex-1 flex overflow-hidden bg-slate-50">
      {/* LEFT PANEL: CHAT INTERFACE */}
      <div className="flex-1 flex flex-col overflow-hidden border-r border-slate-200">
        {/* Chat Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-display font-bold text-slate-800">Adaptive Egress & Plumbing AI</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
                <p className="text-xs text-slate-500 font-mono">Gemini-3.5-Flash Active • Self-Learning Enabled</p>
              </div>
            </div>
          </div>
        </header>

        {/* Chat History Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {chatHistory.length === 0 ? (
            /* Blank state: template suggestions */
            <div className="max-w-2xl mx-auto py-8 text-center space-y-6">
              <div className="flex flex-col items-center gap-3">
                <div className="p-4 bg-blue-100/50 rounded-2xl text-blue-600">
                  <Brain className="w-10 h-10" />
                </div>
                <h4 className="font-display font-bold text-lg text-slate-800 mt-2">Consult Your Codes Database</h4>
                <p className="text-xs text-slate-500 max-w-md">Ask any technical question. The AI will look up the relevant specifications, factor in any previously learned corrections, and answer accurately.</p>
              </div>

              {/* Suggestions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4">
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(s.query)}
                    className="p-4 text-left bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all shadow-2xs group flex flex-col justify-between h-28 cursor-pointer"
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className="text-3xs font-mono font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200/50 uppercase">
                        {s.badge}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                    </div>
                    <p className="text-xs font-semibold text-slate-700 line-clamp-2 mt-2">
                      {s.query}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Active message log */
            <div className="max-w-3xl mx-auto space-y-6">
              {chatHistory.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-2xl rounded-2xl p-5 border shadow-2xs flex flex-col gap-3 ${
                      isUser 
                        ? 'bg-blue-600 border-blue-700 text-white' 
                        : 'bg-white border-slate-200 text-slate-800'
                    }`}>
                      {/* Sender identification */}
                      <div className="flex items-center gap-2 border-b pb-2 mb-1" style={{ borderColor: isUser ? 'rgba(255,255,255,0.15)' : '#f1f5f9' }}>
                        {isUser ? (
                          <span className="text-3xs font-mono font-bold tracking-wider uppercase opacity-85">User Query</span>
                        ) : (
                          <div className="flex items-center gap-1.5 justify-between w-full">
                            <span className="text-3xs font-mono font-bold tracking-wider uppercase text-slate-400 flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-blue-500 animate-pulse" />
                              CivicCode AI Assistant
                            </span>
                            {msg.matchedMemories && msg.matchedMemories.length > 0 && (
                              <span className="text-3xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 font-mono animate-pulse">
                                Applied Learned Memory ({msg.matchedMemories.length})
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Content text */}
                      <div className={isUser ? 'text-sm text-blue-50' : 'markdown-body text-xs'}>
                        {isUser ? (
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                        ) : (
                          <Markdown>{msg.text}</Markdown>
                        )}
                      </div>

                      {/* Time and interactions (AI Only) */}
                      {!isUser && (
                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-2">
                          <span className="text-3xs text-slate-400 font-mono">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>

                          <div className="flex items-center gap-2">
                            <span className="text-3xs text-slate-400 font-mono font-bold uppercase mr-1">Self-Learning Feedback:</span>
                            <button
                              onClick={() => onRateResponse(msg.id, 'thumbs_up')}
                              className={`p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer ${
                                msg.feedback === 'thumbs_up' ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400'
                              }`}
                              title="Correct & Accurate"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                onRateResponse(msg.id, 'thumbs_down');
                                setTeachingMessageId(msg.id);
                              }}
                              className={`p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer ${
                                msg.feedback === 'thumbs_down' ? 'text-rose-600 bg-rose-50' : 'text-slate-400'
                              }`}
                              title="Needs Correction / Custom Override"
                            >
                              <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setTeachingMessageId(msg.id);
                              }}
                              className="text-3xs text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100 px-2 py-0.5 rounded-md font-semibold font-mono flex items-center gap-1 cursor-pointer"
                            >
                              <Brain className="w-2.5 h-2.5" />
                              Teach Override
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Teaching Overlay box for the specific message */}
              {teachingMessageId && (
                <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl shadow-sm space-y-4 animate-slideIn">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Brain className="w-4 h-4 text-emerald-600 animate-pulse" />
                      <h5 className="text-xs font-bold text-emerald-900 font-display">Provide Custom Correction (Self-Learning Module)</h5>
                    </div>
                    <button 
                      onClick={() => setTeachingMessageId(null)}
                      className="text-3xs text-slate-500 hover:text-slate-800 font-bold font-mono px-2 py-0.5 rounded border border-slate-200 bg-white"
                    >
                      Close
                    </button>
                  </div>

                  {teachSuccessMsg ? (
                    <div className="p-3 bg-emerald-100/50 border border-emerald-300 rounded-lg text-emerald-900 text-xs flex items-center gap-2 font-medium">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      Lesson successfully saved in AI memory bank! This will shape future answers.
                    </div>
                  ) : (
                    <form onSubmit={handleTeachSubmit} className="space-y-3">
                      <p className="text-3xs text-emerald-800">
                        Teach CivicCode AI a custom rule or correct an error. When a user asks about this topic again, the AI retrieves this instruction and overrides standard specs!
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="text-3xs font-bold text-emerald-800 uppercase block mb-1">Topic Name</label>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g., SBC 801 High rise exit width"
                            value={teachTopic}
                            onChange={(e) => setTeachTopic(e.target.value)}
                            className="w-full text-xs p-2 border border-emerald-300 rounded-lg bg-white text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                          />
                        </div>
                        <div>
                          <label className="text-3xs font-bold text-emerald-800 uppercase block mb-1">Override Instruction</label>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g., Must use 1200mm exit width, not 1100mm, for Riyadh municipal"
                            value={teachCorrection}
                            onChange={(e) => setTeachCorrection(e.target.value)}
                            className="w-full text-xs p-2 border border-emerald-300 rounded-lg bg-white text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end pt-1">
                        <button 
                          type="submit"
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        >
                          Commit to AI Brain
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Typing indicator */}
              {isQuerying && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex items-center gap-3">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                    <span className="text-3xs font-mono uppercase text-slate-400 font-bold">Retrieving standard and thinking...</span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* Input Prompt bar */}
        <div className="p-4 bg-white border-t border-slate-200">
          <form onSubmit={handleSend} className="max-w-3xl mx-auto flex gap-2">
            <input
              type="text"
              id="prompt-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask an engineering or building code question (e.g., 'SBC corridor width limitations')..."
              className="flex-1 border border-slate-300 bg-slate-50/50 hover:bg-slate-50 focus:bg-white rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
            <button
              type="submit"
              id="send-btn"
              disabled={!inputText.trim() || isQuerying}
              className={`p-2.5 rounded-xl text-white font-semibold transition-colors flex items-center justify-center cursor-pointer ${
                inputText.trim() && !isQuerying 
                  ? 'bg-blue-600 hover:bg-blue-700 shadow-sm' 
                  : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT PANEL: CONTEXT DRAWERS & SIDEBAR INFO */}
      <div className="w-80 bg-slate-50 overflow-y-auto p-5 flex flex-col gap-5 border-l border-slate-200">
        <div>
          <h4 className="text-3xs font-bold text-slate-400 uppercase font-mono tracking-wider">Active Retrieval Insights</h4>
          <p className="text-3xs text-slate-500">Live indicators showing exactly what context has been retrieved and analyzed by the LLM during the last prompt.</p>
        </div>

        {/* Section 1: Applied Learned Memories */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-100 rounded-md text-emerald-600">
              <Brain className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 font-display">Matched Lessons</span>
          </div>

          {matchedMemories.length > 0 ? (
            <div className="space-y-2">
              {matchedMemories.map((mem) => (
                <div key={mem.id} className="p-2.5 bg-emerald-50/50 border border-emerald-100 rounded-lg text-3xs text-slate-600 leading-relaxed">
                  <div className="font-semibold text-emerald-900 mb-0.5">{mem.topic}</div>
                  <p className="italic">"Override: {mem.correction}"</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-3xs text-slate-400 italic">No custom user overrides applied during the last turn. Prompt used purely standard references.</p>
          )}
        </div>

        {/* Section 2: Referenced Building Codes */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 flex-1 flex flex-col">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-100 rounded-md text-blue-600">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 font-display">Retrieved Code Sections</span>
          </div>

          {matchedCodes.length > 0 ? (
            <div className="space-y-2 overflow-y-auto max-h-[300px] flex-1">
              {matchedCodes.map((sec) => (
                <div key={sec.id} className="p-2.5 bg-blue-50/30 border border-blue-100 rounded-lg text-3xs space-y-1">
                  <div className="font-semibold text-blue-900 flex justify-between">
                    <span>{sec.number}</span>
                    <span className="text-4xs text-slate-400 font-normal uppercase">{sec.category}</span>
                  </div>
                  <div className="font-bold text-slate-700 leading-tight">{sec.title}</div>
                  <p className="text-slate-500 line-clamp-3">{sec.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-3xs text-slate-400 italic flex-1 flex items-center justify-center text-center">
              No code sections loaded in context. Ask a question to automatically retrieve the closest standard specifications.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
