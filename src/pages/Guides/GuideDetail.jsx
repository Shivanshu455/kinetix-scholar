import React from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { GUIDES } from '../../data/guides.js';
import NotFound from '../NotFound.jsx';

function renderBody(body) {
  if (typeof body === 'string') return body;
  return body.map((part, idx) => {
    if (typeof part === 'string') {
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    }
    if (part.external) {
      return (
        <a
          key={idx}
          href={part.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--color-blue)] underline underline-offset-2 py-2.5 hover:text-[var(--color-blue-hover)]"
        >
          {part.label}
        </a>
      );
    }
    return (
      <Link
        key={idx}
        to={part.to}
        className="text-[var(--color-blue)] underline underline-offset-2 py-2.5 hover:text-[var(--color-blue-hover)]"
      >
        {part.label}
      </Link>
    );
  });
}

export default function GuideDetail() {
  const { slug } = useParams();
  const guide = GUIDES.find((g) => g.slug === slug);

  if (!guide) {
    return <NotFound />;
  }

  return (
    <div className="flex-1 flex flex-col">
      <PageHeader title={guide.title} tint="blue">
        <p className="text-xs text-[var(--color-ink-soft)]">
          Last updated: {guide.updated}
        </p>
      </PageHeader>
      <main className="flex-1 max-w-[1100px] w-full mx-auto px-5 py-8">
        <article className="max-w-[720px] space-y-6 text-sm sm:text-base text-[var(--color-ink)] leading-relaxed">
          <p className="text-[var(--color-ink-soft)]">{guide.intro}</p>

          <ol className="list-decimal pl-5 space-y-6 marker:font-serif marker:font-bold marker:text-[var(--color-ink)]">
            {guide.steps.map((step) => (
              <li key={step.heading} className="space-y-1.5 pl-1">
                <h2 className="font-serif text-xl font-bold text-[var(--color-ink)]">
                  {step.heading}
                </h2>
                <p className="text-[var(--color-ink-soft)]">{renderBody(step.body)}</p>
              </li>
            ))}
          </ol>

          <p className="pt-4 border-t border-[var(--color-line)] text-[var(--color-ink-soft)]">
            {guide.closingNote}
          </p>
        </article>
      </main>
    </div>
  );
}
