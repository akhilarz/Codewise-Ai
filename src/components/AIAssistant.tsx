import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, CodeSection, LearnedMemory } from '../types';
import { 
  Send, ThumbsUp, ThumbsDown, BookOpen, Brain, 
  Sparkles, RotateCcw, AlertTriangle, CheckCircle, HelpCircle, ArrowRight, Menu, X, RefreshCw,
  Cpu, Globe, Camera, Image
} from 'lucide-react';
import Markdown from 'react-markdown';

interface AIAssistantProps {
  chatHistory: ChatMessage[];
  onSubmitQuery: (
    question: string, 
    options?: { 
      modelMode: string; 
      enableThinking: boolean; 
      enableSearch: boolean; 
      assistantRole: string; 
      image?: { data: string; mimeType: string } 
    }
  ) => Promise<void>;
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
  
  // AI Controls State
  const [modelMode, setModelMode] = useState<'lite' | 'standard' | 'pro' | 'search'>('standard');
  const [enableThinking, setEnableThinking] = useState(false);
  const [enableSearch, setEnableSearch] = useState(false);
  const [assistantRole, setAssistantRole] = useState<'auditor' | 'mep' | 'fire' | 'sbc'>('auditor');
  
  // Image Analyzer State
  const [selectedImage, setSelectedImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleRoleChange = (role: 'auditor' | 'mep' | 'fire' | 'sbc') => {
    setAssistantRole(role);
    switch (role) {
      case 'mep':
        setModelMode('lite');
        setEnableThinking(false);
        setEnableSearch(false);
        break;
      case 'fire':
        setModelMode('pro');
        setEnableThinking(true);
        setEnableSearch(false);
        break;
      case 'sbc':
        setModelMode('standard');
        setEnableThinking(false);
        setEnableSearch(false);
        break;
      case 'auditor':
      default:
        setModelMode('standard');
        setEnableThinking(false);
        setEnableSearch(false);
        break;
    }
  };

  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      setSelectedImage({
        data: base64Data,
        mimeType: file.type
      });
      setImagePreviewUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !selectedImage) || isQuerying) return;
    
    onSubmitQuery(inputText.trim(), {
      modelMode,
      enableThinking: modelMode === 'pro' ? enableThinking : false,
      enableSearch: modelMode === 'search' || enableSearch,
      assistantRole,
      image: selectedImage || undefined
    });
    
    setInputText('');
    setSelectedImage(null);
    setImagePreviewUrl(null);
  };

  const handleSuggestionClick = (queryText: string) => {
    if (isQuerying) return;
    onSubmitQuery(queryText, {
      modelMode,
      enableThinking: modelMode === 'pro' ? enableThinking : false,
      enableSearch: modelMode === 'search' || enableSearch,
      assistantRole
    });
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
    <div className="flex-1 min-h-0 flex overflow-hidden bg-[#F4F7FA] relative bg-tech-grid">
      {/* LEFT PANEL: CHAT INTERFACE */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden border-r border-[#D0D9E5]">
        {/* Chat Header */}
        <header className="bg-white border-b border-[#D0D9E5] px-4 sm:px-6 py-4 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2 sm:gap-3">
            {onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                className="p-2 -ml-2 rounded text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                title="Toggle Sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div className="p-2 bg-[#E8EFF7] text-[#1B365D] border border-[#CBDCEE] rounded">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-display font-bold text-[#1B365D] leading-tight flex items-center gap-2">
                Codewise Ai 
                <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.2 rounded-full uppercase tracking-wider font-semibold">
                  Active Audit
                </span>
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <p className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">SECURE VERIFIED • SYSTEM INTEGRATED</p>
              </div>
            </div>
          </div>

          {/* Toggle References Pane Button */}
          <button
            onClick={() => setRightPanelOpen(!rightPanelOpen)}
            className={`px-3 py-1.5 rounded text-xs font-semibold font-mono flex items-center gap-1.5 transition-all border cursor-pointer ${
              rightPanelOpen 
                ? 'bg-[#1B365D] border-[#1E3A5F] text-white' 
                : 'bg-white border-[#CBDCEE] text-[#1B365D] hover:bg-slate-50'
            }`}
            title={rightPanelOpen ? "Hide Reference Panel" : "Show Reference Panel"}
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden md:inline">{rightPanelOpen ? "HIDE SOURCES" : "SHOW SOURCES"}</span>
            {(matchedCodes.length > 0 || matchedMemories.length > 0) && (
              <span className="px-1.5 py-0.5 rounded-sm bg-[#2B6CB0] text-white text-[9px] font-bold leading-none font-mono">
                {matchedCodes.length + matchedMemories.length}
              </span>
            )}
          </button>
        </header>

        {/* Chat History Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {chatHistory.length === 0 ? (
            /* Blank state: guide + template suggestions */
            <div className="max-w-2xl mx-auto py-4 space-y-6">
              {/* Getting Started Guide */}
              <div className="bg-[#0B1E36] text-slate-100 rounded border border-[#1E3A5F] p-6 shadow-md relative overflow-hidden bg-tech-grid-dark">
                <div className="absolute right-0 bottom-0 opacity-[0.03] transform translate-x-1/4 translate-y-1/4 pointer-events-none">
                  <BookOpen className="w-80 h-80 text-white" />
                </div>
                
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-[#2B6CB0] border border-[#4299E1]/30 rounded text-white">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h4 className="font-display font-bold text-sm text-white tracking-wide uppercase">TECHNICAL INGESTION PROTOCOL</h4>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  This assistant cross-references IBC, SBC, NFPA standards and evaluates live, active expert corrections dynamically. To expand and ingest custom regulations:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                  <div className="p-3 bg-[#08162B]/80 border border-[#1E3A5F] rounded space-y-1">
                    <div className="text-[10px] text-[#4299E1] font-bold">[STEP 01]</div>
                    <div className="font-bold text-white uppercase text-[11px]">LOAD REGISTRY</div>
                    <p className="text-slate-400 text-[10px] leading-relaxed">
                      Navigate to the <strong className="text-slate-200">Standards Database</strong> module in the sidebar.
                    </p>
                  </div>
                  <div className="p-3 bg-[#08162B]/80 border border-[#1E3A5F] rounded space-y-1">
                    <div className="text-[10px] text-[#4299E1] font-bold">[STEP 02]</div>
                    <div className="font-bold text-white uppercase text-[11px]">UPLOAD CODE / DOC</div>
                    <p className="text-slate-400 text-[10px] leading-relaxed">
                      Ingest standard PDF amendments. The AI parses, indexes, and extracts override conditions.
                    </p>
                  </div>
                  <div className="p-3 bg-[#08162B]/80 border border-[#1E3A5F] rounded space-y-1">
                    <div className="text-[10px] text-[#4299E1] font-bold">[STEP 03]</div>
                    <div className="font-bold text-white uppercase text-[11px]">RUN AUTO-AUDIT</div>
                    <p className="text-slate-400 text-[10px] leading-relaxed">
                      Submit MEP inquiries. The engine automatically matches specifications and references source material.
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-center space-y-1.5 pt-2">
                <h4 className="font-display font-bold text-xs text-[#1B365D] uppercase tracking-wider">SELECT BENCHMARK VERIFICATION SCENARIO</h4>
                <p className="text-[10px] text-slate-500 max-w-md mx-auto font-mono">RUN PILOT INQUIRIES AGAINST REGISTERED SPECS:</p>
              </div>

              {/* Suggestions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(s.query)}
                    className="p-4 text-left bg-white hover:bg-[#E8EFF7] border border-[#D0D9E5] hover:border-[#3182CE]/50 rounded transition-all shadow-3xs flex flex-col justify-between h-28 cursor-pointer group"
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-[9px] font-mono font-bold bg-[#E8EFF7] text-[#1B365D] border border-[#CBDCEE] px-2 py-0.5 rounded uppercase">
                        {s.badge}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1B365D] transition-all" />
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
                    <div className={`w-full max-w-2xl rounded border p-5 shadow-3xs flex flex-col gap-3 ${
                      isUser 
                        ? 'bg-[#1B365D] border-[#1E3A5F] text-slate-100' 
                        : 'bg-white border-[#CBDCEE] text-slate-800'
                    }`}>
                      {/* Sender identification */}
                      <div className="flex items-center gap-2 border-b pb-2 mb-1" style={{ borderColor: isUser ? 'rgba(255,255,255,0.1)' : '#E2E8F0' }}>
                        {isUser ? (
                          <span className="text-[9px] font-mono font-bold tracking-widest uppercase opacity-80">PROSE INQUIRY REGISTERED</span>
                        ) : (
                          <div className="flex items-center gap-1.5 justify-between w-full">
                            <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-slate-400 flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-[#2B6CB0] animate-pulse" />
                              CIVICCODE ASSISTANT VECTOR OUT
                            </span>
                            {msg.matchedMemories && msg.matchedMemories.length > 0 && (
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono animate-pulse">
                                CUSTOM OVERRIDE APPLIED
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Content text */}
                      <div className={isUser ? 'text-sm text-blue-50' : 'markdown-body text-xs'}>
                        {isUser ? (
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                        ) : (
                          <Markdown>{msg.text}</Markdown>
                        )}
                      </div>

                      {/* Image Preview inside user message bubble */}
                      {isUser && msg.image && (
                        <div className="mt-2 max-w-xs border border-white/25 rounded overflow-hidden shadow-2xs">
                          <img 
                            src={`data:${msg.image.mimeType || 'image/jpeg'};base64,${msg.image.data}`} 
                            alt="Uploaded Attachment" 
                            className="w-full max-h-48 object-contain bg-slate-900"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}

                      {/* Grounding Sources */}
                      {!isUser && msg.groundingSources && msg.groundingSources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-blue-100 bg-blue-50/50 p-2.5 rounded border border-blue-100">
                          <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-blue-800 uppercase tracking-wider mb-1.5">
                            <Globe className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
                            <span>GOOGLE SEARCH DEEP GROUNDING SOURCES:</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.groundingSources.map((source, sIdx) => (
                              <a 
                                key={sIdx}
                                href={source.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[9px] font-bold text-[#1B365D] hover:text-[#2B6CB0] bg-white border border-slate-200 px-2 py-0.5 rounded transition-all shadow-3xs"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                                <span className="truncate max-w-[180px]">{source.title || source.uri}</span>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* VISUALLY ISOLATE CODE REFERENCE CITATION CHIPS AND EXPANDABLE SOURCES FOR MOBILE */}
                      {!isUser && msg.referencedSections && msg.referencedSections.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                          {/* COLLAPSIBLE SOURCE SECTION FOR MOBILE */}
                          <div className="lg:hidden">
                            <details className="group border border-[#D0D9E5] rounded bg-[#F8FAFC] overflow-hidden">
                              <summary className="flex items-center justify-between px-3 py-2 bg-[#E8EFF7] cursor-pointer select-none">
                                <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#1B365D]">
                                  <BookOpen className="w-3.5 h-3.5 text-[#2B6CB0]" />
                                  <span>VIEW CODES & CITATIONS ({msg.referencedSections.length})</span>
                                </div>
                                <span className="text-xs text-slate-500 font-bold group-open:rotate-180 transition-transform">▼</span>
                              </summary>
                              <div className="p-3 space-y-3 divide-y divide-slate-150">
                                {msg.referencedSections.map((sec) => (
                                  <div key={sec.id} className="pt-2.5 first:pt-0 space-y-1.5">
                                    <div className="flex items-center justify-between">
                                      <span className="font-mono text-[10px] font-bold text-[#1B365D] bg-[#E8EFF7] px-1.5 py-0.5 rounded border border-[#CBDCEE]">
                                        {sec.number}
                                      </span>
                                      <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wide font-bold">{sec.category}</span>
                                    </div>
                                    <h5 className="text-[11px] font-bold text-slate-700 font-display">{sec.title}</h5>
                                    <p className="text-slate-500 text-[10px] leading-relaxed italic">{sec.content}</p>
                                  </div>
                                ))}
                              </div>
                            </details>
                          </div>

                          {/* INLINE BORDERED CITATION CARDS FOR DESKTOP */}
                          <div className="hidden lg:block space-y-2">
                            <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                              <BookOpen className="w-3.5 h-3.5 text-[#2B6CB0]" />
                              <span>CITATIONS CITÉES EN CONTEXTE / REFERENCED CODES:</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {msg.referencedSections.map((sec) => (
                                <div key={sec.id} className="p-2.5 bg-[#F8FAFC] border border-[#CBDCEE] hover:border-[#2B6CB0]/40 transition-all rounded text-[11px] space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="font-mono text-[9px] font-bold text-[#1B365D] bg-[#E8EFF7] px-1.5 py-0.2 rounded border border-[#CBDCEE]">
                                      {sec.standardName || 'SBC'} {sec.number}
                                    </span>
                                    <span className="text-[8px] font-mono text-slate-400 uppercase font-semibold">{sec.category}</span>
                                  </div>
                                  <div className="font-bold text-slate-700 font-display text-[10px] truncate">{sec.title}</div>
                                  <p className="text-slate-500 text-[9px] leading-normal line-clamp-2 italic">"{sec.content}"</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Time and interactions (AI Only) - Formatted as DELIBERATE EXPERT-REVIEW PANEL */}
                      {!isUser && (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-[#E2E8F0] mt-3 gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
                              GENERATED: {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} UTC
                            </span>
                            {msg.modelUsed && (
                              <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded uppercase tracking-wide">
                                MODEL: {msg.modelUsed}
                              </span>
                            )}
                            {msg.isThinking && (
                              <span className="text-[9px] font-mono font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded flex items-center gap-1 animate-pulse">
                                <Brain className="w-2.5 h-2.5 text-amber-500" />
                                DEEP THINKING ACTIVE
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[9px] text-slate-400 font-mono font-bold uppercase tracking-wider mr-1">EXPERT AUDIT:</span>
                            <button
                              onClick={() => onRateResponse(msg.id, 'thumbs_up')}
                              className={`px-2.5 py-1 rounded border font-mono text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer ${
                                msg.feedback === 'thumbs_up' 
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm' 
                                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                              }`}
                              title="Verified as technically accurate"
                            >
                              <ThumbsUp className="w-3 h-3 text-emerald-600" />
                              <span>VERIFIED</span>
                            </button>
                            <button
                              onClick={() => {
                                onRateResponse(msg.id, 'thumbs_down');
                                setTeachingMessageId(msg.id);
                              }}
                              className={`px-2.5 py-1 rounded border font-mono text-[10px] font-bold uppercase transition-all flex items-center gap-1 cursor-pointer ${
                                msg.feedback === 'thumbs_down' 
                                  ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-sm' 
                                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                              }`}
                              title="Flag references or calculations as inaccurate"
                            >
                              <ThumbsDown className="w-3 h-3 text-rose-500" />
                              <span>FLAG ERRATA</span>
                            </button>
                            <button
                              onClick={() => {
                                setTeachingMessageId(msg.id);
                              }}
                              className="px-2.5 py-1 bg-[#1B365D] hover:bg-[#2B6CB0] border border-[#1E3A5F] text-[#DCE6F1] hover:text-white rounded font-bold font-mono text-[10px] uppercase flex items-center gap-1 cursor-pointer transition-all"
                            >
                              <Brain className="w-3 h-3 text-[#4299E1]" />
                              <span>TEACH OVERRIDE</span>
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
                <div className="p-5 bg-emerald-50 border border-emerald-200 rounded shadow-xs space-y-4 animate-slideIn">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Brain className="w-4 h-4 text-emerald-600 animate-pulse" />
                      <h5 className="text-xs font-bold text-emerald-900 font-mono uppercase tracking-wider">REGISTER EXTRAPOLATED MANDATE OVERRIDE</h5>
                    </div>
                    <button 
                      onClick={() => setTeachingMessageId(null)}
                      className="text-[10px] text-slate-500 hover:text-slate-800 font-bold font-mono px-2 py-0.5 rounded border border-slate-200 bg-white cursor-pointer"
                    >
                      CANCEL
                    </button>
                  </div>

                  {teachSuccessMsg ? (
                    <div className="p-3 bg-emerald-100 border border-emerald-300 rounded text-emerald-900 text-xs flex items-center gap-2 font-mono font-bold uppercase">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      CUSTOM MANDATE RULE ENFORCED ON CONTEXT AGENT.
                    </div>
                  ) : (
                    <form onSubmit={handleTeachSubmit} className="space-y-3 font-mono">
                      <p className="text-[10px] text-emerald-800 leading-relaxed">
                        Specify an overrides directive or correct a calculation error. Future inquiries matching this context will prioritize this rule over standard baseline specifications.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[9px] font-bold text-emerald-800 uppercase block mb-1">MUNICIPAL TOPIC CODE</label>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g., SBC 801 Section 10 exit widths"
                            value={teachTopic}
                            onChange={(e) => setTeachTopic(e.target.value)}
                            className="w-full text-xs p-2 border border-emerald-300 rounded bg-white text-emerald-950 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-emerald-800 uppercase block mb-1">AUDIT OVERRIDE SPECIFICATION</label>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g., Min egress corridor is 1200mm, overriding standard 1100mm"
                            value={teachCorrection}
                            onChange={(e) => setTeachCorrection(e.target.value)}
                            className="w-full text-xs p-2 border border-emerald-300 rounded bg-white text-emerald-950 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end pt-1">
                        <button 
                          type="submit"
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold uppercase cursor-pointer"
                        >
                          ENFORCE RULE
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Typing indicator */}
              {isQuerying && (
                <div className="flex justify-start">
                  <div className="bg-white border border-[#CBDCEE] rounded p-5 shadow-inner w-full max-w-lg space-y-3 bg-tech-grid">
                    <div className="flex items-center gap-3">
                      <RefreshCw className="w-4 h-4 text-[#2B6CB0] animate-spin" />
                      <span className="text-xs font-mono uppercase text-[#1B365D] font-bold tracking-wider animate-pulse">
                        CROSS-REFERENCING STANDARDS DATABASE...
                      </span>
                    </div>
                    <div className="space-y-1 pl-7 text-[10px] text-slate-500 font-mono">
                      <p>• Scanning SBC/NFPA structural vectors & egress constraints...</p>
                      <p>• Reviewing active adaptive override memory cash blocks...</p>
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* AI Control Configuration Panel */}
        <div className="px-4 py-2.5 bg-slate-100 border-t border-slate-200 flex flex-wrap gap-4 items-center justify-between text-xs font-mono">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">ASSISTANT ROLE:</span>
            <div className="flex bg-slate-200 p-0.5 rounded-lg border border-slate-300">
              {(['auditor', 'mep', 'fire', 'sbc'] as const).map((role) => {
                const label = role === 'auditor' ? 'Lead Auditor' : role === 'mep' ? 'MEP Spec' : role === 'fire' ? 'Fire safe' : 'SBC Officer';
                const active = assistantRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleRoleChange(role)}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all cursor-pointer ${
                      active 
                        ? 'bg-[#1B365D] text-white shadow-xs' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded border border-slate-200 shadow-3xs">
                <Cpu className="w-3.5 h-3.5 text-[#2B6CB0]" />
                <span className="text-[9px] font-bold text-slate-600 uppercase">MODEL:</span>
                <span className="text-[9px] font-bold text-slate-800 uppercase bg-[#E8EFF7] px-1.5 py-0.5 rounded">
                  {selectedImage ? 'gemini-3.1-pro-preview (visual)' : modelMode === 'lite' ? 'gemini-3.1-flash-lite' : modelMode === 'pro' ? 'gemini-3.1-pro-preview' : 'gemini-3.5-flash'}
                </span>
              </div>

              {/* High Thinking Toggle (only for pro/thinking model) */}
              {modelMode === 'pro' && !selectedImage && (
                <label className="flex items-center gap-1.5 cursor-pointer bg-amber-50 text-amber-900 px-2.5 py-1 rounded border border-amber-300">
                  <input
                    type="checkbox"
                    checked={enableThinking}
                    onChange={(e) => setEnableThinking(e.target.checked)}
                    className="rounded border-amber-400 text-amber-600 focus:ring-amber-500 w-3 h-3 cursor-pointer"
                  />
                  <Brain className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                  <span className="text-[9px] font-bold uppercase">HIGH THINKING</span>
                </label>
              )}

              {/* Google Search Grounding Toggle */}
              <label className="flex items-center gap-1.5 cursor-pointer bg-blue-50 text-blue-900 px-2.5 py-1 rounded border border-blue-200 hover:bg-blue-100 transition-colors shadow-3xs">
                <input
                  type="checkbox"
                  checked={enableSearch}
                  onChange={(e) => setEnableSearch(e.target.checked)}
                  className="rounded border-blue-400 text-blue-600 focus:ring-blue-500 w-3 h-3 cursor-pointer"
                />
                <Globe className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-[9px] font-bold uppercase">SEARCH GROUNDING</span>
              </label>
            </div>
          </div>
        </div>

        {/* Input Prompt bar */}
        <div className="p-4 bg-white border-t border-[#CBDCEE] flex-shrink-0">
          {imagePreviewUrl && (
            <div className="max-w-3xl mx-auto mb-3 flex items-center gap-2 bg-slate-100 p-2 rounded-lg border border-slate-200 shadow-3xs">
              <div className="relative w-12 h-12 rounded border border-slate-300 overflow-hidden bg-slate-200 flex-shrink-0">
                <img src={imagePreviewUrl} alt="Upload Thumbnail" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-slate-700 truncate font-mono">ATTACHED AUDIT VISUAL</p>
                <p className="text-[9px] text-slate-500 font-mono">Will be analyzed using advanced gemini-3.1-pro-preview image understanding.</p>
              </div>
              <button
                type="button"
                onClick={handleRemoveImage}
                className="p-1 rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <form onSubmit={handleSend} className="max-w-3xl mx-auto flex gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`p-2.5 rounded border transition-all flex items-center justify-center cursor-pointer ${
                imagePreviewUrl 
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-600 shadow-sm' 
                  : 'bg-slate-50 border-slate-300 text-slate-500 hover:bg-slate-100 hover:text-slate-700 shadow-3xs'
              }`}
              title="Upload photo / diagram to analyze"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              className="hidden"
            />

            <input
              type="text"
              id="prompt-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Query building code specifications, egress limitations, plumbing loads..."
              className="flex-1 border border-slate-300 bg-slate-50 focus:bg-white rounded px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#2B6CB0] focus:border-[#2B6CB0] transition-all font-sans font-medium"
            />
            <button
              type="submit"
              id="send-btn"
              disabled={(!inputText.trim() && !selectedImage) || isQuerying}
              className={`p-2.5 rounded text-white font-mono font-bold text-xs uppercase transition-all flex items-center justify-center cursor-pointer px-4 gap-1.5 ${
                (inputText.trim() || selectedImage) && !isQuerying 
                  ? 'bg-[#1B365D] hover:bg-[#2B6CB0] shadow-sm' 
                  : 'bg-slate-300 cursor-not-allowed text-slate-500'
              }`}
            >
              <span className="hidden sm:inline">SEND INQUIRY</span>
              <Send className="w-3.5 h-3.5" />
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
        className={`fixed lg:static inset-y-0 right-0 z-40 bg-[#EDF2F7] overflow-y-auto flex flex-col transition-all duration-300 border-[#CBDCEE] ${
          rightPanelOpen 
            ? 'translate-x-0 w-80 p-5 opacity-100 border-l' 
            : 'translate-x-full lg:translate-x-0 lg:w-0 lg:p-0 lg:opacity-0 lg:border-l-0 overflow-hidden'
        }`}
      >
        <div className="min-w-[280px] flex flex-col gap-5 flex-1 font-mono">
          <div className="flex items-center justify-between pb-3 border-b border-[#CBDCEE]">
            <div>
              <h4 className="text-[10px] font-bold text-[#1B365D] uppercase tracking-wider">CONTEXT MONITOR PANEL</h4>
              <p className="text-[9px] text-slate-500 mt-0.5">Real-time compilation of references matched in this active loop.</p>
            </div>
            <button
              onClick={() => setRightPanelOpen(false)}
              className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-[#CBDCEE]/40 transition-colors cursor-pointer"
              title="Hide Info"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Section 1: Applied Learned Memories */}
          <div className="bg-white p-4 rounded border border-[#CBDCEE] space-y-3 shadow-3xs">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-50 rounded text-emerald-700 border border-emerald-100">
                <Brain className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] font-bold text-[#1B365D] uppercase tracking-wider">LEARNED MANDATES</span>
            </div>

            {matchedMemories.length > 0 ? (
              <div className="space-y-2">
                {matchedMemories.map((mem) => (
                  <div key={mem.id} className="p-2.5 bg-emerald-50/40 border border-emerald-100 rounded text-[10px] leading-relaxed">
                    <div className="font-bold text-emerald-900 mb-0.5">[{mem.topic}]</div>
                    <p className="italic text-slate-600 font-sans">"Override: {mem.correction}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[9px] text-slate-400 italic font-sans leading-relaxed">
                No active custom overrides matched during the last query vector. The assistant is reading pure baseline codes.
              </p>
            )}
          </div>

          {/* Section 2: Referenced Building Codes */}
          <div className="bg-white p-4 rounded border border-[#CBDCEE] space-y-3 flex-1 flex flex-col shadow-3xs">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-[#E8EFF7] rounded text-[#1B365D] border border-[#CBDCEE]">
                <BookOpen className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] font-bold text-[#1B365D] uppercase tracking-wider">RETRIEVED VECTOR NODES</span>
            </div>

            {matchedCodes.length > 0 ? (
              <div className="space-y-2.5 overflow-y-auto max-h-[350px] flex-1 pr-1">
                {matchedCodes.map((sec) => (
                  <div key={sec.id} className="p-2.5 bg-[#F8FAFC] border border-[#CBDCEE] hover:border-[#2B6CB0]/30 transition-all rounded text-[10px] space-y-1">
                    <div className="font-bold text-[#1B365D] flex justify-between">
                      <span>{sec.number}</span>
                      <span className="text-[8px] text-slate-400 font-normal uppercase tracking-wider">{sec.category}</span>
                    </div>
                    <div className="font-bold text-slate-700 leading-tight font-sans text-[10px]">{sec.title}</div>
                    <p className="text-slate-500 font-sans text-[9px] leading-relaxed italic">"{sec.content}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[9px] text-slate-400 italic font-sans flex-1 flex items-center justify-center text-center leading-relaxed">
                No code records currently indexed in chat history context. Submit a query to automatically fetch the closest standard specifications.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
