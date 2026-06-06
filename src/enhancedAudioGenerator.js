import { AudioGenerator } from "./audioGenerator.js";
import { GoogleDocsService } from "./googleDocsService.js";
import { config } from "../config/settings.js";
import path from "path";

export class EnhancedAudioGenerator extends AudioGenerator {
  constructor(apiKey) {
    super(apiKey);
    this.googleDocsService = new GoogleDocsService();
  }

  /**
   * Generate safe filename from text
   */
  generateSafeFilename(text, extension = ".wav") {
    return (
      text
        .replace(/[^a-zA-Z0-9\s-]/g, "") // Remove special characters
        .replace(/\s+/g, "_") // Replace spaces with underscores
        .substring(0, 50) // Limit length
        .toLowerCase() + extension
    );
  }

  /**
   * Generate audio from Google Docs URL
   */
  async generateFromGoogleDocs(urlOrId, options = {}) {
    const {
      voice = config.voice.name,
      outputDir = null,
      enableChunking = config.googleDocs.enableChunking,
      maxChunkLength = config.googleDocs.maxChunkLength,
    } = options;

    try {
      console.log("📄 Fetching Google Docs content...");
      const docContent = await this.googleDocsService.getDocumentContent(
        urlOrId
      );

      console.log(`📊 Document Info:`);
      console.log(`   Title: ${docContent.title}`);
      console.log(`   Words: ${docContent.wordCount}`);
      console.log(`   Characters: ${docContent.characterCount}`);

      const outputDirectory = outputDir || config.output.directory;
      const safeTitle = this.generateSafeFilename(docContent.title, "");

      // Check if document needs chunking
      if (enableChunking && docContent.text.length > maxChunkLength) {
        return await this.generateChunkedAudio(
          docContent,
          safeTitle,
          voice,
          outputDirectory
        );
      } else {
        return await this.generateSingleAudio(
          docContent,
          safeTitle,
          voice,
          outputDirectory
        );
      }
    } catch (error) {
      throw new Error(`Google Docs TTS generation failed: ${error.message}`);
    }
  }

  /**
   * Generate audio for entire document as single file
   */
  async generateSingleAudio(docContent, safeTitle, voice, outputDirectory) {
    const filename = `${safeTitle}_full.wav`;
    const outputPath = await this.generateAndSaveAudio(
      docContent.text,
      filename,
      voice
    );

    return {
      type: "single",
      document: {
        title: docContent.title,
        wordCount: docContent.wordCount,
        characterCount: docContent.characterCount,
      },
      output: {
        file: outputPath,
        filename: filename,
      },
    };
  }

  /**
   * Generate audio by splitting document into chunks
   */
  async generateChunkedAudio(docContent, safeTitle, voice, outputDirectory) {
    console.log("📝 Document is long, splitting into chunks...");

    const chunks = this.googleDocsService.splitTextIntoChunks(
      docContent.text,
      config.googleDocs.maxChunkLength
    );

    console.log(`📊 Split into ${chunks.length} chunks`);

    const results = [];
    const chunkPrefix = config.googleDocs.chunkPrefix;

    for (let i = 0; i < chunks.length; i++) {
      const chunkNumber = String(i + 1).padStart(2, "0");
      const filename = `${safeTitle}_${chunkPrefix}${chunkNumber}.wav`;

      console.log(`🎵 Generating chunk ${i + 1}/${chunks.length}: ${filename}`);

      const outputPath = await this.generateAndSaveAudio(
        chunks[i],
        filename,
        voice
      );

      results.push({
        chunkNumber: i + 1,
        filename: filename,
        path: outputPath,
        text:
          chunks[i].substring(0, 100) + (chunks[i].length > 100 ? "..." : ""),
        characterCount: chunks[i].length,
      });
    }

    return {
      type: "chunked",
      document: {
        title: docContent.title,
        wordCount: docContent.wordCount,
        characterCount: docContent.characterCount,
        totalChunks: chunks.length,
      },
      chunks: results,
    };
  }

  /**
   * Generate audio from text or Google Docs URL (smart detection)
   */
  async generateFromInput(input, options = {}) {
    if (GoogleDocsService.isGoogleDocsUrl(input)) {
      console.log("🔍 Detected Google Docs URL");
      return await this.generateFromGoogleDocs(input, options);
    } else {
      console.log("📝 Processing as plain text");
      const voice = options.voice || config.voice.name;
      const outputPath = await this.generateAndSaveAudio(
        input,
        options.filename,
        voice
      );

      return {
        type: "text",
        input: input.substring(0, 100) + (input.length > 100 ? "..." : ""),
        output: {
          file: outputPath,
          filename: path.basename(outputPath),
        },
      };
    }
  }

  /**
   * Batch process multiple Google Docs
   */
  async batchProcessGoogleDocs(urls, options = {}) {
    const results = [];

    for (let i = 0; i < urls.length; i++) {
      console.log(`\n📄 Processing document ${i + 1}/${urls.length}`);
      try {
        const result = await this.generateFromGoogleDocs(urls[i], options);
        results.push({ url: urls[i], success: true, result });
      } catch (error) {
        console.error(`❌ Failed to process ${urls[i]}: ${error.message}`);
        results.push({ url: urls[i], success: false, error: error.message });
      }
    }

    return results;
  }
}
