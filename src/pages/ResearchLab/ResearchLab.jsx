import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import StackArchitectSection from './StackArchitectSection.jsx';
import PicoBuilderSection from './PicoBuilderSection.jsx';
import ManuscriptAuditorSection from './ManuscriptAuditorSection.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';

export default function ResearchLab() {
  const { isDark, checkedAuditIds, setCheckedAuditIds, toggleAuditItem } = useApp();

  const availableUtilities = [
    {
      title: 'Search string builder',
      href: '#search-string-builder',
      desc: 'Build Boolean queries for PubMed, Scopus, and Web of Science, or open plain searches in Google Scholar and Semantic Scholar.'
    },
    {
      title: 'Pre-submission checklist',
      href: '#pre-submission-checklist',
      desc: 'Check titles, abstracts, methods, figures, and disclosures in your browser before submitting.'
    },
    {
      title: 'Deadline tracker',
      to: '/utilities/deadline-tracker',
      desc: 'Save submission dates in your browser and export calendar files (.ics) with reminders.'
    },
    {
      title: 'BibTeX cleaner',
      to: '/utilities/bibtex-cleaner',
      desc: 'Remove duplicates and empty fields and protect capital letters in titles in your browser.'
    },
    {
      title: 'Word and character counter',
      to: '/utilities/word-counter',
      desc: 'Count words, characters, sentences, and paragraphs and check an abstract against a word limit.'
    },
    {
      title: 'CSV to LaTeX table',
      to: '/utilities/csv-to-latex',
      desc: 'Turn Excel or CSV tables into booktabs LaTeX code with escaping and bold best values.'
    }
  ];

  const cardClass =
    'block p-5 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] hover:border-[var(--color-blue)] transition-colors space-y-1.5';

  return (
    <div className="flex-1 flex flex-col">
      <PageHeader
        title="Free utilities"
        description="Small tools that run in your browser. Nothing you type is sent anywhere."
        tint="green"
      />

      <main className="flex-1 max-w-[1100px] w-full mx-auto px-5 py-8 space-y-12">
        <section aria-label="Available utilities" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableUtilities.map((util) =>
            util.to ? (
              <Link key={util.to} to={util.to} className={cardClass}>
                <h2 className="font-serif text-lg font-bold text-[var(--color-ink)]">
                  {util.title}
                </h2>
                <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
                  {util.desc}
                </p>
              </Link>
            ) : (
              <a key={util.href} href={util.href} className={cardClass}>
                <h2 className="font-serif text-lg font-bold text-[var(--color-ink)]">
                  {util.title}
                </h2>
                <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed">
                  {util.desc}
                </p>
              </a>
            )
          )}
        </section>

        <PicoBuilderSection />

        <ManuscriptAuditorSection
          checkedAuditIds={checkedAuditIds}
          onToggleAuditItem={toggleAuditItem}
          onClearAudit={() => setCheckedAuditIds([])}
        />

        <StackArchitectSection isDark={isDark} />
      </main>
    </div>
  );
}
