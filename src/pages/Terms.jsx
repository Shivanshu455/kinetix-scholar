import React from 'react';
import LegalPageLayout from '../components/ui/LegalPageLayout.jsx';
import EmailLink from '../components/ui/EmailLink.jsx';

export default function Terms() {
  return (
    <LegalPageLayout title="Terms" showLastUpdated={true}>
      <h2>Using this site</h2>
      <p>
        Kinetix Scholar is a free information site. It is provided as it is, without any warranty. Information may be incomplete, out of date or wrong.
      </p>

      <h2>Check official sources</h2>
      <p>
        Deadlines, fees, prices, eligibility and submission rules change often. Always confirm them on the official website of the conference, journal, publisher or tool before you rely on them. Nothing here is academic, legal or financial advice.
      </p>

      <h2>Links and other people's content</h2>
      <p>
        Links go to third-party sites that we do not control and are not responsible for. Templates, software, names and trademarks belong to their owners. IEEE, ACM, Springer, Elsevier and other names are used only to identify their templates, events or services. Kinetix Scholar is not affiliated with them.
      </p>

      <h2>Fair use of the site</h2>
      <p>
        Do not try to disrupt the site, or scrape it so heavily that it slows down for others.
      </p>

      <h2>Changes</h2>
      <p>
        Content and these terms may change or be removed at any time. The date at the top of this page shows when it was last updated.
      </p>

      <h2>Contact</h2>
      <p>
        Questions: <EmailLink subject="Kinetix Scholar: question about the terms" />.
      </p>
    </LegalPageLayout>
  );
}
