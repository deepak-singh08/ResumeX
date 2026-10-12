// Utility to parse PDF and extract text directly in the browser using PDF.js with fallback

declare global {
  interface Window {
    pdfjsLib?: any;
  }
}

export interface PDFExtractionResult {
  text: string;
  numPages: number;
  wordCount: number;
}

export async function extractTextFromPDF(
  file: File,
  onProgress?: (progressMsg: string) => void
): Promise<PDFExtractionResult> {
  const arrayBuffer = await file.arrayBuffer();

  // Check if PDF.js is available in window
  if (typeof window !== 'undefined' && window.pdfjsLib) {
    try {
      if (onProgress) onProgress('Initializing PDF engine...');

      const pdfjs = window.pdfjsLib;
      if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      }

      const typedArray = new Uint8Array(arrayBuffer);
      const loadingTask = pdfjs.getDocument({ data: typedArray });
      const pdf = await loadingTask.promise;
      const numPages = pdf.numPages;

      let extractedFullText = '';

      for (let i = 1; i <= numPages; i++) {
        if (onProgress) onProgress(`Extracting text from page ${i} of ${numPages}...`);
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        // Assemble text with proper line break detection
        let lastY: number | null = null;
        let pageStr = '';

        for (const item of textContent.items) {
          if ('str' in item) {
            const currentY = item.transform ? item.transform[5] : null;
            if (lastY !== null && currentY !== null && Math.abs(currentY - lastY) > 5) {
              pageStr += '\n';
            } else if (pageStr.length > 0 && !pageStr.endsWith(' ') && !pageStr.endsWith('\n')) {
              pageStr += ' ';
            }
            pageStr += item.str;
            lastY = currentY;
          }
        }

        extractedFullText += pageStr.trim() + '\n\n';
      }

      const cleanedText = extractedFullText.trim();
      const words = cleanedText.split(/\s+/).filter(Boolean);

      if (cleanedText.length > 30) {
        return {
          text: cleanedText,
          numPages,
          wordCount: words.length
        };
      }
    } catch (err) {
      console.warn('PDF.js extraction encountered an issue, trying raw text fallback:', err);
    }
  }

  // Fallback: Raw stream extractor for PDFs when pdfjsLib is unavailable
  if (onProgress) onProgress('Parsing PDF text streams...');
  const textDecoder = new TextDecoder('utf-8');
  const rawString = textDecoder.decode(arrayBuffer);

  // Extract text patterns inside PDF stream blocks
  const textMatches: string[] = [];
  const regex = /\(([^()]+)\)\s*Tj|\[([^\]]+)\]\s*TJ/g;
  let match;
  while ((match = regex.exec(rawString)) !== null) {
    if (match[1]) {
      textMatches.push(match[1]);
    } else if (match[2]) {
      // Decode array Tj items
      const innerRegex = /\(([^)]+)\)/g;
      let innerMatch;
      while ((innerMatch = innerRegex.exec(match[2])) !== null) {
        textMatches.push(innerMatch[1]);
      }
    }
  }

  if (textMatches.length > 0) {
    const streamText = textMatches.join(' ').replace(/\\r|\\n/g, '\n').replace(/\\([()])/g, '$1');
    const words = streamText.split(/\s+/).filter(Boolean);
    return {
      text: streamText.trim(),
      numPages: 1,
      wordCount: words.length
    };
  }

  // Final fallback: Extract any ascii strings > 3 chars
  const asciiMatches = rawString.match(/[A-Za-z0-9+#.,/@ -]{4,}/g) || [];
  const fallbackText = asciiMatches.join(' ').slice(0, 3000);
  const words = fallbackText.split(/\s+/).filter(Boolean);

  return {
    text: fallbackText || 'Could not parse text from PDF. Please paste resume text directly.',
    numPages: 1,
    wordCount: words.length
  };
}
