import React, { useState } from 'react';
import { CodeStandard, CodeSection, LearnedMemory } from '../types';
import { Search, Plus, Filter, BookOpen, AlertCircle, Sparkles, Check, CheckCircle, Menu, FileText, UploadCloud, Loader2, AlertTriangle, Brain, CheckSquare, RefreshCw, X } from 'lucide-react';

interface BrowseCodesProps {
  standards: CodeStandard[];
  addCustomSection: (section: Omit<CodeSection, 'id'>, standardDetails: { name: string; fullName: string; description: string; category: any }) => void;
  onAddMemory?: (memory: Omit<LearnedMemory, 'id' | 'createdAt' | 'useCount'>) => void;
  onToggleSidebar?: () => void;
}

export default function BrowseCodes({ standards, addCustomSection, onAddMemory, onToggleSidebar }: BrowseCodesProps) {
  // Navigation & Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStandardId, setSelectedStandardId] = useState<string>('All');

  // Admin PDF Upload State
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState<string[]>([]);
  const [analysisError, setAnalysisError] = useState<{ message: string; details?: string; isConfigError?: boolean } | null>(null);
  const [analysisResult, setAnalysisResult] = useState<{
    standardName: string;
    standardFullName: string;
    standardCategory: string;
    sectionsCount: number;
    memoriesCount: number;
    sections: any[];
    memories: any[];
  } | null>(null);

  // Categories list
  const categories = ['All', 'Structural', 'Fire Safety', 'Plumbing', 'Electrical', 'Mechanical', 'General'];

  // Flattened sections for searching and filtering
  const allSections: CodeSection[] = [];
  standards.forEach(std => {
    std.sections.forEach(sec => {
      allSections.push({
        ...sec,
        standardName: std.name, // Keep synced
      });
    });
  });

  // Filter sections
  const filteredSections = allSections.filter(sec => {
    const matchesSearch = 
      sec.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sec.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sec.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sec.keywords.some(k => k.toLowerCase().includes(searchTerm.toLowerCase())) ||
      sec.standardName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || sec.category === selectedCategory;
    const matchesStandard = selectedStandardId === 'All' || sec.standardId === selectedStandardId;

    return matchesSearch && matchesCategory && matchesStandard;
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setAnalysisError({
          message: "Invalid file type",
          details: "Only PDF documents (.pdf) are supported for code parsing."
        });
        return;
      }
      setSelectedFile(file);
      setAnalysisError(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setAnalysisError({
          message: "Invalid file type",
          details: "Only PDF documents (.pdf) are supported for code parsing."
        });
        return;
      }
      setSelectedFile(file);
      setAnalysisError(null);
    }
  };

  const handleUploadPDF = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisResult(null);
    setAnalysisProgress(["Reading PDF document data..."]);

    try {
      // 1. Convert to Base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const resultStr = reader.result as string;
          const base64 = resultStr.split(',')[1];
          resolve(base64);
        };
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(selectedFile);
      });

      // Update progress
      setAnalysisProgress(prev => [...prev, "Transmitting file to Gemini 3.5 Flash..."]);

      // 2. Upload to backend
      const response = await fetch("/api/parse-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pdfBase64: base64Data,
          fileName: selectedFile.name
        })
      });

      const responseText = await response.text();
      let data: any;
      try {
        data = JSON.parse(responseText);
      } catch (jsonErr) {
        console.error("Failed to parse response JSON. Response text sample:", responseText.slice(0, 300));
        throw {
          error: "Payload or Server Constraint",
          details: "The server returned an HTML/non-JSON response. This usually indicates that the uploaded PDF file is too large (exceeding proxy/network transfer limits) or that the server encountered a transient error. Please try uploading a smaller PDF file (ideally under 5MB) or try again."
        };
      }

      if (!response.ok) {
        throw data || { error: "Server returned error status " + response.status };
      }

      setAnalysisProgress(prev => [...prev, "AI model interpreting building code clauses..."]);

      setAnalysisProgress(prev => [...prev, "Generating search index and semantic keywords..."]);

      // 3. Register standard and sections
      if (data.sections && data.sections.length > 0) {
        const standardDetails = {
          name: data.standardName,
          fullName: data.standardFullName,
          description: data.standardDescription || `Custom standard group parsed from ${selectedFile.name}`,
          category: data.standardCategory || "General"
        };

        // Add each section
        data.sections.forEach((sec: any) => {
          addCustomSection({
            standardId: data.standardName.toLowerCase().replace(/\s+/g, '-'),
            standardName: data.standardName,
            number: sec.number,
            title: sec.title,
            content: sec.content,
            keywords: sec.keywords || [sec.title.toLowerCase()],
            category: sec.category || data.standardCategory || "General"
          }, standardDetails);
        });
      }

      // 4. Register memory overrides
      let memoriesAdded = 0;
      if (data.suggestedMemories && data.suggestedMemories.length > 0 && onAddMemory) {
        data.suggestedMemories.forEach((mem: any) => {
          onAddMemory({
            topic: mem.topic,
            contextQuery: mem.contextQuery,
            correction: mem.correction,
            enabled: true,
            sourceQuestion: `Automatically extracted from PDF amendment (${selectedFile.name})`
          });
          memoriesAdded++;
        });
      }

      setAnalysisProgress(prev => [...prev, "Synchronizing with memory bank..."]);

      // Set successful analysis results
      setAnalysisResult({
        standardName: data.standardName,
        standardFullName: data.standardFullName,
        standardCategory: data.standardCategory,
        sectionsCount: data.sections ? data.sections.length : 0,
        memoriesCount: memoriesAdded,
        sections: data.sections || [],
        memories: data.suggestedMemories || []
      });

      // Clear file selection
      setSelectedFile(null);

    } catch (err: any) {
      console.error("PDF Parsing error:", err);
      setAnalysisError({
        message: err.error || "Failed to process PDF file.",
        details: err.details || "An unexpected error occurred during document parsing. Ensure your GEMINI_API_KEY is configured in the AI Studio Settings menu and that the file is a valid PDF.",
        isConfigError: !!err.isConfigError
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#F4F7FA] bg-tech-grid">
      {/* View Header */}
      <header className="bg-white border-b border-[#D0D9E5] px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="p-2 -ml-2 rounded text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer lg:hidden"
              title="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-[#1B365D] leading-tight flex items-center gap-2">
              ENGINEERING STANDARDS REGISTRY
              <span className="text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded uppercase font-semibold">
                DB-SYNCED
              </span>
            </h2>
            <p className="text-[10px] sm:text-xs text-slate-500 font-mono uppercase tracking-wider">Browse, cross-reference, and ingest standard specifications for AI evaluation.</p>
          </div>
        </div>
        <button
          id="toggle-add-form-btn"
          onClick={() => {
            setShowAddForm(!showAddForm);
          }}
          className="flex items-center gap-1.5 sm:gap-2 bg-[#1B365D] hover:bg-[#2B6CB0] border border-[#1E3A5F] text-white px-3 sm:px-4 py-2 rounded text-xs font-mono font-bold uppercase transition-all shadow-sm cursor-pointer whitespace-nowrap"
        >
          <span className="hidden xs:inline">{showAddForm ? 'BROWSE SPECIFICATIONS' : 'INGEST CODES (PDF)'}</span>
          <span className="xs:hidden">{showAddForm ? 'BROWSE' : 'INGEST'}</span>
          {!showAddForm && <Plus className="w-4 h-4 text-[#4299E1]" />}
        </button>
      </header>

      {/* Main Panel */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-4 sm:py-6">
        {showAddForm ? (
          /* ADMIN PDF AUTO-INGESTION */
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white rounded border border-[#CBDCEE] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#CBDCEE] bg-[#F8FAFC] flex items-center justify-between font-mono">
                <div>
                  <h3 className="text-sm font-bold text-[#1B365D] flex items-center gap-2 uppercase">
                    <Brain className="w-4 h-4 text-[#2B6CB0]" />
                    <span>Multi-Modal PDF Ingest Terminal</span>
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-1">Upload municipal guidelines or SBC amendments in PDF format. Gemini parses and index structures dynamically.</p>
                </div>
                <span className="bg-[#E8EFF7] text-[#1B365D] border border-[#CBDCEE] text-[9px] font-bold uppercase px-2 py-1 rounded">
                  AUTH CONTRIBUTOR ACTIVE
                </span>
              </div>

              <div className="p-6 space-y-6">
                {/* Policy Warning banner */}
                <div className="bg-[#F8FAFC] p-4 rounded border border-[#CBDCEE] text-xs leading-relaxed flex gap-3">
                  <AlertCircle className="w-5 h-5 text-[#2B6CB0] flex-shrink-0" />
                  <div>
                    <strong className="font-mono text-[11px] font-bold text-[#1B365D] block mb-0.5 uppercase">MANUAL COMPONENT ENTRY RESTRICTED</strong>
                    <span className="text-slate-600 font-sans text-[11px]">
                      Manual text entries have been disabled to secure integrity. Multi-modal PDF ingestion automatically establishes parent standards, parses section metrics, and programs learned override directives.
                    </span>
                  </div>
                </div>

                {!isAnalyzing && !analysisResult && (
                  /* Drag and Drop Zone */
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('pdf-file-input')?.click()}
                    className={`border-2 border-dashed rounded p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-4 ${
                      isDragOver 
                        ? 'border-[#2B6CB0] bg-[#E8EFF7]/40 shadow-inner' 
                        : 'border-[#CBDCEE] hover:border-[#2B6CB0] bg-slate-50/50 hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <input
                      id="pdf-file-input"
                      type="file"
                      accept="application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <UploadCloud className={`w-12 h-12 transition-transform ${isDragOver ? 'scale-110 text-[#2B6CB0]' : 'text-slate-400'}`} />
                    <div className="font-mono">
                      <p className="text-xs font-bold text-[#1B365D]">
                        DRAG & DROP BUILDING STANDARDS PDF HERE, OR <span className="text-[#2B6CB0] underline">BROWSE LOCAL DISK</span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1.5 uppercase font-medium">
                        Supports SBC, NFPA guidelines, IPC amendments up to 15MB
                      </p>
                    </div>
                  </div>
                )}

                {/* Selected File Card */}
                {selectedFile && !isAnalyzing && !analysisResult && (
                  <div className="bg-[#F8FAFC] p-4 rounded border border-[#CBDCEE] flex items-center justify-between animate-fadeIn">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-rose-50 text-rose-600 border border-rose-200 rounded">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div className="font-mono text-left">
                        <p className="text-xs font-bold text-[#1B365D] truncate max-w-md">
                          {selectedFile.name}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • PDF DRAWINGS/DOCS
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-200/50 rounded cursor-pointer transition-colors"
                      title="Remove file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Error Display */}
                {analysisError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-5 rounded space-y-3 animate-fadeIn font-mono">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold uppercase">Ingestion Fault Registered</h4>
                        <p className="text-[10px] text-rose-700/90 mt-1 leading-relaxed">
                          {analysisError.details}
                        </p>
                      </div>
                    </div>
                    {analysisError.isConfigError && (
                      <div className="bg-white/80 border border-rose-200 p-3 rounded text-[10px] text-rose-900 leading-relaxed font-sans mt-2">
                        <span className="font-bold font-mono block mb-1 text-rose-950">RECOVERY PROCEDURES:</span>
                        Please coordinate with administrators to ensure that the server's <code>GEMINI_API_KEY</code> environment variable is successfully declared under the AI Studio settings menu. This system requires model permissions to compile PDF structures.
                      </div>
                    )}
                  </div>
                )}

                {/* AI Analysis Progress Indicator */}
                {isAnalyzing && (
                  <div className="bg-[#F8FAFC] p-6 rounded border border-[#CBDCEE] space-y-4 text-center animate-fadeIn font-mono">
                    <Loader2 className="w-8 h-8 text-[#2B6CB0] animate-spin mx-auto" />
                    <div>
                      <h4 className="text-xs font-bold text-[#1B365D] uppercase tracking-wider">GEMINI MULTI-MODAL SYNTHESIZER ONLINE</h4>
                      <p className="text-[9px] text-slate-400 mt-1 uppercase font-semibold">Do not sever current socket or refresh active frame</p>
                    </div>

                    <div className="max-w-md mx-auto bg-white rounded border border-[#CBDCEE] p-4 text-left space-y-2 divide-y divide-[#CBDCEE]/60 text-[10px] text-slate-500">
                      {analysisProgress.map((prog, idx) => (
                        <div key={idx} className="pt-2 first:pt-0 flex items-center gap-2 text-slate-600 font-sans">
                          <CheckSquare className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{prog}</span>
                        </div>
                      ))}
                      <div className="pt-2 flex items-center gap-2 text-blue-600 font-bold animate-pulse">
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        <span>Compiling vector clusters with Gemini...</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Parsing Results Summary */}
                {analysisResult && (
                  <div className="space-y-6 animate-fadeIn font-mono">
                    <div className="bg-emerald-50 border border-emerald-200 p-6 rounded text-center space-y-3">
                      <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
                      <div>
                        <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-widest">INGESTION MATRIX COMPLETED</h4>
                        <p className="text-[11px] text-emerald-700 mt-1 font-sans">
                          Building standard document parsed, tokenized, and committed to local search trees.
                        </p>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-[#F8FAFC] border border-[#CBDCEE] p-4 rounded">
                        <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 block">STANDARD REGISTRY PREFIX</span>
                        <span className="font-mono text-xs font-extrabold text-[#1B365D] mt-1 block">{analysisResult.standardName}</span>
                        <span className="text-[9px] text-slate-500 truncate block mt-0.5">{analysisResult.standardFullName}</span>
                      </div>
                      <div className="bg-[#F8FAFC] border border-[#CBDCEE] p-4 rounded">
                        <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 block">COMMITMENT CLASSIFICATION</span>
                        <span className="font-sans text-xs font-bold text-slate-800 mt-1 block">{analysisResult.standardCategory}</span>
                        <span className="text-[9px] text-slate-500 block mt-0.5">Assigned Core Node root</span>
                      </div>
                    </div>

                    {/* Integrated list breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      <div className="space-y-3">
                        <h5 className="text-[10px] uppercase tracking-wider font-extrabold text-[#1B365D] flex items-center gap-1.5 border-b border-[#CBDCEE] pb-1.5">
                          <BookOpen className="w-4 h-4 text-[#2B6CB0]" />
                          <span>REGISTERED SECTIONS ({analysisResult.sectionsCount})</span>
                        </h5>
                        <div className="border border-[#CBDCEE] rounded max-h-48 overflow-y-auto bg-white divide-y divide-slate-100">
                          {analysisResult.sections.length > 0 ? (
                            analysisResult.sections.map((sec, idx) => (
                              <div key={idx} className="p-3 text-xs">
                                <span className="font-mono text-[9px] font-bold bg-[#E8EFF7] text-[#1B365D] px-1.5 py-0.5 rounded border border-[#CBDCEE] uppercase mr-2">{sec.number}</span>
                                <strong className="font-semibold text-slate-800">{sec.title}</strong>
                              </div>
                            ))
                          ) : (
                            <p className="p-4 text-[10px] text-slate-400 text-center">No standard sections extracted.</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h5 className="text-[10px] uppercase tracking-wider font-extrabold text-[#1B365D] flex items-center gap-1.5 border-b border-[#CBDCEE] pb-1.5">
                          <Brain className="w-4 h-4 text-emerald-500" />
                          <span>ADAPTIVE OVERRIDE BLOCKS ({analysisResult.memoriesCount})</span>
                        </h5>
                        <div className="border border-[#CBDCEE] rounded max-h-48 overflow-y-auto bg-white divide-y divide-slate-100">
                          {analysisResult.memories.length > 0 ? (
                            analysisResult.memories.map((mem, idx) => (
                              <div key={idx} className="p-3 text-xs space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">Override Active</span>
                                  <strong className="font-semibold text-slate-800">{mem.topic}</strong>
                                </div>
                                <p className="text-[10px] text-slate-500 italic font-sans">"Trigger: {mem.contextQuery}"</p>
                              </div>
                            ))
                          ) : (
                            <p className="p-4 text-[10px] text-slate-400 text-center">No priority overrides extracted.</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-[#CBDCEE]">
                      <button
                        type="button"
                        onClick={() => {
                          setAnalysisResult(null);
                          setSelectedFile(null);
                        }}
                        className="flex items-center gap-2 bg-[#1B365D] hover:bg-[#2B6CB0] text-white px-5 py-2 rounded text-xs font-bold uppercase cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>REGISTER ANOTHER COMPLIANCE PDF</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Ingestion Actions Footer */}
              {!isAnalyzing && !analysisResult && (
                <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#CBDCEE] flex justify-end gap-3 font-mono">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setSelectedFile(null);
                      setAnalysisError(null);
                    }}
                    className="px-4 py-2 border border-[#CBDCEE] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded uppercase transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!selectedFile}
                    onClick={handleUploadPDF}
                    className={`flex items-center gap-2 px-5 py-2 rounded text-xs font-bold uppercase shadow-sm transition-colors cursor-pointer ${
                      selectedFile 
                        ? 'bg-[#1B365D] hover:bg-[#2B6CB0] text-white border border-[#1E3A5F]' 
                        : 'bg-slate-150 text-slate-400 cursor-not-allowed border border-transparent'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-[#4299E1]" />
                    <span>Analyze & Commit Document</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* BROWSE AND SEARCH LIST */
          <div className="space-y-6">
            {/* Search Filter Bar */}
            <div className="bg-white p-4 rounded border border-[#CBDCEE] shadow-3xs flex flex-col md:flex-row gap-4 items-center font-mono">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Query registered code nodes, categories, keywords, identifiers..."
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 bg-slate-50 focus:bg-white rounded text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#2B6CB0] focus:border-[#2B6CB0] transition-all font-sans font-medium"
                />
              </div>

              <div className="flex flex-wrap gap-3 w-full md:w-auto flex-shrink-0">
                <div className="flex items-center gap-1 bg-[#F8FAFC] border border-[#CBDCEE] px-3 py-1.5 rounded">
                  <Filter className="w-3.5 h-3.5 text-[#2B6CB0]" />
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Group:</span>
                  <select
                    value={selectedStandardId}
                    onChange={(e) => setSelectedStandardId(e.target.value)}
                    className="bg-transparent border-none text-xs text-slate-700 font-bold focus:outline-none ml-1 cursor-pointer"
                  >
                    <option value="All">All Standards</option>
                    {standards.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1 bg-[#F8FAFC] border border-[#CBDCEE] px-3 py-1.5 rounded">
                  <Filter className="w-3.5 h-3.5 text-[#2B6CB0]" />
                  <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Category:</span>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-transparent border-none text-xs text-slate-700 font-bold focus:outline-none ml-1 cursor-pointer"
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Total Results Summary */}
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500">
              <span>
                FILTER RESULTS MATCHED: <strong className="text-slate-800 font-extrabold">{filteredSections.length} CODE CHIPS</strong> IN COMPILATION
              </span>
            </div>

            {/* Results Grid */}
            {filteredSections.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {filteredSections.map((sec) => (
                  <div
                    key={sec.id}
                    id={`section-card-${sec.id}`}
                    className="bg-white rounded border border-[#CBDCEE] shadow-2xs hover:border-[#2B6CB0]/40 hover:shadow-xs transition-all overflow-hidden"
                  >
                    {/* Header */}
                    <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#CBDCEE] flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold bg-[#E8EFF7] text-[#1B365D] px-2.5 py-1 rounded border border-[#CBDCEE] uppercase shrink-0">
                          {sec.number}
                        </span>
                        <h4 className="font-display font-bold text-sm text-[#1B365D] font-sans">
                          {sec.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2 text-[9px] tracking-wide font-bold">
                        {sec.author && (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 uppercase">
                            INGESTED BY {sec.author}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-[#EDF2F7] text-slate-600 uppercase border border-slate-200">
                          {sec.category}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#E8EFF7] text-[#1B365D] uppercase border border-[#CBDCEE]">
                          {sec.standardName}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <p className="text-xs text-slate-600 leading-relaxed font-sans whitespace-pre-wrap">
                        {sec.content}
                      </p>

                      {/* Keywords footer */}
                      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-1.5 items-center font-mono">
                        <span className="text-[9px] uppercase text-slate-400 font-bold mr-1">CROSS-REFERENCE TOKENS:</span>
                        {sec.keywords.map((kw, idx) => (
                          <span
                            key={idx}
                            className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded border border-slate-200/50"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-12 text-center rounded border border-[#CBDCEE] shadow-sm flex flex-col items-center justify-center gap-3 font-mono">
                <AlertCircle className="w-10 h-10 text-slate-400" />
                <h4 className="text-xs font-bold text-[#1B365D] uppercase">ZERO INDEX RECORDS MATCHED</h4>
                <p className="text-xs text-slate-500 max-w-md font-sans">Adjust search keywords, expand query filters, or load high-fidelity PDF manuals via the ingestion portal to index custom compliance regulations.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
