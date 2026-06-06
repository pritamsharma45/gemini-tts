import { google } from "googleapis";
import dotenv from "dotenv";

dotenv.config();

async function testAuth() {
  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: process.env.GOOGLE_SERVICE_ACCOUNT_PATH,
      scopes: [
        "https://www.googleapis.com/auth/documents.readonly",
        "https://www.googleapis.com/auth/drive.readonly",
      ],
    });

    const docs = google.docs({ version: "v1", auth });
    const drive = google.drive({ version: "v3", auth });

    // Test specific document access
    const documentId = "1PGcbPRRCT5igyMK3qjlVjYCeh8suKjMbSZ3oytCTMCw";

    console.log("Testing access to document:", documentId);

    // First try to get document metadata
    const docResponse = await docs.documents.get({
      documentId: documentId,
      fields: "title,revisionId",
    });

    console.log("✅ Successfully accessed document!");
    console.log("Document title:", docResponse.data.title);

    // Get the service account email
    const client = await auth.getClient();
    console.log("Service account email:", client.email);
  } catch (error) {
    console.error("❌ Access failed:", error.message);
    if (error.response) {
      console.error("Response data:", error.response.data);
      console.error("Status:", error.response.status);
    }
  }
}

testAuth();
