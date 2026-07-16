import React, { useState } from 'react';
import { LearnedMemory } from '../types';
import { Brain, Trash2, ShieldAlert, Check, Calendar, Activity, ToggleLeft, ToggleRight, Plus, Sparkles, BookOpen, Menu } from 'lucide-react';

interface MemoryBankProps {
  memories: LearnedMemory[];
  onToggleMemory: (id: string) => void;
  onDeleteMemory: (id: string) => void;
  onAddMemory: (memory: Omit<LearnedMemory, 'id' | 'createdAt' | 'useCount'>) => void;
  onToggleSidebar?: () => void;
}

export default function MemoryBank({ memories, onToggleMemory, onDeleteMemory, onAddMemory, onToggleSidebar }: MemoryBankProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [topic, setTopic] = useState('');
  const [contextQuery, setContextQuery] = useState('');
  const [correction, setCorrection] = useState('');

  const [isReinforcing, setIsReinforcing] = useState(false);
  const [reinforcedId, setReinforcedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !contextQuery || !correction) return;

    onAddMemory({
      topic,
      contextQuery,
      correction,
      enabled: true,
    });

    // Reset Form
    setTopic('');
    setContextQuery('');
    setCorrection('');
    setShowAddModal(false);
  };

  const handleReinforce = (id: string) => {
    setReinforcedId(id);
    setIsReinforcing(true);
    setTimeout(() => {
      setIsReinforcing(false);
      setReinforcedId(null);
    }, 1500);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      {/* View Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between flex-shrink-0">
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
            <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 flex items-center gap-1.5 sm:gap-2 leading-tight">
              <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-500 hidden xs:block" />
              <span>Adaptive Overrides Bank</span>
            </h2>
            <p className="text-2xs sm:text-xs text-slate-500">Inspect and manage custom regulatory guidelines applied over baseline standards.</p>
          </div>
        </div>
        <button
          id="manual-teach-btn"
          onClick={() => setShowAddModal(!showAddModal)}
          className="flex items-center gap-1.5 sm:gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors shadow-sm cursor-pointer whitespace-nowrap"
        >
          <span className="hidden sm:inline">{showAddModal ? 'View Overrides' : 'Add Custom Rule'}</span>
          <span className="sm:hidden">{showAddModal ? 'View' : 'Add'}</span>
          {!showAddModal && <Plus className="w-4 h-4" />}
        </button>
      </header>

      {/* Main Panel */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-4 sm:py-6">
        {showAddModal ? (
          /* MANUAL TEACH FORM */
          <div className="max-w-xl mx-auto bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn">
            <div className="p-6 border-b border-slate-200 bg-slate-50">
              <h3 className="text-md font-display font-bold text-slate-800 flex items-center gap-2">
                <Brain className="w-5 h-5 text-emerald-500" />
                <span>Add Custom Instruction / Correction Rule</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">Directly supplement the database standard rules. These guidelines will be embedded into future search matching logic.</p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Topic/Concept Title</label>
                <input
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Overriding high-rise residential corridor widths"
                  className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Trigger Context / Relevant Question Keywords</label>
                <input
                  type="text"
                  required
                  value={contextQuery}
                  onChange={(e) => setContextQuery(e.target.value)}
                  placeholder="e.g., corridor width, residential SBC 801, exit path high-rise"
                  className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
                <span className="text-3xs text-slate-400 mt-1 block">The assistant will recall this rule whenever user questions contain these phrases.</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Learned Instruction / Correction / Override Specification</label>
                <textarea
                  required
                  rows={4}
                  value={correction}
                  onChange={(e) => setCorrection(e.target.value)}
                  placeholder="State the rule exactly. (e.g., 'SBC Section 10.4 corridor width must be increased to 1200mm specifically in Riyadh District 4 residential zones per municipal mandate 102.')"
                  className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-sans"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
                >
                  Save & Enforce Rule Now
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* MEMORY LIST */
          <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-emerald-100 rounded-lg text-emerald-600">
                  <Brain className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-3xs text-slate-400 font-bold uppercase tracking-wider block">Acquired Knowledge Nodes</span>
                  <span className="font-display font-extrabold text-2xl text-slate-800">{memories.length}</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-3xs text-slate-400 font-bold uppercase tracking-wider block">Active Override Status</span>
                  <span className="font-display font-semibold text-sm text-slate-800">
                    {memories.filter(m => m.enabled).length} Active custom overrides
                  </span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-indigo-100 rounded-lg text-indigo-600">
                  <Check className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-3xs text-slate-400 font-bold uppercase tracking-wider block">Context Refinement</span>
                  <span className="font-display font-extrabold text-lg text-slate-800">Adaptive (Dynamic Context)</span>
                </div>
              </div>
            </div>

            {/* Explanation box */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100 text-xs text-blue-800 leading-relaxed flex gap-3">
              <ShieldAlert className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div>
                <strong className="font-semibold block mb-0.5">How Adaptive Custom Rules Work</strong>
                When you ask the assistant a question, we run search match algorithms to fetch matching building codes. In addition, we retrieve active "Custom Rules" created from your corrections or added regulations. These custom rules are injected as prioritized context into the query, guaranteeing that the assistant adapts to your specifications over time!
              </div>
            </div>

            {/* Memories catalog */}
            <div className="space-y-4">
              <h3 className="font-display font-bold text-sm text-slate-800 uppercase tracking-wider">Custom Rules & Corrections Catalog</h3>

              {memories.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {memories.map((mem) => {
                    const isReinforcedThis = reinforcedId === mem.id && isReinforcing;
                    return (
                      <div
                        key={mem.id}
                        className={`bg-white rounded-xl border p-6 shadow-sm transition-all flex flex-col md:flex-row md:items-start justify-between gap-4 ${
                          mem.enabled ? 'border-slate-200' : 'border-slate-200 bg-slate-50/50 opacity-60'
                        }`}
                      >
                        {/* Memory details */}
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className={`px-2.5 py-0.5 rounded text-3xs font-mono font-bold uppercase border ${
                              mem.enabled 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}>
                              {mem.enabled ? 'Enabled' : 'Disabled'}
                            </span>
                            <h4 className="font-display font-bold text-slate-800">{mem.topic}</h4>
                            {mem.author && (
                              <span className="text-3xs text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded font-mono font-medium">
                                Contributor: {mem.author} ({mem.authorEmail})
                              </span>
                            )}
                          </div>

                          <div className="space-y-1.5 text-xs">
                            <p className="text-slate-500">
                              <span className="font-semibold text-slate-700 uppercase text-3xs font-mono mr-1">Trigger Keywords:</span> 
                              <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-3xs text-rose-600">"{mem.contextQuery}"</code>
                            </p>
                            <div className="bg-slate-50/80 p-3 rounded-lg border border-slate-100 mt-2 relative overflow-hidden">
                              <span className="absolute right-2 top-1.5 text-3xs font-mono uppercase font-bold text-emerald-600/40 tracking-wider">Prioritized Instruction</span>
                              <span className="font-semibold text-slate-700 uppercase text-3xs font-mono block mb-1">Override Rule:</span>
                              <p className="text-slate-600 text-xs leading-relaxed italic">
                                "{mem.correction}"
                              </p>
                            </div>
                            {mem.sourceQuestion && (
                              <p className="text-3xs text-slate-400 font-mono italic">
                                Sourced from correction to: "{mem.sourceQuestion}"
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-4 text-3xs text-slate-400 font-mono">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>Registered: {new Date(mem.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Activity className="w-3.5 h-3.5" />
                              <span>Recalled: {mem.useCount} times</span>
                            </div>
                          </div>
                        </div>

                        {/* Control buttons */}
                        <div className="flex md:flex-col items-center justify-end gap-2 shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                          <button
                            onClick={() => onToggleMemory(mem.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
                          >
                            {mem.enabled ? (
                              <>
                                <ToggleRight className="w-4 h-4 text-emerald-600" />
                                <span>Deactivate</span>
                              </>
                            ) : (
                              <>
                                <ToggleLeft className="w-4 h-4 text-slate-400" />
                                <span>Activate</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleReinforce(mem.id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border text-white transition-all cursor-pointer ${
                              isReinforcedThis 
                                ? 'bg-emerald-600 border-emerald-600 animate-pulse'
                                : 'bg-blue-600 border-blue-600 hover:bg-blue-700'
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{isReinforcedThis ? 'Reinforced!' : 'Reinforce Rule'}</span>
                          </button>

                          <button
                            onClick={() => onDeleteMemory(mem.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white p-12 text-center rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center gap-3">
                  <Brain className="w-10 h-10 text-slate-300" />
                  <h4 className="font-display font-bold text-slate-800">No Custom Overrides Registered Yet</h4>
                  <p className="text-xs text-slate-500 max-w-md">The assistant is running purely on the baseline standards catalog. Ask questions in the Assistant chat and provide corrections or register custom sections to build your custom guidelines.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
