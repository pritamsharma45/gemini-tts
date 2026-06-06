import dotenv from "dotenv";
import { AudioGenerator } from "../src/audioGenerator.js";
import { getPrompt } from "../prompts/prompts.js";

// Load environment variables
dotenv.config();

async function quickExample() {
  console.log("🎵 Quick TTS Example");

  // Initialize the audio generator
  const generator = new AudioGenerator(process.env.GEMINI_API_KEY);

  try {
    // Example 1: Quick custom text
    console.log("\n1. Generating custom text...");
    await generator.generateAndSaveAudio(
      "Hello! This is a quick example of the TTS generator.",
      "quick_example.wav"
    );

    // Example 2: Using a predefined prompt
    console.log("\n2. Using predefined prompt...");
    const motivationalPrompt = getPrompt("custom", "motivational");
    await generator.generateAndSaveAudio(
      motivationalPrompt,
      "motivational.wav",
      "Charon" // Male voice
    );

    console.log(
      "\n✅ Examples completed! Check the output folder for your audio files."
    );
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

// Run the example
quickExample();
