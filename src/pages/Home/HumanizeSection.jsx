import React from 'react';
import { ExternalLink } from 'lucide-react';

const HUMANIZE_SERVERS = [
  {
    name: 'Server Node 1',
    host: 'turnitout1.streamlit.app',
    url: 'https://turnitout1.streamlit.app',
    desc: 'High-speed dedicated cluster mirror'
  },
  {
    name: 'Server Node 2',
    host: 'turnitout2.streamlit.app',
    url: 'https://turnitout2.streamlit.app',
    desc: 'High-speed dedicated cluster mirror'
  },
  {
    name: 'Server Node 3',
    host: 'turnitout3.streamlit.app',
    url: 'https://turnitout3.streamlit.app',
    desc: 'High-speed dedicated cluster mirror'
  },
  {
    name: 'Server Node 4',
    host: 'turnitout4.streamlit.app',
    url: 'https://turnitout4.streamlit.app',
    desc: 'High-speed dedicated cluster mirror'
  },
  {
    name: 'Server Node 5',
    host: 'turnitout5.streamlit.app',
    url: 'https://turnitout5.streamlit.app',
    desc: 'High-speed dedicated cluster mirror'
  },
  {
    name: 'Server Node 6',
    host: 'turnitout6.streamlit.app',
    url: 'https://turnitout6.streamlit.app',
    desc: 'High-speed dedicated cluster mirror'
  },
  {
    name: 'Server Node 7',
    host: 'turnitout7.streamlit.app',
    url: 'https://turnitout7.streamlit.app',
    desc: 'High-speed dedicated cluster mirror'
  },
  {
    name: 'Main Server (Heart)',
    host: 'turnitout.streamlit.app',
    url: 'https://turnitout.streamlit.app',
    desc: 'Resilient cluster anchor & active heart'
  }
];

export default function HumanizeSection({ className = '' }) {
  return (
    <section className={className}>
      <div className="flex items-baseline justify-between gap-4 mb-6">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-ink)] min-h-[44px] inline-flex items-center">
          Humanize
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {HUMANIZE_SERVERS.map((server) => (
          <a
            key={server.url}
            href={server.url}
            target="_blank"
            rel="noopener noreferrer"
            title={server.desc}
            className="min-h-[44px] flex items-center justify-between gap-3 px-3.5 py-2.5 bg-white border border-[var(--color-line)] hover:border-[#b8b5ad] rounded-[6px] transition-colors group"
          >
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--color-ink)] truncate">
                {server.name}
              </div>
              <div className="text-sm text-[var(--color-blue)] group-hover:underline truncate">
                {server.host}
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-[var(--color-ink-soft)] shrink-0" />
          </a>
        ))}
      </div>
    </section>
  );
}
