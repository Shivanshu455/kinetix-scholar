import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import DeadlineDateBlock from '../../components/DeadlineDateBlock.jsx';
import { formatDateRange, formatCheckedOnText } from '../../utils/dates.js';

export default function IeeeConferenceCard({ conf, onTrackDeadline }) {
  const [trackStatus, setTrackStatus] = useState(null);

  const datesText = formatDateRange(conf.startDate, conf.endDate);
  const checkedText = formatCheckedOnText(conf.checkedOn);
  const recordText = conf.recordNumber || 'See IEEE conference search';

  const handleTrackClick = () => {
    if (!onTrackDeadline) return;
    const shortName = (conf.name || '').split(' (')[0].trim();
    const title = `${shortName} paper deadline`.slice(0, 100).trim();
    const res = onTrackDeadline(
      {
        name: title,
        date: conf.deadline,
        link: conf.officialUrl,
        note: 'Confirm the deadline on the official site.'
      },
      { customId: `ieee-${conf.id}`, allowSessionFallback: false }
    );
    setTrackStatus(res.status);
  };

  return (
    <Card as="article" className="!p-5 bg-white flex flex-col justify-between">
      <div className="flex flex-col md:flex-row gap-5 items-start">
        {conf.deadline && <DeadlineDateBlock deadlineStr={conf.deadline} />}

        <div className="flex-1 min-w-0 space-y-3">
          <a
            href={conf.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-serif text-lg font-semibold text-[var(--color-ink)] leading-snug hover:underline block"
          >
            {conf.name}
          </a>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div>
              <dt className="text-xs text-[var(--color-ink-soft)]">Location</dt>
              <dd className="text-[var(--color-ink)] mt-0.5">{conf.city}, {conf.state}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--color-ink-soft)]">Conference dates</dt>
              <dd className="text-[var(--color-ink)] mt-0.5">{datesText}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--color-ink-soft)]">IEEE record number</dt>
              <dd className="text-[var(--color-ink)] mt-0.5">{recordText}</dd>
            </div>
            {conf.sponsorship && (
              <div>
                <dt className="text-xs text-[var(--color-ink-soft)]">Sponsorship</dt>
                <dd className="text-[var(--color-ink)] mt-0.5">{conf.sponsorship}</dd>
              </div>
            )}
            {conf.mode && (
              <div>
                <dt className="text-xs text-[var(--color-ink-soft)]">Format</dt>
                <dd className="text-[var(--color-ink)] mt-0.5">{conf.mode}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--color-line)] flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleTrackClick}
            className="min-h-[44px] px-3.5 py-2 rounded-[6px] text-xs font-medium border border-[var(--color-blue)] bg-white text-[var(--color-blue)] hover:bg-[var(--color-blue-tint)] cursor-pointer"
          >
            Track this deadline
          </button>

          <div className="flex flex-wrap items-center gap-4">
            {checkedText && (
              <span className="text-xs text-[var(--color-ink-soft)]">{checkedText}</span>
            )}
            <a
              href={conf.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-blue)] hover:underline"
            >
              <span>Open official site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div aria-live="polite" className="text-xs text-[var(--color-ink-soft)]">
          {trackStatus === 'added' && (
            <>
              Added to your tracker.{' '}
              <Link to="/utilities/deadline-tracker" className="text-[var(--color-blue)] hover:underline font-medium">
                View tracker
              </Link>
            </>
          )}
          {trackStatus === 'duplicate' && (
            <>
              Already in your tracker.{' '}
              <Link to="/utilities/deadline-tracker" className="text-[var(--color-blue)] hover:underline font-medium">
                View tracker
              </Link>
            </>
          )}
          {trackStatus === 'limit' && 'You have reached the limit of 100 deadlines.'}
          {trackStatus === 'blocked' && 'Your browser is blocking storage, so this could not be saved.'}
        </div>
      </div>
    </Card>
  );
}
