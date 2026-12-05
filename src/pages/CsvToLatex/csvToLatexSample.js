export const CSV_SAMPLE = `Method, Accuracy (%), Loss, Time_s
Northwind & Base_v1, 88.5, 0.34, 12.4
CedarGate_2, 91.4, -0.18, 9.8
Riverbed-Net, 89.2, 0.27, 14.1
Stonewall & Pro_3, 91.4, -0.05, 11.0
`;

export const DEFAULT_CSV_OPTIONS = {
  delimiter: 'auto',
  hasHeader: true,
  style: 'booktabs',
  caption: '',
  label: '',
  placement: 'htbp',
  centering: true,
  escape: true,
  minusSign: true,
  decimals: null,
  wide: 'none',
  boldHeader: false,
  emptyCell: '',
};

export const DELIMITER_LABELS = { ',': 'Comma (,)', '\t': 'Tab', ';': 'Semicolon (;)' };

export function sanitizeLabelPreview(raw) {
  return String(raw).trim().replace(/\s+/g, '-').replace(/[^A-Za-z0-9:_-]/g, '');
}

const MAX_FILE_CHARS = 1_000_000;

export function readCsvFile(file, onSuccess, onError) {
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
