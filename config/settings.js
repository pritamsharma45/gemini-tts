export const config = {
  // Model configuration
  // model: "gemini-3.1-flash-tts-preview",//
  model: "gemini-2.5-flash-preview-tts",//

  // Voice configuration
  voice: {
    name: "Zephyr", // Available: Kore, Charon, Fenrir, Aoede,Enceladus,Algenib
  },

  // Audio configuration
  audio: {
    channels: 1,
    sampleRate: 24000,
    bitDepth: 16, // 16-bit (2 bytes)
  },

  // Output configuration
  output: {
    directory: "./output",
    defaultFilename: "generated_audio.wav",
  },

  // Google Docs configuration
  googleDocs: {
    maxChunkLength: 1000, // Maximum characters per TTS request
    enableChunking: true, // Split long documents into chunks
    chunkPrefix: "chunk_", // Prefix for chunk filenames
    includeTitle: true, // Include document title in output filename
  },

  // Available voice options for reference
  availableVoices: [
    "Kore", // Default female voice
    "Charon", // Male voice
    "Fenrir", // Alternative male voice
    "Aoede", // Alternative female voice
  ],
};
