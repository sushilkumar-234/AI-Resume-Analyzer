import mammoth from "mammoth";

export const extractDocxText = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });

    if (!result.value || !result.value.trim()) {
      throw new Error("No readable text found in DOCX");
    }

    return {
      text: result.value.trim(),
    };

  } catch (error) {
    throw new Error(`DOCX parsing failed: ${error.message}`);
  }
};