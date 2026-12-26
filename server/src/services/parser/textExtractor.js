import { extractPdfText } from './pdfParser.js';
import { extractDocxText } from './docxParser.js';

export const extractResumeText = async (file) => {
  if (!file || !file.buffer) {
    throw new Error('Resume file is required');
  }

  const extension = file.originalname
    .split('.')
    .pop()
    .toLowerCase();

  if (extension === 'pdf') {
    return extractPdfText(file.buffer);
  }

  if (extension === 'docx') {
    return extractDocxText(file.buffer);
  }

  throw new Error('Only PDF and DOCX files are supported');
};