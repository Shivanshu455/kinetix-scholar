import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { GUIDES } from '../../data/guides.js';

export default function GuidesHub() {
  return (
    <div className="flex-1 flex flex-col">
      <PageHeader
        title="Guides"
        description="Short guides for getting a paper ready to submit."
        tint="blue"
      />
      <main className="flex-1 max-w-[1100px] w-full mx-auto px-5 py-8">
        <div className="max-w-[720px]">
          <ul className="divide-y divide-[var(--color-line)] border-t border-b border-[var(--color-line)]">
            {GUIDES.map((guide) => (
              <li
                key={guide.slug}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <h2 className="font-serif text-lg font-bold text-[var(--color-ink)]">
                    {guide.title}
                  </h2>
                  <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
                    {guide.description}
                  </p>
                </div>
                <Link
                  to={`/guides/${guide.slug}`}
                  className="min-h-[44px] inline-flex items-center text-sm font-medium text-[var(--color-blue)] hover:underline shrink-0"
                >
                  Read the guide
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
