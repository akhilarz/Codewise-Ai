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

      if (!response.ok) {
        const errorData = await response.json();
        throw errorData;
      }

      setAnalysisProgress(prev => [...prev, "AI model interpreting building code clauses..."]);
      const data = await response.json();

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
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      {/* View Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="p-2 -ml-2 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              title="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 leading-tight">Engineering Standards Library</h2>
            <p className="text-2xs sm:text-xs text-slate-500">Browse, search, and register building codes used by the AI engine.</p>
          </div>
        </div>
        <button
          id="toggle-add-form-btn"
          onClick={() => {
            setShowAddForm(!showAddForm);
          }}
          className="flex items-center gap-1.5 sm:gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors shadow-sm cursor-pointer whitespace-nowrap"
        >
          <span className="hidden xs:inline">{showAddForm ? 'Browse Standards' : 'Add New Code'}</span>
          <span className="xs:hidden">{showAddForm ? 'Browse' : 'Add'}</span>
          {!showAddForm && <Plus className="w-4 h-4" />}
        </button>
      </header>

      {/* Main Panel */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-4 sm:py-6">
        {showAddForm ? (
          /* ADMIN PDF AUTO-INGESTION */
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <h3 className="text-md font-display font-bold text-slate-800 flex items-center gap-2">
                    <Brain className="w-5 h-5 text-blue-600" />
                    <span>Admin Auto-Ingestion: Add Code from PDF</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Upload building code documents, municipal amendments, or compliance exception prints in PDF format. Gemini will parse and index them automatically.</p>
                </div>
                <span className="bg-amber-100 text-amber-800 border border-amber-200 text-3xs font-mono font-bold uppercase px-2 py-1 rounded">
                  Admin Policy Enabled
                </span>
              </div>

              <div className="p-6 space-y-6">
                {/* Policy Warning banner */}
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs text-slate-600 leading-relaxed flex gap-3">
                  <AlertCircle className="w-5 h-5 text-slate-500 flex-shrink-0" />
                  <div>
                    <strong className="font-semibold text-slate-700 block mb-0.5">Automated PDF Parsing Active</strong>
                    Manual text-based entry has been deactivated in favor of multi-modal PDF parsing. Uploading a PDF will automatically register standard groups, build indexed code sections, and register custom self-learning memory overrides.
                  </div>
                </div>

                {!isAnalyzing && !analysisResult && (
                  /* Drag and Drop Zone */
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('pdf-file-input')?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-4 ${
                      isDragOver 
                        ? 'border-blue-500 bg-blue-50/40 shadow-sm' 
                        : 'border-slate-300 hover:border-slate-400 bg-slate-50/50 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      id="pdf-file-input"
                      type="file"
                      accept="application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <UploadCloud className={`w-12 h-12 transition-transform ${isDragOver ? 'scale-110 text-blue-600' : 'text-slate-400'}`} />
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        Drag and drop your building code PDF here, or <span className="text-blue-600 hover:underline">browse files</span>
                      </p>
                      <p className="text-3xs text-slate-400 mt-1.5 uppercase font-bold tracking-wide">
                        Supports SBC, NFPA, and local municipal mandates up to 15MB
                      </p>
                    </div>
                  </div>
                )}

                {/* Selected File Card */}
                {selectedFile && !isAnalyzing && !analysisResult && (
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex items-center justify-between animate-fadeIn">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-red-100 text-red-600 rounded-lg">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 font-mono truncate max-w-md">
                          {selectedFile.name}
                        </p>
                        <p className="text-3xs text-slate-400 font-mono">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • PDF Document
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-200/50 rounded-lg cursor-pointer transition-colors"
                      title="Remove file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Error Display */}
                {analysisError && (
                  <div className="bg-red-50 border border-red-200 text-red-800 p-5 rounded-lg space-y-3 animate-fadeIn">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold">{analysisError.message}</h4>
                        <p className="text-3xs text-red-700/90 mt-1 leading-relaxed">
                          {analysisError.details}
                        </p>
                      </div>
                    </div>
                    {analysisError.isConfigError && (
                      <div className="bg-white/80 border border-red-100 p-3 rounded-md text-3xs text-red-800 leading-relaxed font-sans mt-2">
                        <span className="font-bold block mb-1">How to configure Secrets in AI Studio:</span>
                        1. Click on the <strong>Settings</strong> cog icon at the top right of your screen. <br />
                        2. Under <strong>API Keys / Secrets</strong>, click on "Add Secret". <br />
                        3. Add a key named <code>GEMINI_API_KEY</code> with your Google AI Studio API Key as the value. <br />
                        4. Save changes. The system will load the credentials automatically!
                      </div>
                    )}
                  </div>
                )}

                {/* AI Analysis Progress Indicator */}
                {isAnalyzing && (
                  <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-4 text-center animate-fadeIn">
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Gemini Multi-Modal Comprehension Engine Active</h4>
                      <p className="text-3xs text-slate-400 mt-1 uppercase font-bold tracking-wider">Do not close this tab or reload the application</p>
                    </div>

                    <div className="max-w-md mx-auto bg-white rounded-lg border border-slate-200 p-4 text-left space-y-2 divide-y divide-slate-100 font-mono text-3xs text-slate-500">
                      {analysisProgress.map((prog, idx) => (
                        <div key={idx} className="pt-2 first:pt-0 flex items-center gap-2 text-slate-600">
                          <CheckSquare className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{prog}</span>
                        </div>
                      ))}
                      <div className="pt-2 flex items-center gap-2 text-blue-600 font-bold animate-pulse">
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        <span>Processing with Gemini 3.5-Flash model...</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Parsing Results Summary */}
                {analysisResult && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-xl text-center space-y-3">
                      <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
                      <div>
                        <h4 className="text-sm font-bold text-emerald-900">PDF Ingestion Completed Successfully!</h4>
                        <p className="text-xs text-emerald-700/90 mt-1">
                          The document was successfully parsed, categorized, and integrated.
                        </p>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg">
                        <span className="text-3xs uppercase font-bold tracking-wider text-slate-400 block">Standard Prefix Registered</span>
                        <span className="font-mono text-xs font-extrabold text-blue-700 mt-1 block">{analysisResult.standardName}</span>
                        <span className="text-3xs text-slate-500 font-medium truncate block mt-0.5">{analysisResult.standardFullName}</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg">
                        <span className="text-3xs uppercase font-bold tracking-wider text-slate-400 block">Engineering Category</span>
                        <span className="font-sans text-xs font-bold text-slate-800 mt-1 block">{analysisResult.standardCategory}</span>
                        <span className="text-3xs text-slate-500 font-medium block mt-0.5">Standards Hierarchy Root</span>
                      </div>
                    </div>

                    {/* Integrated list breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      <div className="space-y-3">
                        <h5 className="text-2xs uppercase tracking-wider font-extrabold text-slate-500 flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 text-blue-500" />
                          <span>Registered Code Sections ({analysisResult.sectionsCount})</span>
                        </h5>
                        <div className="border border-slate-200 rounded-lg max-h-48 overflow-y-auto bg-white divide-y divide-slate-100">
                          {analysisResult.sections.length > 0 ? (
                            analysisResult.sections.map((sec, idx) => (
                              <div key={idx} className="p-3 text-xs">
                                <span className="font-mono text-3xs font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200/50 uppercase mr-2">{sec.number}</span>
                                <strong className="font-semibold text-slate-800">{sec.title}</strong>
                              </div>
                            ))
                          ) : (
                            <p className="p-4 text-3xs text-slate-400 font-mono text-center">No standard sections extracted.</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h5 className="text-2xs uppercase tracking-wider font-extrabold text-slate-500 flex items-center gap-1.5">
                          <Brain className="w-4 h-4 text-emerald-500" />
                          <span>Adaptive Override Rules ({analysisResult.memoriesCount})</span>
                        </h5>
                        <div className="border border-slate-200 rounded-lg max-h-48 overflow-y-auto bg-white divide-y divide-slate-100">
                          {analysisResult.memories.length > 0 ? (
                            analysisResult.memories.map((mem, idx) => (
                              <div key={idx} className="p-3 text-xs space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-3xs px-1.5 py-0.2 rounded font-bold uppercase">Priority Override</span>
                                  <strong className="font-semibold text-slate-800">{mem.topic}</strong>
                                </div>
                                <p className="text-3xs text-slate-500 italic">"Trigger context: {mem.contextQuery}"</p>
                              </div>
                            ))
                          ) : (
                            <p className="p-4 text-3xs text-slate-400 font-mono text-center">No priority overrides extracted.</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setAnalysisResult(null);
                          setSelectedFile(null);
                        }}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Register Another Document</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Ingestion Actions Footer */}
              {!isAnalyzing && !analysisResult && (
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setSelectedFile(null);
                      setAnalysisError(null);
                    }}
                    className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!selectedFile}
                    onClick={handleUploadPDF}
                    className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold shadow-sm transition-colors cursor-pointer ${
                      selectedFile 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Analyze and Ingest Document</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* BROWSE AND SEARCH LIST */
          <div className="space-y-6">
            {/* Search Filter Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search code sections, keywords, standard numbers (e.g., 'SBC 801 Section 10', 'corridor width')..."
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 bg-slate-50/50 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>

              <div className="flex gap-3 w-full md:w-auto flex-shrink-0">
                <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-3xs text-slate-500 uppercase font-bold tracking-wider">Group:</span>
                  <select
                    value={selectedStandardId}
                    onChange={(e) => setSelectedStandardId(e.target.value)}
                    className="bg-transparent border-none text-xs text-slate-700 font-semibold focus:outline-none ml-1 cursor-pointer"
                  >
                    <option value="All">All Standards</option>
                    {standards.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-3xs text-slate-500 uppercase font-bold tracking-wider">Category:</span>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-transparent border-none text-xs text-slate-700 font-semibold focus:outline-none ml-1 cursor-pointer"
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Total Results Summary */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">
                Showing <strong className="text-slate-800">{filteredSections.length}</strong> sections of <strong className="text-slate-800">{allSections.length}</strong> total registered building codes
              </span>
            </div>

            {/* Results Grid */}
            {filteredSections.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {filteredSections.map((sec) => (
                  <div
                    key={sec.id}
                    id={`section-card-${sec.id}`}
                    className="bg-white rounded-xl border border-slate-200 shadow-sm hover:border-slate-300 transition-all overflow-hidden"
                  >
                    {/* Header */}
                    <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded border border-blue-100 uppercase">
                          {sec.number}
                        </span>
                        <h4 className="font-display font-bold text-sm text-slate-800">
                          {sec.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2">
                        {sec.author && (
                          <span className="text-3xs font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-100">
                            By {sec.author}
                          </span>
                        )}
                        <span className="text-3xs font-mono px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 uppercase font-semibold">
                          {sec.category}
                        </span>
                        <span className="text-3xs font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase font-medium">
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
                      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-1.5 items-center">
                        <span className="text-3xs uppercase font-mono text-slate-400 font-bold mr-1">Keywords:</span>
                        {sec.keywords.map((kw, idx) => (
                          <span
                            key={idx}
                            className="text-3xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded border border-slate-200/50"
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
              <div className="bg-white p-12 text-center rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center gap-3">
                <AlertCircle className="w-10 h-10 text-slate-400" />
                <h4 className="font-display font-bold text-slate-800">No matching building code sections found</h4>
                <p className="text-xs text-slate-500 max-w-md">Try modifying your filters, clearing the search query, or add a custom code section yourself to expand the knowledge base.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
