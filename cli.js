#!/usr/bin/env node

import { EnhancedAudioGenerator } from "./src/enhancedAudioGenerator.js";
import { getPrompt, listPrompts } from "./prompts/prompts.js";
import { config } from "./config/settings.js";
import { GoogleDocsService } from "./src/googleDocsService.js";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

function showHelp() {
  console.log(`
TTS Audio Generator CLI

Usage:
  node cli.js [options]

Options:
  --text "Your text here"           Generate audio from custom text
  --prompt category.key             Use predefined prompt (e.g., greetings.cheerful)
  --file path/to/file.txt           Generate audio from text file content
  --gdoc "Google Docs URL"          Generate audio from Google Docs content
  --voice VoiceName                 Specify voice (default: ${config.voice.name})
  --output filename.wav             Specify output filename
  --no-chunk                        Disable chunking for long documents
  --chunk-size NUMBER               Set custom chunk size (default: ${config.googleDocs.maxChunkLength})
  --list-prompts                    Show all available prompts
  --list-voices                     Show all available voices
  --help                            Show this help message

Examples:
  # Regular text
  node cli.js --text "Hello, world!"
  
  # Predefined prompts
  node cli.js --prompt greetings.morning --voice Charon
  
  # From text file
  node cli.js --file prompts/prompt.txt
  node cli.js --file prompts/prompt.txt --voice Fenrir --output my_audio.wav
  node cli.js --file                    # Defaults to prompts/prompt.txt
  node cli.js --file --voice Charon     # Defaults to prompts/prompt.txt with Charon voice
  
  # Google Docs
  node cli.js --gdoc "https://docs.google.com/document/d/YOUR_DOC_ID/edit"
  
  # Google Docs with custom voice and no chunking
  node cli.js --gdoc "YOUR_DOC_URL" --voice Fenrir --no-chunk
  
  # List options
  node cli.js --list-prompts
  node cli.js --list-voices

Environment Setup:
  For Google Docs support, set one of these in your .env file:
  - GOOGLE_SERVICE_ACCOUNT_PATH=path/to/service-account.json (recommended)
  - GOOGLE_API_KEY=your_google_api_key (limited functionality)
`);
}

function listAvailablePrompts() {
  console.log("Available prompts:");
  const prompts = listPrompts();
  for (const [category, keys] of Object.entries(prompts)) {
    console.log(`\n${category}:`);
    keys.forEach((key) => console.log(`  - ${category}.${key}`));
  }
}

function listAvailableVoices() {
  console.log("Available voices:");
  config.availableVoices.forEach((voice) => console.log(`  - ${voice}`));
}

function readTextFromFile(filePath) {
  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    // Read file content
    const content = fs.readFileSync(filePath, "utf8").trim();

    if (!content) {
      throw new Error(`File is empty: ${filePath}`);
    }

    return content;
  } catch (error) {
    throw new Error(`Failed to read file: ${error.message}`);
  }
}

function displayResults(result) {
  if (result.type === "single") {
    console.log(`\n✅ Audio generated successfully!`);
    console.log(`📄 Document: ${result.document.title}`);
    console.log(
      `📊 Stats: ${result.document.wordCount} words, ${result.document.characterCount} characters`
    );
    console.log(`📁 Saved to: ${result.output.file}`);
  } else if (result.type === "chunked") {
    console.log(`\n✅ Audio generated successfully in chunks!`);
    console.log(`📄 Document: ${result.document.title}`);
    console.log(
      `📊 Stats: ${result.document.wordCount} words, ${result.document.characterCount} characters`
    );
    console.log(`📝 Generated ${result.document.totalChunks} audio files:`);
    result.chunks.forEach((chunk) => {
      console.log(
        `   ${chunk.chunkNumber}. ${chunk.filename} (${chunk.characterCount} chars)`
      );
    });
  } else if (result.type === "text") {
    console.log(`\n✅ Audio generated successfully!`);
    console.log(`📁 Saved to: ${result.output.file}`);
  }
}

async function runCLI() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes("--help")) {
    showHelp();
    return;
  }

  if (args.includes("--list-prompts")) {
    listAvailablePrompts();
    return;
  }

  if (args.includes("--list-voices")) {
    listAvailableVoices();
    return;
  }

  let input = null;
  let inputType = null;
  let voice = config.voice.name;
  let outputPath = null;
  let enableChunking = config.googleDocs.enableChunking;
  let maxChunkLength = config.googleDocs.maxChunkLength;

  // Parse arguments
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--text":
        input = args[i + 1];
        inputType = "text";
        i++;
        break;
      case "--prompt":
        const promptPath = args[i + 1];
        const [category, key] = promptPath.split(".");
        input = getPrompt(category, key);
        inputType = "text";
        if (!input) {
          console.error(`Prompt not found: ${promptPath}`);
          console.log("Use --list-prompts to see available prompts");
          return;
        }
        i++;
        break;
      case "--file":
        let filePath = args[i + 1];

        // If next argument is missing or is another flag, default to prompts/prompt.txt
        if (!filePath || filePath.startsWith("--")) {
          filePath = "prompts/prompt.txt";
          console.log(`📄 No file path specified, defaulting to: ${filePath}`);
        } else {
          i++; // Only increment if we consumed the next argument
        }

        try {
          input = readTextFromFile(filePath);
          inputType = "text";
          console.log(`📄 Read ${input.length} characters from: ${filePath}`);
        } catch (error) {
          console.error(`❌ ${error.message}`);
          return;
        }
        break;
      case "--gdoc":
        input = args[i + 1];
        inputType = "gdoc";
        if (
          !GoogleDocsService.isGoogleDocsUrl(input) &&
          !/^[a-zA-Z0-9-_]+$/.test(input)
        ) {
          console.error("Invalid Google Docs URL or document ID");
          return;
        }
        i++;
        break;
      case "--voice":
        voice = args[i + 1];
        if (!config.availableVoices.includes(voice)) {
          console.error(`Invalid voice: ${voice}`);
          console.log("Use --list-voices to see available voices");
          return;
        }
        i++;
        break;
      case "--output":
        outputPath = args[i + 1];
        i++;
        break;
      case "--no-chunk":
        enableChunking = false;
        break;
      case "--chunk-size":
        maxChunkLength = parseInt(args[i + 1]);
        if (isNaN(maxChunkLength) || maxChunkLength < 100) {
          console.error("Invalid chunk size. Must be a number >= 100");
          return;
        }
        i++;
        break;
    }
  }

  if (!input) {
    console.error(
      "No input provided. Use --text, --prompt, --file, or --gdoc option."
    );
    showHelp();
    return;
  }

  try {
    const generator = new EnhancedAudioGenerator(process.env.GEMINI_API_KEY);

    let result;
    if (inputType === "gdoc") {
      result = await generator.generateFromGoogleDocs(input, {
        voice,
        enableChunking,
        maxChunkLength,
        filename: outputPath,
      });
    } else {
      result = await generator.generateFromInput(input, {
        voice,
        filename: outputPath,
      });
    }

    displayResults(result);
  } catch (error) {
    console.error("❌ Error generating audio:", error.message);

    if (error.message.includes("Google API credentials")) {
      console.log("\n💡 To use Google Docs features, set up authentication:");
      console.log(
        "   1. Create a service account at https://console.cloud.google.com/"
      );
      console.log("   2. Download the JSON key file");
      console.log(
        "   3. Add to .env: GOOGLE_SERVICE_ACCOUNT_PATH=path/to/your/key.json"
      );
      console.log("   4. Enable Google Docs API for your project");
    }
  }
}

runCLI();
