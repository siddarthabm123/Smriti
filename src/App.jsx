import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const upsertDraftIntoEntries = (updatedDraft) => {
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
  };

  const handleSaveEntry = () => {
    if (!draft.content.trim()) return;
    upsertDraftIntoEntries(draft);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  const handleGenerateSummary = async () => {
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
  };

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
      <main className="flex-1 min-w-0 flex pt-14 lg:pt-0 h-screen overflow-hidden">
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
                onUpdateSettings={setSettings}
                onResetDemoData={handleResetDemoData}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
