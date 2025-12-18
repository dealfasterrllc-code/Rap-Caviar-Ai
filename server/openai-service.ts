import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || process.env.REPLIT_AI_API_KEY,
});

export function getOpenAIClient() {
  return openai;
}

async function verifyOpenAIConnection() {
  try {
    console.log("--- STARTING OPENAI API KEY TEST ---");
    const client = getOpenAIClient();
    const models = await client.models.list();

    if (models.data && models.data.length > 0) {
      console.log("✅ SUCCESS: OpenAI API Key is VALID.");
      console.log(`Found ${models.data.length} models, e.g., ${models.data[0].id}`);
    } else {
      console.error("❌ FAILURE: OpenAI API Key is INVALID or has no available models.");
    }
  } catch (error) {
    console.error("❌ FAILURE: OpenAI Connection Test Failed.", error.message);
  } finally {
    console.log("--- OPENAI API KEY TEST COMPLETE ---");
  }
}

// Run the test
verifyOpenAIConnection();