import React from 'react';
import LegalPageLayout from '../components/ui/LegalPageLayout.jsx';
import EmailLink from '../components/ui/EmailLink.jsx';
import { SITE_CONFIG } from '../config/site.js';

export default function About() {
  return (
    <LegalPageLayout title="About Kinetix Scholar" showLastUpdated={false}>
      <p>
        Kinetix Scholar is a free website for students and early-career researchers who are getting a paper ready to submit. It collects official publisher templates, a directory of research software, a list of IEEE conferences in India and small utilities that run in your browser. There are no accounts and no ads.
      </p>

      <h2>Who runs it</h2>
      <p>
        Kinetix Scholar is built and maintained by {SITE_CONFIG.ownerName}, an independent developer. It is a personal project. It is not affiliated with IEEE, ACM, Springer, Elsevier or any other publisher, conference or tool listed here.
      </p>

      <h2>How listings are chosen</h2>
      <p>
        Tools are included if they are used for research or academic writing and the link goes to the official site. Links are checked with a script and spot-checked by hand. Some entries show their price as "Not checked" because it has not been confirmed. Conferences are listed only after they are found in IEEE's conference search and the details are matched to the organizer's website. Each entry shows the date it was last checked. Prices, deadlines and rules change, so confirm them on the official site before you rely on them.
      </p>

      <h2>How this site was made</h2>
      <p>
        The code and text of this site were developed with the help of AI tools. The person who runs it reviews what is published, but mistakes are possible. If you find one, please tell us.
      </p>

      <h2>Contact, corrections and suggestions</h2>
      <p>
        Email <EmailLink subject="Kinetix Scholar: correction or suggestion" /> to report a broken link, a wrong date or a missing tool, or to suggest a conference. The source code is on{' '}
        <a
          href={SITE_CONFIG.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--color-blue)] hover:underline"
        >
          GitHub
        </a>
        .
      </p>
    </LegalPageLayout>
  );
}
