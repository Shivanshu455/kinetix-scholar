// Category Metadata
export const CATEGORIES = [
  { name: 'All Categories' },
  { name: 'Literature Discovery' },
  { name: 'Literature Mapping' },
  { name: 'Systematic Review' },
  { name: 'PDF & Paper Analysis' },
  { name: 'Academic Writing' },
  { name: 'Thesis & Patents' },
  { name: 'Citations & References' },
  { name: 'Data & Statistics' },
  { name: 'Coding & ML' },
  { name: 'Visualization & Diagrams' },
  { name: 'Datasets & Repositories' },
  { name: 'Qualitative & Survey Research' },
  { name: 'Open Science & Collaboration' }
];

export const CATEGORY_STYLE_MAP = CATEGORIES.reduce((acc, cat) => {
  acc[cat.name] = cat;
  return acc;
}, {});
