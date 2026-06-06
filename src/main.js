import dotenv from "dotenv";
import { AudioGenerator } from "./audioGenerator.js";
import { getPrompt, listPrompts, addCustomPrompt } from "../prompts/prompts.js";
import { config } from "../config/settings.js";

// Load environment variables
dotenv.config();

async function main() {
  // Initialize the audio generator
  const generator = new AudioGenerator(process.env.GEMINI_API_KEY);

  try {
    // Example 1: Use a predefined prompt
    console.log("=== Example 1: Using predefined prompt ===");
    const cheerfulGreeting = getPrompt("greetings", "cheerful");
    await generator.generateAndSaveAudio(
      cheerfulGreeting,
      "cheerful_greeting.wav"
    );

    // Example 2: Use different voice
    console.log("\n=== Example 2: Using different voice ===");
    const morningGreeting = getPrompt("greetings", "morning");
    await generator.generateAndSaveAudio(
      morningGreeting,
      "morning_charon.wav",
      "Charon"
    );

    // Example 3: Custom text with auto-generated filename
    console.log(
      "\n=== Example 3: Custom text with auto-generated filename ==="
    );
    await generator.generateAndSaveAudio(
      "This is a custom message generated at runtime!"
    );

    // Example 4: Add and use a custom prompt
    console.log("\n=== Example 4: Adding and using custom prompt ===");
    addCustomPrompt(
      "welcome",
      "Welcome to our amazing application! We're glad you're here."
    );
    const welcomePrompt = getPrompt("custom", "welcome");
    await generator.generateAndSaveAudio(welcomePrompt, "welcome_message.wav");

    console.log("\n=== All audio files generated successfully! ===");
    console.log(
      `Check the '${config.output.directory}' directory for your audio files.`
    );
  } catch (error) {
    console.error("Error in main execution:", error.message);
  }
}

// Helper function to show available prompts
function showAvailablePrompts() {
  console.log("Available prompts:");
  console.log(JSON.stringify(listPrompts(), null, 2));
}

// Helper function to show available voices
function showAvailableVoices() {
  console.log("Available voices:");
  config.availableVoices.forEach((voice) => console.log(`- ${voice}`));
}

// If running directly, execute main function
if (import.meta.url === `file://${process.argv[1]}`) {
  // Show available options
  console.log("=== TTS Audio Generator ===\n");
  showAvailablePrompts();
  console.log();
  showAvailableVoices();
  console.log("\n=== Starting audio generation ===");

  main().catch(console.error);
}

export { AudioGenerator, getPrompt, listPrompts, addCustomPrompt, config };
