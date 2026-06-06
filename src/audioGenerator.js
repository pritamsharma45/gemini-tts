import { GoogleGenAI } from "@google/genai";
import wav from "wav";
import fs from "fs";
import path from "path";
import { config } from "../config/settings.js";

export class AudioGenerator {
  constructor(apiKey) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  /**
   * Save PCM data to a WAV file
   */
  async saveWaveFile(filename, pcmData, audioConfig = config.audio) {
    return new Promise((resolve, reject) => {
      const writer = new wav.FileWriter(filename, {
        channels: audioConfig.channels,
        sampleRate: audioConfig.sampleRate,
        bitDepth: audioConfig.bitDepth,
      });

      writer.on("finish", resolve);
      writer.on("error", reject);

      writer.write(pcmData);
      writer.end();
    });
  }

  /**
   * Generate audio from text using Google's TTS
   */
  async generateAudio(text, voiceName = config.voice.name) {
    try {
      const response = await this.ai.models.generateContent({
        model: config.model,
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const data =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!data) {
        throw new Error("No audio data received from API");
      }

      return Buffer.from(data, "base64");
    } catch (error) {
      throw new Error(`Audio generation failed: ${error.message}`);
    }
  }

  /**
   * Generate safe filename from text
   */
  generateFilenameFromText(text, extension = ".wav") {
    return (
      text
        .substring(0, 50) // Take first 50 characters
        .replace(/[^a-zA-Z0-9\s-]/g, "") // Remove special characters
        .replace(/\s+/g, "_") // Replace spaces with underscores
        .trim() // Remove any trailing/leading whitespace
        .toLowerCase() + extension
    );
  }

  /**
   * Generate and save audio file
   */
  async generateAndSaveAudio(
    text,
    outputPath = null,
    voiceName = config.voice.name
  ) {
    // Ensure output directory exists
    if (!fs.existsSync(config.output.directory)) {
      fs.mkdirSync(config.output.directory, { recursive: true });
    }

    // Generate filename if not provided
    if (!outputPath) {
      // Previous timestamp-based naming (commented out):
      // const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      // const filename = `audio_${timestamp}.wav`;

      // New text-based naming (first 50 characters):
      const filename = this.generateFilenameFromText(text);
      outputPath = path.join(config.output.directory, filename);
    } else if (!path.isAbsolute(outputPath)) {
      outputPath = path.join(config.output.directory, outputPath);
    }

    try {
      console.log(`Generating audio for: "${text}"`);
      console.log(`Using voice: ${voiceName}`);

      const audioBuffer = await this.generateAudio(text, voiceName);
      await this.saveWaveFile(outputPath, audioBuffer);

      console.log(`Audio saved to: ${outputPath}`);
      return outputPath;
    } catch (error) {
      console.error("Error generating audio:", error.message);
      throw error;
    }
  }
}
