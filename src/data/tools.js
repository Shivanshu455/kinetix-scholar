import { ANCHOR_TOOLS_PART1 } from './anchorToolsPart1.js';
import { ANCHOR_TOOLS_PART2 } from './anchorToolsPart2.js';
import { LITERATURE_DISCOVERY_TOOLS } from './tools/literatureDiscovery.js';
import { LITERATURE_MAPPING_TOOLS } from './tools/literatureMapping.js';
import { SYSTEMATIC_REVIEW_TOOLS } from './tools/systematicReview.js';
import { PDF_PAPER_ANALYSIS_TOOLS } from './tools/pdfPaperAnalysis.js';
import { ACADEMIC_WRITING_TOOLS } from './tools/academicWriting.js';
import { THESIS_PATENTS_TOOLS } from './tools/thesisPatents.js';
import { CITATIONS_REFERENCES_TOOLS } from './tools/citationsReferences.js';
import { DATA_STATISTICS_TOOLS } from './tools/dataStatistics.js';
import { CODING_ML_TOOLS } from './tools/codingMl.js';
import { VISUALIZATION_DIAGRAMS_TOOLS } from './tools/visualizationDiagrams.js';
import { DATASETS_REPOSITORIES_TOOLS } from './tools/datasetsRepositories.js';
import { QUALITATIVE_SURVEY_TOOLS } from './tools/qualitativeSurvey.js';
import { OPEN_SCIENCE_TOOLS } from './tools/openScience.js';

export const ANCHOR_TOOLS = [
  ...ANCHOR_TOOLS_PART1,
  ...ANCHOR_TOOLS_PART2,
  ...LITERATURE_DISCOVERY_TOOLS,
  ...LITERATURE_MAPPING_TOOLS,
  ...SYSTEMATIC_REVIEW_TOOLS,
  ...PDF_PAPER_ANALYSIS_TOOLS,
  ...ACADEMIC_WRITING_TOOLS,
  ...THESIS_PATENTS_TOOLS,
  ...CITATIONS_REFERENCES_TOOLS,
  ...DATA_STATISTICS_TOOLS,
  ...CODING_ML_TOOLS,
  ...VISUALIZATION_DIAGRAMS_TOOLS,
  ...DATASETS_REPOSITORIES_TOOLS,
  ...QUALITATIVE_SURVEY_TOOLS,
  ...OPEN_SCIENCE_TOOLS
];

export const ALL_TOOLS = ANCHOR_TOOLS.map((t) => ({
  ...t,
  searchBlob: `${t.name} ${t.category} ${t.desc} ${t.stage} ${(t.tags || []).join(' ')}`.toLowerCase()
}));
