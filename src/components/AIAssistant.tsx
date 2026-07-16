import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, CodeSection, LearnedMemory } from '../types';
import { 
  Send, ThumbsUp, ThumbsDown, BookOpen, Brain, 
  Sparkles, RotateCcw, AlertTriangle, CheckCircle, HelpCircle, ArrowRight, Menu, X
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
  onToggleSidebar?: () => void;
}

export default function AIAssistant({
  chatHistory,
  onSubmitQuery,
  onRateResponse,
  onTeachAI,
  standards,
  memories,
  isQuerying,
  onToggleSidebar
}: AIAssistantProps) {
  const [inputText, setInputText] = useState('');
  
  // Right panel (Active Reference Insights) minimized state
  const [rightPanelOpen, setRightPanelOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024; // Open by default on desktop lg+
    }
    return false;
  });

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
    <div className="flex-1 flex overflow-hidden bg-slate-50 relative">
      {/* LEFT PANEL: CHAT INTERFACE */}
      <div className="flex-1 flex flex-col overflow-hidden border-r border-slate-200">
        {/* Chat Header */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            {onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                className="p-2 -ml-2 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                title="Toggle Sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg hidden xs:block">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-display font-bold text-slate-800 leading-tight">Adaptive Egress & Plumbing Assistant</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
                <p className="text-2xs sm:text-xs text-slate-500 font-mono">Assistant Connected • Overrides Active</p>
              </div>
            </div>
          </div>

          {/* Toggle References Pane Button */}
          <button
            onClick={() => setRightPanelOpen(!rightPanelOpen)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border cursor-pointer ${
              rightPanelOpen 
                ? 'bg-blue-50 border-blue-200 text-blue-700' 
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
            title={rightPanelOpen ? "Hide Reference Panel" : "Show Reference Panel"}
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden md:inline">{rightPanelOpen ? "Hide Info" : "Show Info"}</span>
            {(matchedCodes.length > 0 || matchedMemories.length > 0) && (
              <span className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-4xs font-bold leading-none font-mono">
                {matchedCodes.length + matchedMemories.length}
              </span>
            )}
          </button>
        </header>

        {/* Chat History Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {chatHistory.length === 0 ? (
            /* Blank state: guide + template suggestions */
            <div className="max-w-2xl mx-auto py-4 space-y-6">
              {/* Getting Started Guide */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-slate-100 rounded-2xl p-6 border border-slate-800/80 shadow-md relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-1/4 translate-y-1/4 pointer-events-none">
                  <BookOpen className="w-64 h-64 text-white" />
                </div>
                
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-600 rounded-lg text-white">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h4 className="font-display font-bold text-sm text-white">How to Upload & Register Building Standards</h4>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  To teach the assistant custom regional codes, fire safety guidelines, or plumbing regulations:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 bg-slate-900/60 border border-slate-800/50 rounded-xl space-y-1">
                    <div className="font-mono text-blue-400 font-bold">STEP 01</div>
                    <div className="font-bold text-white">Go to Database</div>
                    <p className="text-slate-400 text-3xs leading-normal">
                      Click the <strong className="text-slate-200">Standards Database</strong> tab in the left sidebar.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-900/60 border border-slate-800/50 rounded-xl space-y-1">
                    <div className="font-mono text-blue-400 font-bold">STEP 02</div>
                    <div className="font-bold text-white">Add Code Section</div>
                    <p className="text-slate-400 text-3xs leading-normal">
                      Click <strong className="text-slate-200">Add New Code Section</strong>. Paste regulation text from any PDF or document.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-900/60 border border-slate-800/50 rounded-xl space-y-1">
                    <div className="font-mono text-blue-400 font-bold">STEP 03</div>
                    <div className="font-bold text-white">Ask Assistant</div>
                    <p className="text-slate-400 text-3xs leading-normal">
                      Ask standard engineering questions. The system auto-retrieves and cites your custom rules!
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-center space-y-2 pt-2">
                <h4 className="font-display font-bold text-xs text-slate-800">Or Select a Sample Engineering Query</h4>
                <p className="text-3xs text-slate-500 max-w-md mx-auto">Click any scenario below to evaluate how the assistant queries database context and applies active learning.</p>
              </div>

              {/* Suggestions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                              CivicCode Assistant
                            </span>
                            {msg.matchedMemories && msg.matchedMemories.length > 0 && (
                              <span className="text-3xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 font-mono animate-pulse">
                                Applied Custom Override ({msg.matchedMemories.length})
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
                            <span className="text-3xs text-slate-400 font-mono font-bold uppercase mr-1">Feedback:</span>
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
                              Add Custom Rule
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
                      <h5 className="text-xs font-bold text-emerald-900 font-display">Provide Custom Correction & Custom Rules</h5>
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
                      Custom rule successfully saved! This will shape future answers.
                    </div>
                  ) : (
                    <form onSubmit={handleTeachSubmit} className="space-y-3">
                      <p className="text-3xs text-emerald-800">
                        Provide a custom override or correct an error. When a user asks about this topic again, the assistant retrieves this instruction and overrides baseline specifications.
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
                          Save Custom Rule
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

      {/* Backdrop overlay on mobile when right panel is open */}
      {rightPanelOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/20 backdrop-blur-xs z-30 lg:hidden cursor-pointer" 
          onClick={() => setRightPanelOpen(false)}
        />
      )}

      {/* RIGHT PANEL: CONTEXT DRAWERS & SIDEBAR INFO */}
      <div 
        className={`fixed lg:static inset-y-0 right-0 z-40 bg-slate-50 overflow-y-auto flex flex-col transition-all duration-300 border-slate-200 ${
          rightPanelOpen 
            ? 'translate-x-0 w-80 p-5 opacity-100 border-l' 
            : 'translate-x-full lg:translate-x-0 lg:w-0 lg:p-0 lg:opacity-0 lg:border-l-0 overflow-hidden'
        }`}
      >
        <div className="min-w-[280px] flex flex-col gap-5 flex-1">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-3xs font-bold text-slate-400 uppercase font-mono tracking-wider">Active Reference Insights</h4>
              <p className="text-3xs text-slate-500">Live indicators showing referenced documents and overrides applied to match this conversation's context.</p>
            </div>
            <button
              onClick={() => setRightPanelOpen(false)}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-150 transition-colors cursor-pointer"
              title="Hide Info"
            >
              <X className="w-5 h-5" />
            </button>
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
    </div>
  );
}
