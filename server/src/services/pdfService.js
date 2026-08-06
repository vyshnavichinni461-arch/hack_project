import pdfParse from 'pdf-parse';

/**
 * Parses raw PDF buffer and extracts text content
 * @param {Buffer} dataBuffer
 * @returns {Promise<string>}
 */
export async function extractTextFromPDF(dataBuffer) {
  try {
    const data = await pdfParse(dataBuffer);
    const text = data.text ? data.text.trim() : '';
    if (!text || text.length < 20) {
      throw new Error('Extracted text is empty or too short. Please upload a clear text-based PDF resume.');
    }
    return text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error(`Failed to parse PDF document: ${error.message}`);
  }
}
