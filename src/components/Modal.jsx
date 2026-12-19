import React, { useEffect, useRef } from 'react';
import { X, ExternalLink } from 'lucide-react';
import Tag from './ui/Tag.jsx';
import Button from './ui/Button.jsx';

export default function Modal({
  inspectTool,
  onCloseTool,
  inspectTemplate,
  onCloseTemplate
}) {
  const active = Boolean(inspectTool || inspectTemplate);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!active) {
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
      return undefined;
    }

    if (!previousFocusRef.current) {
      previousFocusRef.current = document.activeElement;
    }

    const frame = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (inspectTool) onCloseTool();
        if (inspectTemplate) onCloseTemplate();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = [...dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )];
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [active, inspectTool, inspectTemplate, onCloseTool, onCloseTemplate]);

  if (!active) return null;

  const isTool = Boolean(inspectTool);
  const handleClose = isTool ? onCloseTool : onCloseTemplate;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      onClick={handleClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-heading"
        onClick={(e) => e.stopPropagation()}
        className={`w-full rounded-[6px] border border-[#e4e2dc] bg-white p-6 space-y-4 text-[#1a1a1a] ${
          isTool ? 'max-w-lg' : 'max-w-xl max-h-[85vh] overflow-y-auto'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {isTool ? (
              <Tag>{inspectTool.category}</Tag>
            ) : (
              <>
                <Tag>{inspectTemplate.publisher}</Tag>
                <Tag>{inspectTemplate.formatBadge}</Tag>
              </>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleClose}
            className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-[6px] text-[#5c5c5c] hover:text-[#1a1a1a] hover:bg-[#f5f4f0] inline-flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 id="modal-heading" className="font-serif text-xl font-bold">
          {isTool ? inspectTool.name : inspectTemplate.name}
        </h3>
        <p className="text-sm text-[#5c5c5c] leading-relaxed">
          {isTool ? inspectTool.desc : inspectTemplate.desc}
        </p>

        {isTool ? (
          <>
            <div className="text-sm text-[#5c5c5c]">
              Research stage: <span className="font-medium text-[#1a1a1a]">{inspectTool.stage}</span>
            </div>
            <div className="pt-3 border-t border-[#e4e2dc] flex justify-end gap-2">
              <Button
                as="a"
                href={inspectTool.url}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                className="text-sm"
              >
                <span>Open official website</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-2">
              <div className="text-sm font-semibold text-[#1a1a1a]">
                Manuscript sections in this template:
              </div>
              <div className="space-y-1.5">
                {inspectTemplate.sections.map((sec) => (
                  <div key={sec} className="p-2.5 rounded-[4px] bg-[#fafaf7] border border-[#e4e2dc] text-sm text-[#1a1a1a]">
                    {sec}
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-3 border-t border-[#e4e2dc] flex flex-wrap items-center justify-end gap-2">
              <Button
                as="a"
                href={inspectTemplate.overleafUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                className="text-sm"
              >
                <span>Open in Overleaf</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
              <Button
                as="a"
                href={inspectTemplate.officialDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                className="text-sm"
              >
                <span>Download from publisher</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
