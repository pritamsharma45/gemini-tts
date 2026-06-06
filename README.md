# TTS Audio Generator

A modular Text-to-Speech audio generator using Google's Gemini AI with organized project structure for easy management of prompts, voices, output, and **Google Docs integration**.

## 📁 Project Structure

```
TTS/
├── config/
│   └── settings.js         # Configuration for model, voice, audio settings
├── prompts/
│   └── prompts.js         # Organized prompt management
├── src/
│   ├── audioGenerator.js  # Core audio generation logic
│   ├── enhancedAudioGenerator.js  # Enhanced generator with Google Docs
│   ├── googleDocsService.js       # Google Docs integration
│   └── main.js           # Main application with examples
├── examples/
│   ├── quick-example.js         # Simple usage examples
│   └── google-docs-example.js   # Google Docs integration demo
├── output/               # Generated audio files (auto-created)
├── cli.js               # Command-line interface
├── package.json         # Dependencies and scripts
└── README.md           # This file
```

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment:**
   Create a `.env` file with your Gemini API key:
   ```
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **For Google Docs support (optional):**
   Add Google API credentials to your `.env` file:
   ```
   # Option 1: Service Account (Recommended)
   GOOGLE_SERVICE_ACCOUNT_PATH=path/to/your/service-account.json
   
   # Option 2: API Key (Limited functionality)
   GOOGLE_API_KEY=your_google_api_key
   ```

4. **Run examples:**
   ```bash
   npm run demo                 # Basic TTS examples
   npm run gdocs-example        # Google Docs integration demo
   ```

## 🎯 Usage

### Using the CLI (Recommended)

```bash
# Generate audio from text
npm run cli -- --text "Hello, world!"

# Use predefined prompts
npm run cli -- --prompt greetings.cheerful

# Generate from Google Docs URL 🆕
npm run cli -- --gdoc "https://docs.google.com/document/d/YOUR_DOC_ID/edit"

# Use different voice with Google Docs
npm run cli -- --gdoc "YOUR_DOC_URL" --voice Charon

# Disable chunking for long documents
npm run cli -- --gdoc "YOUR_DOC_URL" --no-chunk

# Custom chunk size
npm run cli -- --gdoc "YOUR_DOC_URL" --chunk-size 500

# List available options
npm run cli -- --list-prompts
npm run cli -- --list-voices
```

### Using the Module

```javascript
import { EnhancedAudioGenerator, getPrompt } from "./src/main.js";
import dotenv from "dotenv";

dotenv.config();

const generator = new EnhancedAudioGenerator(process.env.GEMINI_API_KEY);

// Traditional text
const prompt = getPrompt("greetings", "cheerful");
await generator.generateAndSaveAudio(prompt, "output.wav");

// Google Docs URL 🆕
const result = await generator.generateFromGoogleDocs(
  "https://docs.google.com/document/d/YOUR_DOC_ID/edit",
  { voice: "Charon", enableChunking: true }
);

// Smart detection (auto-detects Google Docs URLs)
const result2 = await generator.generateFromInput(
  "https://docs.google.com/document/d/YOUR_DOC_ID/edit"
);
```

## 📄 Google Docs Integration

### Setup Google API Access

#### Option 1: Service Account (Recommended)
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable **Google Docs API** and **Google Drive API**
4. Create a service account:
   - Go to "IAM & Admin" > "Service Accounts"
   - Click "Create Service Account"
   - Download the JSON key file
5. Add to your `.env` file:
   ```
   GOOGLE_SERVICE_ACCOUNT_PATH=path/to/your/service-account.json
   ```

#### Option 2: API Key (Limited)
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable **Google Docs API**
3. Create an API key
4. Add to your `.env` file:
   ```
   GOOGLE_API_KEY=your_google_api_key
   ```

### Document Access

For documents to be accessible:
- **Public documents**: Share with "Anyone with the link can view"
- **Service account**: Share the document with your service account email
- **Private documents**: Requires OAuth setup (advanced)

### Features

- ✅ **Automatic text extraction** from Google Docs
- ✅ **Smart chunking** for long documents
- ✅ **Metadata extraction** (title, word count, etc.)
- ✅ **Batch processing** multiple documents
- ✅ **Configurable chunk sizes**
- ✅ **Safe filename generation** from document titles

### Examples

```bash
# Process a public Google Doc
npm run cli -- --gdoc "https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit"

