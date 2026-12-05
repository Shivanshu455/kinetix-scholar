import React, { useState, useEffect } from 'react';
import { SITE_CONFIG } from '../../config/site.js';

export default function EmailLink({
  subject,
  children,
  className = 'text-[var(--color-blue)] hover:underline'
}) {
  const [address, setAddress] = useState('');

  useEffect(() => {
    setAddress([SITE_CONFIG.contactUser, SITE_CONFIG.contactDomain].join('@'));
  }, []);

  if (!address) {
    return <span className={className}>{children || `${SITE_CONFIG.contactUser} [at] ${SITE_CONFIG.contactDomain}`}</span>;
  }

  const href = subject
    ? `mailto:${address}?subject=${encodeURIComponent(subject)}`
    : `mailto:${address}`;

  return (
    <a href={href} className={className}>
      {children || address}
    </a>
  );
}
