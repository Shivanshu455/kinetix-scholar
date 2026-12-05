export const BIBTEX_SAMPLE = `@article{smith2024bert,
  author = {Riverstone, Maya and Varnaby, Kieran},
  title = {Fine-tuning BERT models for synthetic soil spectroscopy},
  journal = {Journal of Fictional Environmental Sensors},
  year = {2024},
  volume = {},
  pages = "",
  doi = {https://doi.org/10.5555/example-soil-2024}
}

@article{riverstone2024dup,
  author = {Riverstone, Maya and Varnaby, Kieran},
  title = {Fine-Tuning BERT Models for Synthetic Soil Spectroscopy},
  journal = {Journal of Fictional Environmental Sensors},
  year = {2024},
  doi = {10.5555/EXAMPLE-SOIL-2024}
}

@inproceedings{thistleton2023pytorch,
  author = "Thistleton, Liora and Meadowbrook, Peter",
  title = {Training PyTorch networks on synthetic telemetry archives},
  booktitle = {Proceedings of the Fictional Workshop on Data Pipelines},
  year = {2023},
  number = { }
}

@article{carver2022graphs,
  author = {Carver, Nolan},
  title = {Compact graph indexing for campus archive catalogs},
  journal = {Quarterly Review of Made-Up Computing},
  year = {2022},
  pages = {14--29}
}
`;

export const DEFAULT_BIBTEX_OPTIONS = {
  removeDuplicates: true,
  removeEmptyFields: true,
  protectAcronyms: true,
  bracesForQuotes: false,
  sortEntries: false,
  renameKeys: false,
};

export const BIBTEX_OPTION_LIST = [
  {
    key: 'removeDuplicates',
    label: 'Remove duplicate entries',
    description: 'Same DOI, or same title, year and first author.',
  },
  {
    key: 'removeEmptyFields',
    label: 'Remove empty fields',
    description: 'Drops fields whose value is empty or whitespace.',
  },
  {
    key: 'protectAcronyms',
    label: 'Protect acronyms and mixed-case words in titles',
    description: 'Wraps words like BERT or PyTorch in braces so LaTeX keeps their capitals.',
  },
  {
    key: 'bracesForQuotes',
    label: 'Convert quoted values to braces',
    description: 'Replaces double-quoted field delimiters with curly braces.',
  },
  {
    key: 'sortEntries',
    label: 'Sort entries by key',
    description: 'Orders BibTeX entries alphabetically by citation key.',
  },
  {
    key: 'renameKeys',
    label: 'Rename citation keys to AuthorYearWord',
    description: 'Builds keys from the first author, year, and first significant title word.',
  },
];

const MAX_FILE_CHARS = 1_000_000;

export function readBibFile(file, onSuccess, onError) {
  const reader = new FileReader();
  reader.onload = () => {
    const text = typeof reader.result === 'string' ? reader.result : '';
    if (text.length > MAX_FILE_CHARS) {
      onError('This file is too large for the browser tool. The limit is 1 million characters.');
      return;
    }
    onSuccess(text);
  };
  reader.onerror = () => {
    onError('Something went wrong. Your text was not changed.');
  };
  reader.readAsText(file);
}
