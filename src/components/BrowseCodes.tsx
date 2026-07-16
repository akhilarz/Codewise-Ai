import React, { useState } from 'react';
import { CodeStandard, CodeSection } from '../types';
import { Search, Plus, Filter, BookOpen, AlertCircle, Sparkles, Check, CheckCircle, Menu } from 'lucide-react';

interface BrowseCodesProps {
  standards: CodeStandard[];
  addCustomSection: (section: Omit<CodeSection, 'id'>, standardDetails: { name: string; fullName: string; description: string; category: any }) => void;
  onToggleSidebar?: () => void;
}

export default function BrowseCodes({ standards, addCustomSection, onToggleSidebar }: BrowseCodesProps) {
  // Navigation & Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStandardId, setSelectedStandardId] = useState<string>('All');

  // Form State for Adding Custom Code Section
  const [showAddForm, setShowAddForm] = useState(false);
  const [formStandardType, setFormStandardType] = useState<'existing' | 'new'>('existing');
  const [selectedExistingStandardId, setSelectedExistingStandardId] = useState('');
  const [newStandardName, setNewStandardName] = useState('');
  const [newStandardFullName, setNewStandardFullName] = useState('');
  const [newStandardDesc, setNewStandardDesc] = useState('');
  const [newStandardCat, setNewStandardCat] = useState<'Structural' | 'Fire Safety' | 'Plumbing' | 'Electrical' | 'Mechanical' | 'General'>('General');

  const [sectionNumber, setSectionNumber] = useState('');
  const [sectionTitle, setSectionTitle] = useState('');
  const [sectionContent, setSectionContent] = useState('');
  const [sectionCategory, setSectionCategory] = useState<'Structural' | 'Fire Safety' | 'Plumbing' | 'Electrical' | 'Mechanical' | 'General'>('General');
  const [sectionKeywords, setSectionKeywords] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sectionNumber || !sectionTitle || !sectionContent) return;

    let targetStandardName = '';
    let targetStandardFullName = '';
    let targetStandardDesc = '';
    let targetStandardCat: any = 'General';

    if (formStandardType === 'existing') {
      const existing = standards.find(s => s.id === selectedExistingStandardId);
      if (existing) {
        targetStandardName = existing.name;
        targetStandardFullName = existing.fullName;
        targetStandardDesc = existing.description;
        targetStandardCat = existing.category;
      } else {
        // Fallback
        const first = standards[0];
        targetStandardName = first.name;
        targetStandardFullName = first.fullName;
        targetStandardDesc = first.description;
        targetStandardCat = first.category;
      }
    } else {
      if (!newStandardName) return;
      targetStandardName = newStandardName;
      targetStandardFullName = newStandardFullName || newStandardName;
      targetStandardDesc = newStandardDesc || `Custom user added standards for ${newStandardName}`;
      targetStandardCat = newStandardCat;
    }

    const keywordsArray = sectionKeywords
      .split(',')
      .map(k => k.trim())
      .filter(k => k.length > 0);

    addCustomSection({
      standardId: formStandardType === 'existing' ? selectedExistingStandardId : newStandardName.toLowerCase().replace(/\s+/g, '-'),
      standardName: targetStandardName,
      number: sectionNumber,
      title: sectionTitle,
      content: sectionContent,
      keywords: keywordsArray.length > 0 ? keywordsArray : [sectionTitle.toLowerCase()],
      category: sectionCategory
    }, {
      name: targetStandardName,
      fullName: targetStandardFullName,
      description: targetStandardDesc,
      category: targetStandardCat
    });

    // Reset Form
    setSectionNumber('');
    setSectionTitle('');
    setSectionContent('');
    setSectionKeywords('');
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 4000);
  };

  // Set default selected standard in form
  React.useEffect(() => {
    if (standards.length > 0 && !selectedExistingStandardId) {
      setSelectedExistingStandardId(standards[0].id);
    }
  }, [standards, selectedExistingStandardId]);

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
            setSuccessMsg(false);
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
          /* ADD CODE FORM */
          <div className="max-w-3xl mx-auto bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200 bg-slate-50">
              <h3 className="text-md font-display font-bold text-slate-800">Register New Standard or Section</h3>
              <p className="text-xs text-slate-500 mt-1">Add a legal building code section. This will be searchable by the assistant to answer future user queries.</p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {successMsg && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3 text-emerald-800 text-sm font-medium animate-fadeIn">
                  <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <div>
                    <span className="font-bold">Success!</span> New code section registered in database. The assistant can now read this to answer queries.
                  </div>
                </div>
              )}

              {/* Step 1: Standard Choice */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-slate-700 block uppercase tracking-wider">
                  1. Standards Category & Context
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFormStandardType('existing')}
                    className={`p-3 text-left border rounded-lg text-sm flex flex-col gap-1 transition-colors ${
                      formStandardType === 'existing'
                        ? 'border-blue-500 bg-blue-50/50 text-blue-900 ring-2 ring-blue-500/20'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="font-bold">Add to Existing Code Group</span>
                    <span className="text-3xs text-slate-500">Append section to SBC 801, NFPA 101, etc.</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormStandardType('new')}
                    className={`p-3 text-left border rounded-lg text-sm flex flex-col gap-1 transition-colors ${
                      formStandardType === 'new'
                        ? 'border-blue-500 bg-blue-50/50 text-blue-900 ring-2 ring-blue-500/20'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="font-bold">Create Brand New Standard Group</span>
                    <span className="text-3xs text-slate-500">Register a new standard prefix (e.g., "SBC 201")</span>
                  </button>
                </div>
              </div>

              {/* Existing Group details */}
              {formStandardType === 'existing' ? (
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1.5">Select Code Group</label>
                    <select
                      value={selectedExistingStandardId}
                      onChange={(e) => setSelectedExistingStandardId(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    >
                      {standards.map(s => (
                        <option key={s.id} value={s.id}>{s.name} - {s.fullName}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                /* New Group Details */
                <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-200 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">Standard Prefix (e.g. SBC 201)</label>
                      <input
                        type="text"
                        required={formStandardType === 'new'}
                        value={newStandardName}
                        onChange={(e) => setNewStandardName(e.target.value)}
                        placeholder="e.g., SBC 201"
                        className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">Full Name</label>
                      <input
                        type="text"
                        required={formStandardType === 'new'}
                        value={newStandardFullName}
                        onChange={(e) => setNewStandardFullName(e.target.value)}
                        placeholder="e.g., Saudi Building Code - Architectural"
                        className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">General Group Category</label>
                      <select
                        value={newStandardCat}
                        onChange={(e) => setNewStandardCat(e.target.value as any)}
                        className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      >
                        {categories.filter(c => c !== 'All').map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">Brief Description</label>
                      <input
                        type="text"
                        value={newStandardDesc}
                        onChange={(e) => setNewStandardDesc(e.target.value)}
                        placeholder="e.g., Regulations governing structural load parameters..."
                        className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Specific Section parameters */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <label className="text-xs font-semibold text-slate-700 block uppercase tracking-wider">
                  2. Code Section Specifications
                </label>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">Section/Chapter Identifier</label>
                    <input
                      type="text"
                      required
                      value={sectionNumber}
                      onChange={(e) => setSectionNumber(e.target.value)}
                      placeholder="e.g., Section 10.4.1"
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">Section Title</label>
                    <input
                      type="text"
                      required
                      value={sectionTitle}
                      onChange={(e) => setSectionTitle(e.target.value)}
                      placeholder="e.g., Minimum Width of Exit Pathways"
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">Section Engineering Category</label>
                    <select
                      value={sectionCategory}
                      onChange={(e) => setSectionCategory(e.target.value as any)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    >
                      {categories.filter(c => c !== 'All').map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">Search Keywords (comma separated)</label>
                    <input
                      type="text"
                      value={sectionKeywords}
                      onChange={(e) => setSectionKeywords(e.target.value)}
                      placeholder="e.g., exit, width, corridor, corridor dimension"
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Technical Code Content / Legal Verbatim</label>
                  <textarea
                    required
                    rows={5}
                    value={sectionContent}
                    onChange={(e) => setSectionContent(e.target.value)}
                    placeholder="Provide the exact technical requirements, exceptions, dimensions, or limits here..."
                    className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-sans"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
                >
                  Save to Standards Database
                </button>
              </div>
            </form>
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
