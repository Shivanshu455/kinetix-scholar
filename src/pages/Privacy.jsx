import React from 'react';
import LegalPageLayout from '../components/ui/LegalPageLayout.jsx';
import EmailLink from '../components/ui/EmailLink.jsx';

export default function Privacy() {
  return (
    <LegalPageLayout title="Privacy" showLastUpdated={true}>
      <p>
        Kinetix Scholar has no accounts and does not ask you for personal information.
      </p>

      <h2>What stays in your browser</h2>
      <p>
        Saved tools, checklist progress and any deadlines you add are kept in your browser's local storage on your own device. They are not sent to the site owner or anyone else. Clearing your browser data removes them.
      </p>

      <h2>Text you type into the utilities</h2>
      <p>
        The utilities on this site run in your browser. Text you type or paste into them is not uploaded. If a utility ever needs to contact another service, its page will say so.
      </p>

      <h2>Hosting and logs</h2>
      <p>
        The site is hosted on Vercel. Like most hosting providers, Vercel may keep basic technical logs, such as IP addresses and the pages requested, to run and secure the service. Vercel's own privacy policy applies to that data.
      </p>

      <h2>Cookies and analytics</h2>
      <p>
        This site does not set cookies and does not currently use analytics. If that changes, this page will be updated first. Fonts are served from this site, not from a third party.
      </p>

      <h2>Links to other sites</h2>
      <p>
        Links go to third-party sites that have their own privacy policies. We do not control them.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about privacy: <EmailLink subject="Kinetix Scholar: privacy question" />.
      </p>
    </LegalPageLayout>
  );
}
