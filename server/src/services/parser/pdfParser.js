import pdf from 'pdf-parse/lib/pdf-parse.js';

export const extractPdfText = async (buffer) => {
  try {
    const data = await pdf(buffer);

    if (!data.text || !data.text.trim()) {
      throw new Error('No readable text found in PDF');
    }

    return {
      text: data.text.trim(),
      pages: data.numpages,
    };
  } catch (error) {
    throw new Error(`PDF parsing failed: ${error.message}`);
  }
};