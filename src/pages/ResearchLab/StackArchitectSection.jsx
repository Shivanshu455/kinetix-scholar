import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { STACK_ARCHITECT_PRESETS } from '../../data/presets.js';
import { ACADEMIC_TEMPLATES } from '../../data/templates.js';
import { ALL_TOOLS } from '../../data/tools.js';

export default function StackArchitectSection() {
  const navigate = useNavigate();
  const { setInspectTemplate } = useApp();
  const [selectedStackPresetId, setSelectedStackPresetId] = useState('stack-q1-empirical');

  const activeStackPreset = useMemo(
    () =>
      STACK_ARCHITECT_PRESETS.find((s) => s.id === selectedStackPresetId) ||
      STACK_ARCHITECT_PRESETS[0],
    [selectedStackPresetId]
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Suggested tool stacks
          </h2>
          <p className="text-sm text-[var(--color-ink-soft)] mt-1">
            Common software combinations by paper type.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {STACK_ARCHITECT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setSelectedStackPresetId(preset.id)}
              className={`px-3 py-2 rounded-[6px] text-sm font-medium border transition-colors cursor-pointer min-h-[44px] ${
                selectedStackPresetId === preset.id
                  ? 'bg-[var(--color-navy)] text-white border-[var(--color-navy)]'
                  : 'bg-[var(--color-surface)] text-[var(--color-ink)] border-[var(--color-line)] hover:border-[#b8b5ad]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--color-line)]">
          <div>
            <h3 className="font-serif text-lg font-bold text-[var(--color-ink)]">
              {activeStackPreset.label}
            </h3>
            <p className="text-sm mt-1 text-[var(--color-ink-soft)]">
              Field: {activeStackPreset.field}. Estimated timeline: {activeStackPreset.duration}.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const tpl = ACADEMIC_TEMPLATES.find(
                (t) => t.id === activeStackPreset.recommendedTemplateId
              );
              if (tpl) setInspectTemplate(tpl);
            }}
            className="px-3.5 py-2 rounded-[6px] text-sm font-medium border border-[var(--color-line)] bg-white text-[var(--color-blue)] hover:border-[#b8b5ad] cursor-pointer min-h-[44px]"
          >
            View template for this stack
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeStackPreset.architecture.map((step) => {
            const matchedTool = ALL_TOOLS.find(
              (t) => t.name.toLowerCase() === step.toolName.toLowerCase()
            );
            return (
              <div
                key={step.stage}
                className="p-4 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-page)] flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="text-sm font-mono font-medium text-[var(--color-ink-soft)]">
                    {step.stage}
                  </span>
                  <div className="text-sm font-semibold mt-1 text-[var(--color-ink)]">
                    {step.toolName}
                  </div>
                  <p className="text-sm mt-1 leading-relaxed text-[var(--color-ink-soft)]">
                    {step.reason}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--color-line)] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/ai-research-tools?q=${encodeURIComponent(step.toolName)}`)}
                    className="min-h-[44px] inline-flex items-center text-sm font-medium text-[var(--color-ink-soft)] hover:text-[var(--color-ink)] cursor-pointer"
                  >
                    Find in directory
                  </button>
                  {matchedTool && (
                    <a
                      href={matchedTool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] inline-flex items-center gap-1 text-sm font-medium text-[var(--color-blue)] hover:text-[var(--color-blue-hover)] hover:underline"
                    >
                      <span>Open tool</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
