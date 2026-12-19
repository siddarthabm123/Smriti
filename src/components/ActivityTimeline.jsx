import React, { useState } from 'react';
import { Calendar, Edit3, Trash2, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatReadableDate, QUICK_CHIPS } from '../data/seedEntries';

export default function ActivityTimeline({ entries, onLoadInEditor, onDeleteEntry }) {
  const [expandedId, setExpandedId] = useState(entries[0]?.id || null);

  const sorted = [...entries].sort((a, b) => (a.date < b.date ? 1 : -1));

  const getChipColor = (chipId) =>
    QUICK_CHIPS.find((c) => c.id === chipId)?.color || '#9CA3AF';

  return (
    <div className="flex-1 overflow-y-auto px-5 sm:px-8 lg:px-10 py-8">
      <div className="max-w-4xl mx-auto">
        <span className="font-mono text-xs uppercase tracking-widest text-[#4ECDC4]">
          Chronological Log
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#F3F4F6] mt-1 mb-7">
          Activity Timeline
        </h1>

        {sorted.length === 0 ? (
          <div className="editorial-card p-10 text-center text-[#9CA3AF]">
            No diary entries yet. Head to Today’s Entry to write your first note.
          </div>
        ) : (
          <div className="relative pl-6 border-l border-[#262B36] space-y-6">
            {sorted.map((entry, idx) => {
              const isExpanded = expandedId === entry.id;
              const energy = entry.summary?.energyScore;
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="relative"
                >
                  {/* Timeline node */}
                  <span className="absolute -left-[31px] top-6 w-3 h-3 rounded-full bg-[#0F1115] border-2 border-[#F5B742]" />

                  <div className="editorial-card p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                      <div>
                        <div className="flex items-center gap-3 text-xs font-mono text-[#9CA3AF] mb-1">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#F5B742]" />
                            {formatReadableDate(entry.date)}
                          </span>
                          {energy && (
                            <span className="flex items-center gap-1 text-[#4ECDC4]">
                              <Zap className="w-3 h-3" /> {energy}/10
                            </span>
                          )}
                          {entry.summary?.mood && (
                            <span className="text-[#9CA3AF]">• {entry.summary.mood}</span>
                          )}
                        </div>
                        <h2 className="font-serif text-2xl text-[#F3F4F6]">
                          {entry.title || 'Untitled Entry'}
                        </h2>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onLoadInEditor(entry)}
                          className="p-2 rounded-lg bg-[#0F1115] border border-[#262B36] text-[#9CA3AF] hover:text-[#F5B742] hover:border-[#F5B742]/40 transition-colors"
                          title="Open in Writing Desk"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteEntry(entry.id)}
                          className="p-2 rounded-lg bg-[#0F1115] border border-[#262B36] text-[#9CA3AF] hover:text-[#FF6B6B] hover:border-[#FF6B6B]/40 transition-colors"
                          title="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Chips */}
                    {entry.chips?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {entry.chips.map((c) => (
                          <span
                            key={c}
                            className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[#0F1115] border border-[#262B36]"
                            style={{ color: getChipColor(c) }}
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* TL;DR or snippet */}
                    <p className="text-sm text-[#9CA3AF] leading-relaxed mb-3 whitespace-pre-line">
                      {entry.summary?.tldr || entry.content.slice(0, 180)}
                    </p>

                    <button
                      onClick={() =>
                        setExpandedId(isExpanded ? null : entry.id)
                      }
                      className="text-xs font-mono text-[#F5B742] flex items-center gap-1 hover:underline"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" /> Hide full journal note
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" /> Read full journal note
                        </>
                      )}
                    </button>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-[#262B36] space-y-3">
                        <p className="text-sm text-[#F3F4F6]/90 whitespace-pre-line leading-relaxed">
                          {entry.content}
                        </p>
                        {entry.summary?.tags?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-2">
                            {entry.summary.tags.map((t) => (
                              <span
                                key={t}
                                className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#0F1115] text-[#4ECDC4]"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
