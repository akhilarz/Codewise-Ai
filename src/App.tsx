/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { PRELOADED_STANDARDS } from './data/preloadedCodes';
import { CodeStandard, CodeSection, LearnedMemory, ChatMessage } from './types';
import Sidebar from './components/Sidebar';
import AIAssistant from './components/AIAssistant';
import BrowseCodes from './components/BrowseCodes';
import MemoryBank from './components/MemoryBank';

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'browse' | 'memories'>('chat');
  
  // Database State (preloaded + custom)
  const [standards, setStandards] = useState<CodeStandard[]>(PRELOADED_STANDARDS);
  
  // Learned Memories (Self-Learning nodes)
  const [memories, setMemories] = useState<LearnedMemory[]>([]);
  
  // Active Chat Session History
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  
  // Network Request Indicator
  const [isQuerying, setIsQuerying] = useState(false);

  // 1. Initial Load from LocalStorage for persistence
  useEffect(() => {
    try {
      const savedStandards = localStorage.getItem('civiccode_custom_standards');
      if (savedStandards) {
        const parsedCustom = JSON.parse(savedStandards) as CodeStandard[];
        // Combine preloaded standards with custom loaded ones
        const combined = [...PRELOADED_STANDARDS];
        parsedCustom.forEach(customStd => {
          const existingIdx = combined.findIndex(s => s.id === customStd.id);
          if (existingIdx >= 0) {
            // Append custom sections to existing group
            combined[existingIdx].sections = [
              ...combined[existingIdx].sections,
              ...customStd.sections.filter(
                customSec => !combined[existingIdx].sections.some(s => s.id === customSec.id)
              )
            ];
          } else {
            // Append whole custom standard group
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
  const addCustomSection = (
    newSection: Omit<CodeSection, 'id'>, 
    standardDetails: { name: string; fullName: string; description: string; category: any }
  ) => {
    const sectionId = `custom-sec-${Date.now()}`;
    const formattedSection: CodeSection = {
      ...newSection,
      id: sectionId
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
  };

  // 3. Toggle Learned Memory activation status
  const handleToggleMemory = (id: string) => {
    const updated = memories.map(mem => {
      if (mem.id === id) {
        return { ...mem, enabled: !mem.enabled };
      }
      return mem;
    });
    setMemories(updated);
    saveMemoriesToLocalStorage(updated);
  };

  // 4. Delete Learned Memory
  const handleDeleteMemory = (id: string) => {
    const updated = memories.filter(mem => mem.id !== id);
    setMemories(updated);
    saveMemoriesToLocalStorage(updated);
  };

  // 5. Add Manual Learned Memory
  const handleAddManualMemory = (newMem: Omit<LearnedMemory, 'id' | 'createdAt' | 'useCount'>) => {
    const freshMem: LearnedMemory = {
      ...newMem,
      id: `manual-mem-${Date.now()}`,
      createdAt: new Date().toISOString(),
      useCount: 0
    };
    const updated = [freshMem, ...memories];
    setMemories(updated);
    saveMemoriesToLocalStorage(updated);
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
  const handleTeachAI = (messageId: string, topic: string, correction: string) => {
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
      useCount: 0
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
  const handleSubmitQuery = async (question: string) => {
    setIsQuerying(true);

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      text: question,
      timestamp: new Date().toISOString()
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
        throw new Error(`Server returned error code: ${response.status}`);
      }

      const data = await response.json();
      
      // Increment memory count for any matched memories to record that the system learned from them!
      if (matchedMemories.length > 0) {
        const updatedMemories = memories.map(mem => {
          if (matchedMemories.some(m => m.id === mem.id)) {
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
        matchedMemories: matchedMemories
      };

      const finalHistory = [...freshHistory, aiMsg];
      setChatHistory(finalHistory);
      localStorage.setItem('civiccode_chat_history', JSON.stringify(finalHistory));

    } catch (error) {
      console.error('Failed to query building code assistant:', error);
      
      const errorMsg: ChatMessage = {
        id: `msg-ai-err-${Date.now()}`,
        role: 'model',
        text: "⚠️ **System Communication Error**\n\nFailed to connect with the server query endpoint. Please ensure the server is fully started and environment keys are loaded correctly.\n\nHere are the pre-retrieved offline database references to help you: \n\n" + 
          (matchedSections.length > 0 
            ? matchedSections.map(s => `* **${s.number} (${s.title})**: ${s.content}`).join('\n\n')
            : "No close building code records matched your question in our offline database.") +
          "\n\n*Please ensure your GEMINI_API_KEY is configured under Secrets settings.*",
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

  return (
    <div className="flex w-screen h-screen overflow-hidden font-sans bg-slate-100">
      {/* 1. Sidebar Panel */}
      <Sidebar 
        currentTab={activeTab} 
        setTab={setActiveTab} 
        learnedCount={memories.length}
        totalCodesCount={totalCodesCount}
      />

      {/* 2. Main Tab View */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {activeTab === 'chat' && (
          <AIAssistant 
            chatHistory={chatHistory} 
            onSubmitQuery={handleSubmitQuery}
            onRateResponse={handleRateResponse}
            onTeachAI={handleTeachAI}
            standards={standards.flatMap(s => s.sections)}
            memories={memories}
            isQuerying={isQuerying}
          />
        )}

        {activeTab === 'browse' && (
          <BrowseCodes 
            standards={standards} 
            addCustomSection={addCustomSection}
          />
        )}

        {activeTab === 'memories' && (
          <MemoryBank 
            memories={memories} 
            onToggleMemory={handleToggleMemory} 
            onDeleteMemory={handleDeleteMemory}
            onAddMemory={handleAddManualMemory}
          />
        )}
      </main>
      <Analytics />
    </div>
  );
}
