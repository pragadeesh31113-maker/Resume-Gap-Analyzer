// fileParser.js - Extract text from PDF and DOCX files

import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

/**
 * Extract text from DOCX file
 * @param {File} file - The DOCX file object from file input
 * @returns {Promise<string>} - Extracted text content
 */
export async function extractTextFromDocx(file) {
  try {
    // Convert File to ArrayBuffer (binary data format that mammoth needs)
    const arrayBuffer = await file.arrayBuffer();

    // Use mammoth to extract text from DOCX
    // mammoth can extract as HTML or plain text - we want plain text
    const result = await mammoth.extractRawText({ arrayBuffer });

    // result.value contains the extracted text
    // result.messages contains any warnings/errors during extraction
    return result.value;
  } catch (error) {
    console.error('Error extracting text from DOCX:', error);
    throw new Error('Failed to read DOCX file. Please make sure it\'s a valid Word document.');
  }
}

/**
 * Extract text from PDF file
 * @param {File} file - The PDF file object from file input
 * @returns {Promise<string>} - Extracted text content
 */
export async function extractTextFromPdf(file) {
  try {
    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();

    // Load the PDF document
    // pdf.js returns a promise that resolves to a PDF document object
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    // PDFs have multiple pages, we need to extract text from each page
    let fullText = '';

    // Loop through all pages (pages are 1-indexed in PDF.js)
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      // Get the page object
      const page = await pdf.getPage(pageNum);

      // Extract text content from the page
      // getTextContent() returns text items with positioning info
      const textContent = await page.getTextContent();

      // textContent.items is an array of text items
      // Each item has a 'str' property containing the text
      const pageText = textContent.items
        .map(item => item.str)
        .join(' ');

      // Add page text to full text with page separator
      fullText += pageText + '\n\n';
    }

    return fullText.trim();
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('Failed to read PDF file. Please make sure it\'s a valid PDF document.');
  }
}

/**
 * Main function to extract text from any supported file
 * @param {File} file - The file object from file input
 * @returns {Promise<string>} - Extracted text content
 */
export async function extractTextFromFile(file) {
  // Get file extension (e.g., 'pdf', 'docx')
  const extension = file.name.split('.').pop().toLowerCase();

  // Route to appropriate extraction function based on file type
  switch (extension) {
    case 'pdf':
      return await extractTextFromPdf(file);
    case 'docx':
      return await extractTextFromDocx(file);
    case 'doc':
      // Old .doc format is not supported by mammoth
      throw new Error('Please convert .doc files to .docx format');
    case 'txt':
      // Plain text files can be read directly
      return await file.text();
    default:
      throw new Error(`Unsupported file type: .${extension}. Please upload PDF, DOCX, or TXT files.`);
  }
}