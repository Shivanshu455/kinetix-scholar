import React from 'react';
import PageHeader from './PageHeader.jsx';
import { SITE_CONFIG } from '../../config/site.js';

export default function LegalPageLayout({ title, showLastUpdated = true, children }) {
  return (
    <div className="flex-1 flex flex-col">
      <PageHeader title={title} tint="white" />
      <main className="flex-1 max-w-[1100px] w-full mx-auto px-5 py-8">
        <div className="max-w-[720px] space-y-6 text-sm sm:text-base text-[var(--color-ink)] leading-relaxed [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[var(--color-ink)] [&_h2]:pt-2 [&_p]:text-[var(--color-ink-soft)] [&_ol]:text-[var(--color-ink-soft)]">
          {showLastUpdated && (
            <p className="text-xs text-[var(--color-ink-soft)]">
              Last updated: {SITE_CONFIG.lastUpdated}
            </p>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
