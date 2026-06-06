import dotenv from "dotenv";
import { EnhancedAudioGenerator } from "../src/enhancedAudioGenerator.js";
import { GoogleDocsService } from "../src/googleDocsService.js";

// Load environment variables
dotenv.config();

async function googleDocsExample() {
  console.log("📄 Google Docs TTS Example");

  // Check if Google API credentials are configured
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_PATH && !process.env.GOOGLE_API_KEY) {
    console.log(`
❌ Google API credentials not found!

To use Google Docs features, you need to set up authentication:

Option 1 (Recommended): Service Account
1. Go to https://console.cloud.google.com/
2. Create a new project or select existing one
3. Enable Google Docs API and Google Drive API
4. Create a service account
5. Download the JSON key file
6. Add to your .env file: GOOGLE_SERVICE_ACCOUNT_PATH=path/to/your/key.json

Option 2: API Key (Limited)
1. Go to https://console.cloud.google.com/
2. Create an API key
3. Add to your .env file: GOOGLE_API_KEY=your_api_key

For testing, you can create a public Google Doc and share it with "Anyone with the link can view"
`);
    return;
  }

  const generator = new EnhancedAudioGenerator(process.env.GEMINI_API_KEY);

  try {
    // Example 1: Check if a URL is a Google Docs URL
    const testUrls = [
      "https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit",
      "Just some regular text",
      "https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/view",
    ];

    console.log("\n🔍 Testing URL detection:");
    testUrls.forEach((url) => {
      const isGoogleDoc = GoogleDocsService.isGoogleDocsUrl(url);
      console.log(
        `   ${isGoogleDoc ? "✅" : "❌"} ${url.substring(0, 50)}${
          url.length > 50 ? "..." : ""
        }`
      );
    });

    // Example 2: Process sample text as if it were from Google Docs
    console.log("\n📝 Example: Processing sample text with chunking...");

    // Create a long sample text to demonstrate chunking
    const sampleText = `
This is a sample document that demonstrates the Google Docs TTS integration. 
This text is long enough to be split into multiple chunks when processing. 

The enhanced audio generator can automatically detect whether the input is a Google Docs URL 
or plain text, and process it accordingly. When dealing with long documents, the system 
intelligently splits the content into manageable chunks to ensure optimal TTS quality.

Each chunk is processed separately and saved as individual audio files, making it easy 
to listen to long documents in parts. The chunk size is configurable and defaults to 
1000 characters, but can be adjusted based on your needs.

This feature is particularly useful for processing lengthy documents, articles, or 
reports that would be too long for a single TTS request.
`.trim();

    // Simulate processing this as if it came from Google Docs
    const result = await generator.generateFromInput(sampleText, {
      voice: "Kore",
      enableChunking: true,
      maxChunkLength: 300, // Small chunk size for demo
    });

    console.log("\n📊 Processing result:");
    if (result.type === "chunked") {
      console.log(
        `   Document processed in ${result.chunks?.length || "unknown"} chunks`
      );
      console.log(`   Files saved to output directory`);
    } else {
      console.log(`   Single file generated: ${result.output?.filename}`);
    }

    console.log(`
✅ Example completed!

To test with real Google Docs:
1. Create a public Google Doc
2. Copy the sharing URL
3. Run: npm run cli -- --gdoc "YOUR_GOOGLE_DOCS_URL"

Or test with document ID:
   npm run cli -- --gdoc "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
`);
  } catch (error) {
    console.error("❌ Error:", error.message);

    if (error.message.includes("Google API credentials")) {
      console.log("\n💡 Setup Google API credentials to use this feature.");
    }
  }
}

// Run the example
googleDocsExample();
