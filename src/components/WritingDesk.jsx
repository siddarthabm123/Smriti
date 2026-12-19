import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Save,
  Check,
  Sparkles,
  FileText,
  Wand2,
  Loader2,
  PanelRightOpen,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { QUICK_CHIPS } from '../data/seedEntries';
import { cleanVoiceTranscript } from '../services/aiEngine';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function detectLiveMood(text) {
  const lower = text.toLowerCase();
  if (!text.trim()) return { label: 'Awaiting thoughts', color: '#9CA3AF' };
  if (/breakthrough|solved|fixed|excited|energized|pr|personal best|inspired/.test(lower)) {
    return { label: 'Energized & Focused', color: '#F5B742' };
  }
  if (/calm|coffee|peace|reset|grateful|grounded/.test(lower)) {
    return { label: 'Calm & Grounded', color: '#4ECDC4' };
  }
  if (/drained|tired|exhausted|stuck|429|frustrating|late|fatigue/.test(lower)) {
    return { label: 'Low Energy / Strained', color: '#FF6B6B' };
  }
  return { label: 'Reflective & Steady', color: '#4ECDC4' };
}

export default function WritingDesk({
  draft,
  onChangeDraft,
  onSaveEntry,
  onGenerateSummary,
  isSummarizing,
  settings,
  savedFeedback,
  onOpenMobileDrawer,
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [isCleaningVoice, setIsCleaningVoice] = useState(false);
  const [voiceFallbackOpen, setVoiceFallbackOpen] = useState(false);
  const [voiceFallbackText, setVoiceFallbackText] = useState('');
  const [voiceStatus, setVoiceStatus] = useState('');
  const recognitionRef = useRef(null);

  const wordCount = draft.content.trim()
    ? draft.content.trim().split(/\s+/).length
    : 0;
  const liveMood = detectLiveMood(draft.content);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const toggleChip = (chipId) => {
    const exists = draft.chips.includes(chipId);
    const next = exists
      ? draft.chips.filter((c) => c !== chipId)
      : [...draft.chips, chipId];
    onChangeDraft({ ...draft, chips: next });
  };

  const handleVoiceCleanAndAppend = async (rawText) => {
    if (!rawText.trim()) return;
    setIsCleaningVoice(true);
    setVoiceStatus('Polishing dictation into clean prose...');
    try {
      const cleaned = await cleanVoiceTranscript(rawText, settings);
      const separator = draft.content.trim() ? '\n\n' : '';
      onChangeDraft({
        ...draft,
        content: `${draft.content.trim()}${separator}${cleaned}`,
      });
      setVoiceStatus('Voice note added');
      setTimeout(() => setVoiceStatus(''), 2500);
    } catch {
      const separator = draft.content.trim() ? '\n\n' : '';
      onChangeDraft({
        ...draft,
        content: `${draft.content.trim()}${separator}${rawText}`,
      });
    } finally {
      setIsCleaningVoice(false);
    }
  };

  const handleMicClick = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Graceful fallback for browsers without Web Speech API
      setVoiceFallbackOpen(true);
      return;
    }

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.continuous = true;

      let collected = '';
      recognition.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          if (event.results[i].isFinal) {
            collected += ` ${event.results[i][0].transcript}`;
          }
        }
      };

      recognition.onerror = () => {
        setIsRecording(false);
        setVoiceFallbackOpen(true);
      };

      recognition.onend = () => {
        setIsRecording(false);
        if (collected.trim()) {
          handleVoiceCleanAndAppend(collected.trim());
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
      setVoiceStatus('Listening... click mic again to finish');
    } catch {
      setIsRecording(false);
      setVoiceFallbackOpen(true);
    }
  };

  const handleLoadSampleDump = () => {
    onChangeDraft({
      ...draft,
      title: 'Evening Build Session & Gen AI Demo Prep',
      chips: ['Coding', 'Study', 'Idea'],
      content: `Spent two focused hours refining the Smriti dual-mode AI pipeline and testing the Recharts mood trend graph. Everything renders smoothly with zero console errors.

Also reviewed my notes on Retrieval-Augmented Generation (RAG) chunking strategies for tomorrow's viva. Feeling energized about how clean the Warm Dusk palette looks on desktop and mobile.

Need to export the Weekly Digest as a printable PDF and double-check the Gemini API key toggle in Settings.`,
    });
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col h-full overflow-y-auto px-5 sm:px-8 lg:px-12 py-8">
      {/* Top Editorial Greeting */}
      <div className="max-w-3xl w-full mx-auto">
        <div className="flex items-center justify-between gap-4 mb-2">
          <span className="font-mono text-xs uppercase tracking-widest text-[#9CA3AF]">
            {todayFormatted}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleLoadSampleDump}
              className="text-xs font-mono px-2.5 py-1 rounded-lg border border-[#262B36] text-[#9CA3AF] hover:text-[#F5B742] hover:border-[#F5B742]/40 transition-colors"
              title="Insert a realistic sample entry"
            >
              + Sample Note
            </button>
            <button
              onClick={onOpenMobileDrawer}
              className="xl:hidden flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg bg-[#171A21] border border-[#262B36] text-[#F5B742]"
            >
              <PanelRightOpen className="w-3.5 h-3.5" />
              AI Drawer
            </button>
          </div>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl text-[#F3F4F6] tracking-tight mb-2">
          {getGreeting()}, {settings.userName || 'Friend'}.
        </h1>
        <p className="text-sm text-[#9CA3AF] mb-7">
          {settings.dailyPrompt}
        </p>

        {/* Entry Title */}
        <input
          type="text"
          value={draft.title}
          onChange={(e) => onChangeDraft({ ...draft, title: e.target.value })}
          placeholder="Give today's entry a headline..."
          className="w-full bg-transparent font-serif text-2xl sm:text-3xl text-[#F3F4F6] placeholder-[#9CA3AF]/40 focus:outline-none border-b border-[#262B36] focus:border-[#F5B742]/60 pb-3 mb-5 transition-colors"
        />

        {/* Quick-Entry Activity Chips */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#9CA3AF] mr-1">
            Focus:
          </span>
          {QUICK_CHIPS.map((chip) => {
            const active = draft.chips.includes(chip.id);
            return (
              <button
                key={chip.id}
                onClick={() => toggleChip(chip.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all border ${
                  active
                    ? 'bg-[#1D212B] text-[#F3F4F6]'
                    : 'bg-transparent text-[#9CA3AF] border-[#262B36] hover:border-[#3A4152] hover:text-[#F3F4F6]'
                }`}
                style={
                  active
                    ? {
                        borderColor: chip.color,
                        boxShadow: `0 0 0 1px ${chip.color}33`,
                      }
                    : undefined
                }
              >
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full mr-1.5"
                  style={{ backgroundColor: chip.color }}
                />
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Distraction-Free Writing Surface */}
        <div className="editorial-card p-5 sm:p-6 mb-5 focus-within:border-[#F5B742]/50">
          <textarea
            value={draft.content}
            onChange={(e) =>
              onChangeDraft({ ...draft, content: e.target.value })
            }
            rows={13}
            placeholder="Write freely, paste messy bullet points, or tap the mic for a Voice Quick Dump..."
            className="w-full bg-transparent text-[#F3F4F6] placeholder-[#9CA3AF]/40 text-[15px] leading-relaxed resize-y focus:outline-none min-h-[260px]"
          />

          {/* Bottom Desk Telemetry & Actions */}
          <div className="pt-4 mt-4 border-t border-[#262B36] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="font-mono text-[#9CA3AF] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                {wordCount} words
              </span>
              <span className="flex items-center gap-1.5 text-[#9CA3AF]">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: liveMood.color }}
                />
                <span className="font-mono text-[11px]">{liveMood.label}</span>
              </span>
              {voiceStatus && (
                <span className="font-mono text-[11px] text-[#F5B742]">
                  {voiceStatus}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {/* Voice / Quick Dump Mic Button */}
              <button
                onClick={handleMicClick}
                disabled={isCleaningVoice}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                  isRecording
                    ? 'bg-[#FF6B6B]/15 border-[#FF6B6B] text-[#FF6B6B] animate-pulse'
                    : 'bg-[#1D212B] border-[#262B36] text-[#F3F4F6] hover:border-[#F5B742]/50'
                }`}
                title="Dictate entry via microphone (or simulated voice dump)"
              >
                {isCleaningVoice ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F5B742]" />
                ) : isRecording ? (
                  <MicOff className="w-3.5 h-3.5" />
                ) : (
                  <Mic className="w-3.5 h-3.5 text-[#F5B742]" />
                )}
                <span>{isRecording ? 'Stop Mic' : 'Voice Dump'}</span>
              </button>

              {/* Save Entry */}
              <button
                onClick={onSaveEntry}
                disabled={!draft.content.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium bg-[#1D212B] border border-[#262B36] text-[#F3F4F6] hover:border-[#4ECDC4]/60 disabled:opacity-40 transition-all"
              >
                {savedFeedback ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#4ECDC4]" />
                    <span className="text-[#4ECDC4]">Saved</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5 text-[#4ECDC4]" />
                    <span>Save Entry</span>
                  </>
                )}
              </button>

              {/* Quick Summarize Trigger (also in drawer) */}
              <button
                onClick={onGenerateSummary}
                disabled={isSummarizing || draft.content.trim().length < 12}
                className="xl:hidden flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#F5B742] text-[#0F1115] hover:bg-[#f7c564] disabled:opacity-40 transition-all"
              >
                {isSummarizing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Summarize</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Graceful Voice-to-Diary Fallback Modal */}
      <AnimatePresence>
        {voiceFallbackOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="editorial-card max-w-lg w-full p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-serif text-2xl text-[#F3F4F6] flex items-center gap-2">
                  <Wand2 className="w-5 h-5 text-[#F5B742]" />
                  Voice Quick Dump
                </h3>
                <button
                  onClick={() => setVoiceFallbackOpen(false)}
                  className="text-xs font-mono text-[#9CA3AF] hover:text-[#F3F4F6]"
                >
                  ESC
                </button>
              </div>
              <p className="text-xs text-[#9CA3AF] mb-4">
                Browser microphone access isn’t active here—paste or type a messy spoken transcript below (or load a sample), and Smriti will clean filler words into crisp diary prose.
              </p>
              <textarea
                value={voiceFallbackText}
                onChange={(e) => setVoiceFallbackText(e.target.value)}
                rows={4}
                placeholder='e.g. "um so today I like spent two hours fixing the react chart and uh went for a run, need to finish slides tomorrow"'
                className="w-full rounded-xl bg-[#0F1115] border border-[#262B36] p-3 text-sm text-[#F3F4F6] placeholder-[#9CA3AF]/40 focus:outline-none focus:border-[#F5B742] mb-4"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() =>
                    setVoiceFallbackText(
                      'um so today I basically spent like two hours debugging the RAG pipeline and uh finally got the embeddings working, then went for a quick 30 minute walk, need to prep the presentation slides tomorrow'
                    )
                  }
                  className="text-xs font-mono text-[#4ECDC4] hover:underline"
                >
                  Load messy voice sample
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setVoiceFallbackOpen(false)}
                    className="px-3.5 py-2 rounded-xl text-xs text-[#9CA3AF] hover:text-[#F3F4F6]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      const txt = voiceFallbackText;
                      setVoiceFallbackOpen(false);
                      setVoiceFallbackText('');
                      await handleVoiceCleanAndAppend(txt);
                    }}
                    disabled={!voiceFallbackText.trim()}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#F5B742] text-[#0F1115] hover:bg-[#f7c564] disabled:opacity-40"
                  >
                    Clean & Insert
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
