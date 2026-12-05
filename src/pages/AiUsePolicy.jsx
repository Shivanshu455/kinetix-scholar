import React from 'react';
import LegalPageLayout from '../components/ui/LegalPageLayout.jsx';
import EmailLink from '../components/ui/EmailLink.jsx';

export default function AiUsePolicy() {
  return (
    <LegalPageLayout title="AI-use policy" showLastUpdated={true}>
      <p>
        AI can help with parts of research and writing, but it makes mistakes. This page explains the habits this site encourages and how the site itself uses AI.
      </p>

      <h2>If you use AI in your research or writing</h2>
      <ol className="list-decimal pl-5 space-y-2">
        <li>
          Check every fact, number and citation an AI tool gives you against the original source. AI tools sometimes invent references.
        </li>
        <li>
          Read your target journal's, conference's and university's rules on AI. Many require you to disclose AI use, and the author guidelines usually say how.
        </li>
        <li>
          You are responsible for everything in your paper. Do not submit text you did not write or check, and never fabricate data or references.
        </li>
        <li>
          Give credit for other people's words and ideas. Quote and cite, or rewrite the idea in your own words and still cite the source.
        </li>
        <li>
          If you used AI for language editing or other help, say so in the way the venue asks.
        </li>
      </ol>

      <h2>AI detectors</h2>
      <p>
        AI detection and similarity tools are not perfectly reliable and can flag honest work. Keep your drafts, notes and version history so you can show how you wrote your paper. This site does not offer tools to hide copied or AI-generated text, and no tool here predicts the result of any detector.
      </p>

      <h2>Prompts on this site</h2>
      <p>
        The prompts in the Prompt Vault are starting points. Read the output critically and adapt it to your own data and writing.
      </p>

      <h2>How this site uses AI</h2>
      <p>
        The code and text of this site were developed with the help of AI tools. The person who runs it reviews what is published, but mistakes are possible.
      </p>

      <h2>Contact</h2>
      <p>
        Questions or corrections: <EmailLink subject="Kinetix Scholar: AI-use policy question" />.
      </p>
    </LegalPageLayout>
  );
}
