import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cpu } from 'lucide-react';
import NavRail from './components/NavRail';
import WritingDesk from './components/WritingDesk';
import CompanionDrawer from './components/CompanionDrawer';
import BentoDashboard from './components/BentoDashboard';
import ActivityTimeline from './components/ActivityTimeline';
import AISummariesView from './components/AISummariesView';
import SearchMemoryView from './components/SearchMemoryView';
import SettingsView from './components/SettingsView';
import { daysAgoISO } from './data/seedEntries';
import {
  loadEntries,
  saveEntries,
  loadSettings,
  saveSettings,
  loadWeeklyDigest,
  saveWeeklyDigest,
  resetDemoData,
} from './utils/storage';
import { summarizeEntry } from './services/aiEngine';

function createEmptyDraft() {
  return {
    id: `entry-${Date.now()}`,
    date: daysAgoISO(0),
    title: '',
    content: '',
    chips: ['Coding'],
    summary: null,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('today');
  const [entries, setEntries] = useState(() => loadEntries());
  const [settings, setSettings] = useState(() => loadSettings());
  const [weeklyDigest, setWeeklyDigest] = useState(() => loadWeeklyDigest());

  const [draft, setDraft] = useState(() => {
    const todayIso = daysAgoISO(0);
    const existingToday = loadEntries().find((e) => e.date === todayIso);
    return existingToday || createEmptyDraft();
  });

  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const isLiveMode =
    settings.aiMode === 'live' && Boolean(settings.geminiApiKey?.trim());

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const upsertDraftIntoEntries = useCallback((updatedDraft) => {
    setEntries((prev) => {
      const idx = prev.findIndex((e) => e.id === updatedDraft.id);
      const record = {
        ...updatedDraft,
        title:
          updatedDraft.title.trim() ||
          `Journal Note — ${updatedDraft.date}`,
        updatedAt: new Date().toISOString(),
        createdAt: updatedDraft.createdAt || new Date().toISOString(),
      };
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = record;
        return next;
      }
      return [record, ...prev];
    });
  }, []);

  const handleSaveEntry = () => {
    if (!draft.content.trim()) return;
    upsertDraftIntoEntries(draft);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  const handleGenerateSummary = useCallback(async () => {
    if (isSummarizing || draft.content.trim().length < 12) return;
    setSummaryError('');
    setIsSummarizing(true);
    try {
      const result = await summarizeEntry(draft.content, draft.chips, settings);
      const updated = { ...draft, summary: result };
      setDraft(updated);
      upsertDraftIntoEntries(updated);
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2000);
    } catch (err) {
      setSummaryError(err.message);
    } finally {
      setIsSummarizing(false);
    }
  }, [draft, isSummarizing, settings, upsertDraftIntoEntries]);

  // Global Keyboard Shortcuts: Ctrl/Cmd + K -> Search & Memory, Ctrl/Cmd + Enter -> Summarize
  useEffect(() => {
    const onKeyDown = (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;

      if (e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveTab('search');
      } else if (e.key === 'Enter') {
        if (activeTab === 'today' && draft.content.trim().length >= 12) {
          e.preventDefault();
          handleGenerateSummary();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, draft.content, handleGenerateSummary]);

  const handleLoadInEditor = (entry) => {
    setDraft(entry);
    setSummaryError('');
    setActiveTab('today');
  };

  const handleDeleteEntry = (id) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    if (draft.id === id) {
      setDraft(createEmptyDraft());
    }
  };

  const handleSaveWeeklyDigest = (digest) => {
    setWeeklyDigest(digest);
    saveWeeklyDigest(digest);
  };

  const handleImportBackup = (backup) => {
    if (Array.isArray(backup.entries) && backup.entries.length > 0) {
      setEntries(backup.entries);
      setDraft(backup.entries[0]);
    }
    if (backup.weeklyDigest) {
      setWeeklyDigest(backup.weeklyDigest);
      saveWeeklyDigest(backup.weeklyDigest);
    }
    if (backup.settings) {
      setSettings((prev) => ({
        ...prev,
        ...backup.settings,
        geminiApiKey: prev.geminiApiKey, // preserve existing key if any
      }));
    }
  };

  const handleResetDemoData = () => {
    const fresh = resetDemoData();
    setEntries(fresh);
    setWeeklyDigest(null);
    setDraft(createEmptyDraft());
  };

  return (
    <div className="min-h-screen bg-[#0F1115] text-[#F3F4F6] flex flex-col lg:flex-row">
      {/* Zone 1: Left Slim Navigation Rail */}
      <NavRail
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        aiMode={settings.aiMode}
        hasApiKey={settings.geminiApiKey}
        mobileOpen={mobileNavOpen}
        setMobileOpen={setMobileNavOpen}
        entryCount={entries.length}
      />

      {/* Zone 2 & 3: Center Canvas (+ Right AI Companion Drawer on Today's Entry) */}
      <main className="flex-1 min-w-0 flex flex-col pt-14 lg:pt-0 min-h-screen lg:h-screen lg:overflow-hidden relative">
        {/* Floating Mode Badge (Desktop Top-Right inside main area) */}
        <div className="hidden lg:flex items-center justify-end gap-2 px-6 pt-4 pb-0 shrink-0 no-print">
          <button
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono border transition-all backdrop-blur-md ${
              isLiveMode
                ? 'bg-[#4ECDC4]/10 border-[#4ECDC4]/40 text-[#4ECDC4] hover:bg-[#4ECDC4]/20'
                : 'bg-[#F5B742]/10 border-[#F5B742]/35 text-[#F5B742] hover:bg-[#F5B742]/20'
            }`}
            title="Click to configure Smart Demo Mode or Gemini Live Mode"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{isLiveMode ? 'Gemini Live Active' : 'Demo Mode Active'}</span>
          </button>
        </div>

        <div className="flex-1 flex min-w-0 min-h-0">
          <AnimatePresence mode="wait">
            {activeTab === 'today' && (
              <motion.div
                key="today"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex min-w-0 h-full"
              >
                <WritingDesk
                  draft={draft}
                  onChangeDraft={setDraft}
                  onSaveEntry={handleSaveEntry}
                  onGenerateSummary={handleGenerateSummary}
                  isSummarizing={isSummarizing}
                  settings={settings}
                  savedFeedback={savedFeedback}
                  onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
                />
                <CompanionDrawer
                  draft={draft}
                  summary={draft.summary}
                  onGenerateSummary={handleGenerateSummary}
                  isSummarizing={isSummarizing}
                  summaryError={summaryError}
                  mobileOpen={mobileDrawerOpen}
                  onCloseMobile={() => setMobileDrawerOpen(false)}
                />
              </motion.div>
            )}

            {activeTab === 'timeline' && (
              <motion.div
                key="timeline"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex min-w-0 h-full"
              >
                <ActivityTimeline
                  entries={entries}
                  onLoadInEditor={handleLoadInEditor}
                  onDeleteEntry={handleDeleteEntry}
                />
              </motion.div>
            )}

            {activeTab === 'summaries' && (
              <motion.div
                key="summaries"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex min-w-0 h-full"
              >
                <AISummariesView
                  entries={entries}
                  settings={settings}
                  weeklyDigest={weeklyDigest}
                  onSaveWeeklyDigest={handleSaveWeeklyDigest}
                />
              </motion.div>
            )}

            {activeTab === 'analytics' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex min-w-0 h-full"
              >
                <BentoDashboard
                  entries={entries}
                  settings={settings}
                  onOpenWeeklyDigest={() => setActiveTab('summaries')}
                  onOpenEntry={handleLoadInEditor}
                />
              </motion.div>
            )}

            {activeTab === 'search' && (
              <motion.div
                key="search"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex min-w-0 h-full"
              >
                <SearchMemoryView
                  entries={entries}
                  settings={settings}
                  onOpenEntry={handleLoadInEditor}
                />
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex min-w-0 h-full"
              >
                <SettingsView
                  settings={settings}
                  entries={entries}
                  weeklyDigest={weeklyDigest}
                  onUpdateSettings={setSettings}
                  onImportBackup={handleImportBackup}
                  onResetDemoData={handleResetDemoData}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
