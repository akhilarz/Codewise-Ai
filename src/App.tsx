/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { PRELOADED_STANDARDS } from './data/preloadedCodes';
import { CodeStandard, CodeSection, LearnedMemory, ChatMessage, UserProfile } from './types';
import Sidebar from './components/Sidebar';
import AIAssistant from './components/AIAssistant';
import BrowseCodes from './components/BrowseCodes';
import MemoryBank from './components/MemoryBank';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import SaaSDashboard from './components/SaaSDashboard';
import BillingPage from './components/BillingPage';
import AdminDashboard from './components/AdminDashboard';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  auth,
  logoutUser,
  fetchUserProfile,
  incrementUserUsage,
  fetchCustomSections, 
  saveCustomSection, 
  fetchSharedMemories, 
  saveSharedMemory, 
  toggleSharedMemory, 
  deleteSharedMemory, 
  incrementMemoryUse 
} from './lib/firebase';
import { RefreshCw } from 'lucide-react';

const CONTRIBUTORS = [
  { email: "analyst.1@civiccode.ai", name: "Saudi Build Analyst" },
  { email: "inspector.2@civiccode.ai", name: "NFPA Fire Inspector" },
  { email: "auditor.3@civiccode.ai", name: "Riyadh Municipal Auditor" },
  { email: "expert.4@civiccode.ai", name: "UPC Plumbing Expert" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'browse' | 'memories' | 'dashboard' | 'billing' | 'admin'>('chat');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Database State (preloaded + custom)
  const [standards, setStandards] = useState<CodeStandard[]>(PRELOADED_STANDARDS);
  
  // Learned Memories (Self-Learning nodes)
  const [memories, setMemories] = useState<LearnedMemory[]>([]);
  
  // Active Chat Session History
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  
  // Network Request Indicator
  const [isQuerying, setIsQuerying] = useState(false);

  // SaaS User Profile and Auth state
  const [authSession, setAuthSession] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(!!localStorage.getItem('is_guest') || window.location.pathname === '/workspace');
  const [authViewMode, setAuthViewMode] = useState<'landing' | 'auth' | 'app'>(window.location.pathname === '/workspace' ? 'app' : 'landing');
  const [authPanelInitialMode, setAuthPanelInitialMode] = useState<'login' | 'signup'>('login');
  const [theme, setTheme] = useState<'light' | 'dark'>((localStorage.getItem('theme') as 'light' | 'dark') || 'light');

  useEffect(() => {
    const handleBack = () => setAuthViewMode(window.location.pathname === '/workspace' ? 'app' : 'landing');
    window.addEventListener('popstate', handleBack);
    return () => window.removeEventListener('popstate', handleBack);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  // Multi-user dynamic configuration (for legacy or fallback modes)
  const [currentUser, setCurrentUser] = useState('analyst.1@civiccode.ai');
  const [isSyncing, setIsSyncing] = useState(false);

  const getContributorName = (email: string) => {
    return CONTRIBUTORS.find(c => c.email === email)?.name || email;
  };

  // Fetch / Refresh active SaaS user profile
  const refreshUserProfile = async (uid?: string) => {
    const activeUid = uid || authSession?.uid || auth.currentUser?.uid;
    if (!activeUid) return;
    try {
      const profile = await fetchUserProfile(activeUid);
      if (profile) {
        setUserProfile(profile);
      }
    } catch (err) {
      console.error('Failed to load user profile details:', err);
    }
  };

  // Cloud Synchronization logic
  const syncFromCloud = async () => {
    setIsSyncing(true);
    try {
      // A. Pull shared memories
      const cloudMemories = await fetchSharedMemories();
      if (cloudMemories.length > 0) {
        setMemories(cloudMemories);
        saveMemoriesToLocalStorage(cloudMemories);
      }

      // B. Pull custom building standard sections
      const cloudSections = await fetchCustomSections();
      
      // Merge baseline with cloud sections
      const combined = [...PRELOADED_STANDARDS];
      cloudSections.forEach(customSec => {
        const existingIdx = combined.findIndex(s => s.id === customSec.standardId);
        if (existingIdx >= 0) {
          // If the section isn't already inside this standard, append it
          if (!combined[existingIdx].sections.some(s => s.id === customSec.id)) {
            combined[existingIdx].sections.push(customSec);
          }
        } else {
          // New standard altogether
          combined.push({
            id: customSec.standardId,
            name: customSec.standardName,
            fullName: customSec.standardName,
            description: "Custom Shared Standard Group",
            category: (customSec.category as any) || "General",
            sections: [customSec]
          });
        }
      });
      setStandards(combined);
      saveCustomStandardsToLocalStorage(combined);
    } catch (err) {
      console.error('Failed to sync from shared cloud database:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  // Handle Stripe Checkout Redirect
  useEffect(() => {
    if (window.location.pathname === '/checkout-success') {
      const urlParams = new URLSearchParams(window.location.search);
      const plan = urlParams.get('plan');
      const period = urlParams.get('period');
      const userId = urlParams.get('userId');
      
      if (plan && period && userId && authSession?.uid === userId) {
        setIsAuthLoading(true);
        fetch('/api/stripe/simulate-success', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, plan, period, userEmail: authSession.email })
        })
        .then(() => fetchUserProfile(userId))
        .then(profile => {
          if (profile) setUserProfile(profile);
          window.history.replaceState({}, '', '/');
          setActiveTab('billing');
        })
        .catch(console.error)
        .finally(() => setIsAuthLoading(false));
      } else if (authSession) {
         window.history.replaceState({}, '', '/');
      }
    }
  }, [authSession]);

  // Listen to secure Firebase Auth sessions
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setIsAuthLoading(true);
      if (user) {
        setAuthSession(user);
        // Load customized profile settings
        const profile = await fetchUserProfile(user.uid);
        if (profile) {
          setUserProfile(profile);
        }
      } else {
        setAuthSession(null);
        setUserProfile(null);
      }
      setIsAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 1. Initial Load from LocalStorage and Cloud, plus 12s automatic polling
  useEffect(() => {
    // A. LocalStorage baseline load (for quick response)
    try {
      const savedStandards = localStorage.getItem('civiccode_custom_standards');
      if (savedStandards) {
        const parsedCustom = JSON.parse(savedStandards) as CodeStandard[];
        const combined = [...PRELOADED_STANDARDS];
        parsedCustom.forEach(customStd => {
          const existingIdx = combined.findIndex(s => s.id === customStd.id);
          if (existingIdx >= 0) {
            combined[existingIdx].sections = [
              ...combined[existingIdx].sections,
              ...customStd.sections.filter(
                customSec => !combined[existingIdx].sections.some(s => s.id === customSec.id)
              )
            ];
          } else {
            combined.push(customStd);
          }
        });
        setStandards(combined);
      }

      const savedMemories = localStorage.getItem('civiccode_memories');
      if (savedMemories) {
        setMemories(JSON.parse(savedMemories));
      }

      const savedChat = localStorage.getItem('civiccode_chat_history');
      if (savedChat) {
        setChatHistory(JSON.parse(savedChat));
      }
    } catch (e) {
      console.error('Failed to load storage state:', e);
    }

    // B. Trigger primary cloud fetch
    syncFromCloud();

    // C. Setup real-time simulation interval (poll cloud database every 12 seconds)
    const intervalId = setInterval(() => {
      syncFromCloud();
    }, 12000);

    return () => clearInterval(intervalId);
  }, []);

  // Helper to persist custom standards to localStorage
  const saveCustomStandardsToLocalStorage = (updatedAllStandards: CodeStandard[]) => {
    // Only save standards that have custom added sections (i.e. we save delta)
    const customOnly = updatedAllStandards.map(std => {
      // Find sections that were not part of PRELOADED_STANDARDS
      const preloadedStd = PRELOADED_STANDARDS.find(p => p.id === std.id);
      const customSections = std.sections.filter(sec => {
        if (!preloadedStd) return true;
        return !preloadedStd.sections.some(pSec => pSec.id === sec.id);
      });

      return {
        ...std,
        sections: customSections
      };
    }).filter(std => std.sections.length > 0);

    localStorage.setItem('civiccode_custom_standards', JSON.stringify(customOnly));
  };

  // Helper to persist memories
  const saveMemoriesToLocalStorage = (updatedMemories: LearnedMemory[]) => {
    localStorage.setItem('civiccode_memories', JSON.stringify(updatedMemories));
  };

  // 2. Add New Code Section Handler
  const addCustomSection = async (
    newSection: Omit<CodeSection, 'id'>, 
    standardDetails: { name: string; fullName: string; description: string; category: any }
  ) => {
    const sectionId = `custom-sec-${Date.now()}`;
    const authorName = userProfile?.name || getContributorName(currentUser);
    const authorEmail = userProfile?.email || currentUser;

    const formattedSection: CodeSection = {
      ...newSection,
      id: sectionId,
      author: authorName,
      authorEmail: authorEmail
    };

    const updatedStandards = standards.map(std => {
      if (std.id === newSection.standardId) {
        return {
          ...std,
          sections: [...std.sections, formattedSection]
        };
      }
      return std;
    });

    // Check if we need to create a new Standard Group altogether
    const stdExists = standards.some(s => s.id === newSection.standardId);
    if (!stdExists) {
      const newStd: CodeStandard = {
        id: newSection.standardId,
        name: standardDetails.name,
        fullName: standardDetails.fullName,
        description: standardDetails.description,
        category: standardDetails.category,
        sections: [formattedSection]
      };
      updatedStandards.push(newStd);
    }

    setStandards(updatedStandards);
    saveCustomStandardsToLocalStorage(updatedStandards);

    // Save to Shared Firestore
    await saveCustomSection({
      id: sectionId,
      standardId: newSection.standardId,
      standardName: newSection.standardName,
      number: newSection.number,
      title: newSection.title,
      content: newSection.content,
      keywords: newSection.keywords,
      category: newSection.category,
      createdAt: new Date().toISOString(),
      author: authorName,
      authorEmail: authorEmail
    });
  };

  // 3. Toggle Learned Memory activation status
  const handleToggleMemory = async (id: string) => {
    const memory = memories.find(m => m.id === id);
    if (!memory) return;
    const newStatus = !memory.enabled;

    const updated = memories.map(mem => {
      if (mem.id === id) {
        return { ...mem, enabled: newStatus };
      }
      return mem;
    });
    setMemories(updated);
    saveMemoriesToLocalStorage(updated);

    // Update in Firestore
    await toggleSharedMemory(id, newStatus);
  };

  // 4. Delete Learned Memory
  const handleDeleteMemory = async (id: string) => {
    const updated = memories.filter(mem => mem.id !== id);
    setMemories(updated);
    saveMemoriesToLocalStorage(updated);

    // Delete from Firestore
    await deleteSharedMemory(id);
  };

  // 5. Add Manual Learned Memory
  const handleAddManualMemory = async (newMem: Omit<LearnedMemory, 'id' | 'createdAt' | 'useCount'>) => {
    const authorName = userProfile?.name || getContributorName(currentUser);
    const authorEmail = userProfile?.email || currentUser;

    const freshMem: LearnedMemory = {
      ...newMem,
      id: `manual-mem-${Date.now()}`,
      createdAt: new Date().toISOString(),
      useCount: 0,
      author: authorName,
      authorEmail: authorEmail
    };
    const updated = [freshMem, ...memories];
    setMemories(updated);
    saveMemoriesToLocalStorage(updated);

    // Save to shared Firestore
    await saveSharedMemory({
      id: freshMem.id,
      topic: freshMem.topic,
      contextQuery: freshMem.contextQuery,
      correction: freshMem.correction,
      sourceQuestion: freshMem.sourceQuestion || "",
      createdAt: freshMem.createdAt,
      enabled: freshMem.enabled,
      useCount: freshMem.useCount,
      author: freshMem.author || "",
      authorEmail: freshMem.authorEmail || ""
    });
  };

  // 6. User rate Chat response
  const handleRateResponse = (messageId: string, rating: 'thumbs_up' | 'thumbs_down', comment?: string) => {
    const updatedHistory = chatHistory.map(msg => {
      if (msg.id === messageId) {
        return { ...msg, feedback: rating, feedbackComment: comment };
      }
      return msg;
    });
    setChatHistory(updatedHistory);
    localStorage.setItem('civiccode_chat_history', JSON.stringify(updatedHistory));
  };

  // 7. Teach AI a Lesson via feedback loop (Self-Learning)
  const handleTeachAI = async (messageId: string, topic: string, correction: string) => {
    const authorName = userProfile?.name || getContributorName(currentUser);
    const authorEmail = userProfile?.email || currentUser;

    // Locate original question
    const aiMsgIdx = chatHistory.findIndex(m => m.id === messageId);
    let originalQuestion = "";
    if (aiMsgIdx > 0 && chatHistory[aiMsgIdx - 1].role === 'user') {
      originalQuestion = chatHistory[aiMsgIdx - 1].text;
    }

    const newMemory: LearnedMemory = {
      id: `learned-mem-${Date.now()}`,
      topic,
      contextQuery: topic.toLowerCase() + " " + originalQuestion.toLowerCase(),
      correction,
      sourceQuestion: originalQuestion,
      createdAt: new Date().toISOString(),
      enabled: true,
      useCount: 0,
      author: authorName,
      authorEmail: authorEmail
    };

    const updatedMemories = [newMemory, ...memories];
    setMemories(updatedMemories);
    saveMemoriesToLocalStorage(updatedMemories);

    // Update the message so we associate it with the new learned lesson
    const updatedHistory = chatHistory.map(msg => {
      if (msg.id === messageId) {
        return { 
          ...msg, 
          taughtLesson: newMemory.id, 
          feedback: 'thumbs_down' as const // Pre-set to thumbs down correction
        };
      }
      return msg;
    });
    setChatHistory(updatedHistory);
    localStorage.setItem('civiccode_chat_history', JSON.stringify(updatedHistory));

    // Save to shared Firestore
    await saveSharedMemory({
      id: newMemory.id,
      topic: newMemory.topic,
      contextQuery: newMemory.contextQuery,
      correction: newMemory.correction,
      sourceQuestion: newMemory.sourceQuestion || "",
      createdAt: newMemory.createdAt,
      enabled: newMemory.enabled,
      useCount: newMemory.useCount,
      author: newMemory.author || "",
      authorEmail: newMemory.authorEmail || ""
    });
  };

  // 8. Trigger Egress and Code matching search algorithm
  const performSemanticMatch = (question: string) => {
    const words = question.toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 2); // filter short words
    
    // Stop words to clean queries
    const stopWords = new Set([
      'the', 'what', 'and', 'for', 'are', 'any', 'under', 'requirements', 'rules', 'code', 'standard',
      'how', 'many', 'does', 'with', 'from', 'this', 'that', 'should', 'shall', 'must', 'building'
    ]);

    const cleanQueryWords = words.filter(w => !stopWords.has(w));

    // A. Match Sections
    const sectionScores = standards.flatMap(std => 
      std.sections.map(sec => {
        let score = 0;
        
        // Exact prefix match (e.g. "SBC 801")
        if (question.toLowerCase().includes(std.name.toLowerCase())) {
          score += 25;
        }

        // Section number matching (e.g. "10.4.1")
        if (question.toLowerCase().includes(sec.number.toLowerCase()) || sec.number.toLowerCase().includes(question.toLowerCase())) {
          score += 40;
        }

        // Keyword matches
        cleanQueryWords.forEach(word => {
          if (sec.title.toLowerCase().includes(word)) score += 10;
          if (sec.content.toLowerCase().includes(word)) score += 4;
          if (sec.keywords.some(k => k.toLowerCase().includes(word))) score += 8;
        });

        return { sec, score };
      })
    );

    // Sort by score and take top 4 matches
    const matchedSections = sectionScores
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(item => item.sec);

    // B. Match Memories (Self-Learning overrides)
    const memoryScores = memories
      .filter(mem => mem.enabled)
      .map(mem => {
        let score = 0;
        
        cleanQueryWords.forEach(word => {
          if (mem.topic.toLowerCase().includes(word)) score += 15;
          if (mem.contextQuery.toLowerCase().includes(word)) score += 10;
          if (mem.correction.toLowerCase().includes(word)) score += 5;
        });

        return { mem, score };
      });

    const matchedMemories = memoryScores
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(item => item.mem);

    return { matchedSections, matchedMemories };
  };

  // 9. Submit query to fullstack backend
  const handleSubmitQuery = async (
    question: string, 
    options?: { 
      modelMode: string; 
      enableThinking: boolean; 
      enableSearch: boolean; 
      assistantRole: string; 
      image?: { data: string; mimeType: string } 
    }
  ) => {
    // 10-chat guest limit before forcing login
    if (!authSession) {
      const guestChats = parseInt(localStorage.getItem('guest_chat_count') || '0', 10);
      if (guestChats >= 10) {
        setAuthPanelInitialMode('signup');
        setAuthViewMode('auth');
        return;
      }
      localStorage.setItem('guest_chat_count', (guestChats + 1).toString());
    }

    setIsQuerying(true);

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      text: question,
      timestamp: new Date().toISOString(),
      image: options?.image
    };

    // Update UI immediately with user's question
    const freshHistory = [...chatHistory, userMsg];
    setChatHistory(freshHistory);

    // Retrieve references and memories
    const { matchedSections, matchedMemories } = performSemanticMatch(question);

    try {
      // Package payload
      const payload = {
        question: question,
        relevantCodes: matchedSections,
        learnedMemories: matchedMemories,
        modelMode: options?.modelMode || 'standard',
        enableThinking: options?.enableThinking || false,
        enableSearch: options?.enableSearch || false,
        assistantRole: options?.assistantRole || 'auditor',
        image: options?.image || null,
        uid: userProfile?.uid || null, // SaaS tracking parameter
        // Send up to last 6 messages of history for contextual conversation
        history: freshHistory.slice(-6).map(m => ({
          role: m.role,
          text: m.text
        }))
      };

      const response = await fetch('/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        let errDetails = `Server returned error code: ${response.status}`;
        try {
          const errData = await response.json();
          if (errData && errData.isConfigError) {
            const configErrorMsg: ChatMessage = {
              id: `msg-ai-err-${Date.now()}`,
              role: 'model',
              text: `⚠️ **Assistant Configuration Required**\n\n${errData.details}\n\n**To configure your key in AI Studio:**\n1. Open the **Settings / Secrets** panel in the AI Studio interface.\n2. Add a new secret with the Key \`GEMINI_API_KEY\` and paste your Gemini API key as the value.\n3. The application will immediately activate and enable the live assistant!\n\n---\n\n**Offline Database Search Lookup:**\n\n${
                matchedSections.length > 0 
                  ? matchedSections.map(s => `* **${s.number} (${s.title})**: ${s.content}`).join('\n\n')
                  : "No close building code records matched your question in our offline database."
              }`,
              timestamp: new Date().toISOString(),
              referencedSections: matchedSections,
              matchedMemories: matchedMemories
            };
            const finalHistory = [...freshHistory, configErrorMsg];
            setChatHistory(finalHistory);
            localStorage.setItem('civiccode_chat_history', JSON.stringify(finalHistory));
            return;
          } else if (errData && errData.error === 'LimitExceeded') {
            setActiveTab('billing');
            alert(errData.message || 'Limit exceeded. Please upgrade to continue.');
            return;
          } else if (errData && errData.error) {
            errDetails = errData.error;
          }
        } catch (e) {
          // Fall through to generic error throwing
        }
        throw new Error(errDetails);
      }

      const data = await response.json();
      
      // Post-Submit: Increment SaaS usage limits
      if (userProfile?.uid) {
        await incrementUserUsage(userProfile.uid);
        refreshUserProfile(userProfile.uid);
      }

      // Increment memory count for any matched memories to record that the system learned from them!
      if (matchedMemories.length > 0) {
        const updatedMemories = memories.map(mem => {
          if (matchedMemories.some(m => m.id === mem.id)) {
            // Firestore increment
            incrementMemoryUse(mem.id, mem.useCount);
            return { ...mem, useCount: mem.useCount + 1 };
          }
          return mem;
        });
        setMemories(updatedMemories);
        saveMemoriesToLocalStorage(updatedMemories);
      }

      const aiMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        role: 'model',
        text: data.answer,
        timestamp: new Date().toISOString(),
        referencedSections: matchedSections,
        matchedMemories: matchedMemories,
        groundingSources: data.groundingSources,
        modelUsed: data.modelUsed,
        isThinking: data.isThinking
      };

      const finalHistory = [...freshHistory, aiMsg];
      setChatHistory(finalHistory);
      localStorage.setItem('civiccode_chat_history', JSON.stringify(finalHistory));

    } catch (error: any) {
      console.error('Failed to query building code assistant:', error);
      
      const detailedErrorMessage = error?.message || "Failed to connect to the assistant service. Please verify your internet connection or check if the backend service is started.";
      
      const errorMsg: ChatMessage = {
        id: `msg-ai-err-${Date.now()}`,
        role: 'model',
        text: `⚠️ **Assistant Error**\n\n${detailedErrorMessage}\n\n**Offline Database Search Lookup:**\n\n` + 
          (matchedSections.length > 0 
            ? matchedSections.map(s => `* **${s.number} (${s.title})**: ${s.content}`).join('\n\n')
            : "No close building code records matched your question in our offline database."),
        timestamp: new Date().toISOString(),
        referencedSections: matchedSections,
        matchedMemories: matchedMemories
      };

      const finalHistory = [...freshHistory, errorMsg];
      setChatHistory(finalHistory);
      localStorage.setItem('civiccode_chat_history', JSON.stringify(finalHistory));
    } finally {
      setIsQuerying(false);
    }
  };

  // Extract totals for sidebar statistics
  const totalCodesCount = standards.reduce((acc, curr) => acc + curr.sections.length, 0);

  // --- SaaS Render Routing Layers ---

  // Loader state
  if (isAuthLoading && authViewMode !== 'landing') {
    return (
      <div id="saas-preloader" className="min-h-screen bg-[#071324] text-slate-100 flex flex-col justify-center items-center font-mono">
        <RefreshCw className="w-8 h-8 text-[#3182CE] animate-spin mb-4" />
        <span className="text-xs text-slate-400">CONNECTING TO SECURE AUDIT WORKSPACE...</span>
      </div>
    );
  }

  // Not Logged In states
  if (authViewMode === 'landing' || authViewMode === 'auth' || (!authSession && !isGuest)) {
    if (authViewMode === 'landing') {
      return (
        <LandingPage 
          onGetStarted={(mode) => {
            setAuthPanelInitialMode(mode);
            setAuthViewMode('auth');
          }} 
          onContinueAsGuest={() => {
            setIsGuest(true);
            setAuthViewMode('app');
            window.history.pushState({}, '', '/workspace');
            localStorage.setItem('is_guest', 'true');
          }}
        />
      );
    }

    if (authViewMode === 'auth') {
      return (
        <AuthPage 
          initialMode={authPanelInitialMode} 
          onAuthSuccess={() => {
            // Handled dynamically by onAuthStateChanged, but clean local router views
            setAuthViewMode('app');
            window.history.pushState({}, '', '/workspace');
          }} 
        />
      );
    }
  }

  // Logged In workspace layout
  return (
    <div className="workspace-shell fixed inset-0 flex overflow-hidden font-sans">
      {/* Mobile Sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden cursor-pointer" 
          onClick={() => setSidebarOpen(false)} 
        />
      )}

      {/* 1. Sidebar Panel */}
      <Sidebar 
        theme={theme}
        toggleTheme={toggleTheme}
        currentTab={activeTab} 
        setTab={(tab) => {
          setActiveTab(tab);
          setSidebarOpen(false);
        }} 
        learnedCount={memories.length}
        totalCodesCount={totalCodesCount}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        isSyncing={isSyncing}
        onManualSync={syncFromCloud}
        users={CONTRIBUTORS}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userEmail={userProfile?.email || authSession?.email}
        userPlan={userProfile?.plan}
        isAdmin={userProfile?.role === 'admin' || userProfile?.email === 'akhil98955@gmail.com'}
        onSignOut={async () => {
          await logoutUser();
        }}
        onRequestLogin={() => {
          setAuthPanelInitialMode('login');
          setAuthViewMode('auth');
        }}
      />

      {/* 2. Main Tab View */}
      <main className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden w-full relative">
        {activeTab === 'chat' && (
          <AIAssistant 
            chatHistory={chatHistory} 
            onSubmitQuery={handleSubmitQuery}
            onRateResponse={handleRateResponse}
            onTeachAI={handleTeachAI}
            standards={standards.flatMap(s => s.sections)}
            memories={memories}
            isQuerying={isQuerying}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
        )}

        {activeTab === 'browse' && (
          <BrowseCodes 
            standards={standards} 
            addCustomSection={addCustomSection}
            onAddMemory={handleAddManualMemory}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
        )}

        {activeTab === 'memories' && (
          <MemoryBank 
            memories={memories} 
            onToggleMemory={handleToggleMemory} 
            onDeleteMemory={handleDeleteMemory}
            onAddMemory={handleAddManualMemory}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
        )}

        {activeTab === 'dashboard' && (
          <SaaSDashboard 
            userProfile={userProfile}
            onRefreshProfile={() => refreshUserProfile()}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'billing' && (
          <BillingPage 
            userProfile={userProfile}
            onRefreshProfile={() => refreshUserProfile()}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard 
            userProfile={userProfile}
          />
        )}
      </main>
    </div>
  );
}