# Process with different voice and custom chunk size
npm run cli -- --gdoc "YOUR_DOC_URL" --voice Fenrir --chunk-size 800

# Process without chunking (single audio file)
npm run cli -- --gdoc "YOUR_DOC_URL" --no-chunk
```

## ⚙️ Configuration

### Voice Options
- **Kore** - Default female voice
- **Charon** - Male voice  
- **Fenrir** - Alternative male voice
- **Aoede** - Alternative female voice

### Audio Settings
Default configuration in `config/settings.js`:
- Sample Rate: 24,000 Hz
- Channels: 1 (Mono)
- Bit Depth: 16-bit

### Google Docs Settings
Configure in `config/settings.js`:
- `maxChunkLength`: 1000 characters (default)
- `enableChunking`: true/false
- `chunkPrefix`: "chunk_"
- `includeTitle`: true

## 📝 Managing Prompts

### Predefined Prompts
Prompts are organized by category in `prompts/prompts.js`:

- **greetings**: cheerful, morning, evening, casual
- **announcements**: meeting, break, focus
- **custom**: motivational, calm, celebration

### Adding Custom Prompts

```javascript
import { addCustomPrompt, getPrompt } from "./prompts/prompts.js";

// Add a new prompt
addCustomPrompt("birthday", "Happy birthday! Hope you have a wonderful day!");

// Use the new prompt
const prompt = getPrompt("custom", "birthday");
```

## 🎵 Output Management

- Audio files are saved to the `output/` directory by default
- Automatic timestamped filenames if none specified
- Configurable output directory in settings
- WAV format with customizable audio quality
- **Google Docs**: Filenames based on document titles

## 📖 Available Scripts

- `npm start` - Run the main demo application
- `npm run cli` - Access the command-line interface
- `npm run demo` - Run example generations
- `npm run help` - Show CLI help
- `npm run gdocs-example` - Test Google Docs integration 🆕
- `npm run quick-example` - Quick usage examples

## 🔧 Advanced Usage

### Batch Processing Google Docs

```javascript
import { EnhancedAudioGenerator } from "./src/enhancedAudioGenerator.js";

const generator = new EnhancedAudioGenerator(process.env.GEMINI_API_KEY);

const docUrls = [
  "https://docs.google.com/document/d/DOC1_ID/edit",
  "https://docs.google.com/document/d/DOC2_ID/edit"
];

const results = await generator.batchProcessGoogleDocs(docUrls, {
  voice: "Charon",
  enableChunking: true
});
```

### Custom Chunking Strategy

```javascript
import { GoogleDocsService } from "./src/googleDocsService.js";

const docsService = new GoogleDocsService();
const chunks = docsService.splitTextIntoChunks(longText, 500);
```

### Document Information Only

```javascript
const docContent = await docsService.getDocumentContent(docUrl);
console.log(`Title: ${docContent.title}`);
console.log(`Words: ${docContent.wordCount}`);
console.log(`Characters: ${docContent.characterCount}`);
```

## 🚨 Troubleshooting

### Google Docs Access Issues

1. **Document not found (404)**:
   - Verify the document URL/ID is correct
   - Ensure the document exists and is accessible

2. **Access denied (403)**:
   - Make document public ("Anyone with link can view")
   - Or share with your service account email

3. **No Google API credentials**:
   - Set up service account or API key (see setup section above)
   - Verify `.env` file has correct path/key

4. **API not enabled**:
   - Enable Google Docs API in Google Cloud Console
   - Enable Google Drive API for full functionality

## 🤝 Contributing

Feel free to add new prompts, voices, or features! The modular structure makes it easy to extend functionality.

## 📄 License

This project is for educational and personal use. 