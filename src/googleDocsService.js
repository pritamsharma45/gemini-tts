import { google } from "googleapis";
import { config } from "../config/settings.js";

export class GoogleDocsService {
  constructor() {
    this.auth = null;
    this.docs = null;
    this.drive = null;
  }

  /**
   * Initialize Google APIs with service account or API key
   */
  async initialize() {
    try {
      // Try service account first (if credentials file exists)
      if (process.env.GOOGLE_SERVICE_ACCOUNT_PATH) {
        this.auth = new google.auth.GoogleAuth({
          keyFile: process.env.GOOGLE_SERVICE_ACCOUNT_PATH,
          scopes: [
            "https://www.googleapis.com/auth/documents.readonly",
            "https://www.googleapis.com/auth/drive.readonly",
          ],
        });
      } else if (process.env.GOOGLE_API_KEY) {
        // Use API key (limited functionality but easier setup)
        this.auth = process.env.GOOGLE_API_KEY;
      } else {
        throw new Error(
          "No Google API credentials found. Set GOOGLE_SERVICE_ACCOUNT_PATH or GOOGLE_API_KEY in your .env file"
        );
      }

      this.docs = google.docs({ version: "v1", auth: this.auth });
      this.drive = google.drive({ version: "v3", auth: this.auth });

      console.log("✅ Google Docs service initialized");
    } catch (error) {
      throw new Error(
        `Failed to initialize Google Docs service: ${error.message}`
      );
    }
  }

  /**
   * Extract document ID from Google Docs URL
   */
  extractDocumentId(url) {
    const patterns = [
      /\/document\/d\/([a-zA-Z0-9-_]+)/,
      /id=([a-zA-Z0-9-_]+)/,
      /^([a-zA-Z0-9-_]+)$/, // Direct document ID
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    throw new Error("Invalid Google Docs URL or document ID");
  }

  /**
   * Get document metadata (title, etc.)
   */
  async getDocumentInfo(documentId) {
    try {
      const response = await this.docs.documents.get({
        documentId: documentId,
        fields: "title,revisionId",
      });

      return {
        title: response.data.title,
        revisionId: response.data.revisionId,
        documentId: documentId,
      };
    } catch (error) {
      if (error.code === 404) {
        throw new Error(
          "Document not found. Make sure the document exists and is accessible."
        );
      } else if (error.code === 403) {
        throw new Error(
          "Access denied. Make sure the document is public or shared with your service account."
        );
      }
      throw new Error(`Failed to get document info: ${error.message}`);
    }
  }

  /**
   * Extract text content from Google Doc
   */
  async extractTextFromDocument(documentId) {
    try {
      const response = await this.docs.documents.get({
        documentId: documentId,
      });

      const content = response.data.body.content;
      let text = "";

      const extractText = (elements) => {
        let result = "";

        for (const element of elements || []) {
          if (element.paragraph) {
            for (const paragraphElement of element.paragraph.elements || []) {
              if (paragraphElement.textRun) {
                result += paragraphElement.textRun.content;
              }
            }
          } else if (element.table) {
            // Handle tables
            for (const row of element.table.tableRows || []) {
              for (const cell of row.tableCells || []) {
                result += extractText(cell.content);
              }
            }
          }
        }

        return result;
      };

      text = extractText(content);

      // Clean up the text
      text = text
        .replace(/\n\s*\n/g, "\n\n") // Normalize multiple newlines
        .trim();

      if (!text) {
        throw new Error("No text content found in the document");
      }

      return text;
    } catch (error) {
      if (error.code === 404) {
        throw new Error(
          "Document not found. Make sure the document exists and is accessible."
        );
      } else if (error.code === 403) {
        throw new Error(
          "Access denied. Make sure the document is public or shared with your service account."
        );
      }
      throw new Error(`Failed to extract text: ${error.message}`);
    }
  }

  /**
   * Get text from Google Docs URL with metadata
   */
  async getDocumentContent(urlOrId) {
    if (!this.docs) {
      await this.initialize();
    }

    const documentId = this.extractDocumentId(urlOrId);

    try {
      const [info, text] = await Promise.all([
        this.getDocumentInfo(documentId),
        this.extractTextFromDocument(documentId),
      ]);

      return {
        ...info,
        text: text,
        wordCount: text.split(/\s+/).length,
        characterCount: text.length,
      };
    } catch (error) {
      throw new Error(`Failed to get document content: ${error.message}`);
    }
  }

  /**
   * Check if URL is a Google Docs URL
   */
  static isGoogleDocsUrl(url) {
    return (
      /docs\.google\.com\/document/.test(url) ||
      /drive\.google\.com.*\/file\/d\//.test(url)
    );
  }

  /**
   * Split long text into chunks for TTS processing
   */
  splitTextIntoChunks(
    text,
    maxLength = config.googleDocs?.maxChunkLength || 1000
  ) {
    if (text.length <= maxLength) {
      return [text];
    }

    const chunks = [];
    const sentences = text.split(/(?<=[.!?])\s+/);
    let currentChunk = "";

    for (const sentence of sentences) {
      if ((currentChunk + sentence).length <= maxLength) {
        currentChunk += (currentChunk ? " " : "") + sentence;
      } else {
        if (currentChunk) {
          chunks.push(currentChunk.trim());
        }
        currentChunk = sentence;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  }
}
