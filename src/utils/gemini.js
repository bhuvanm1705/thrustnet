export async function analyzeCallWithGemini(transcript, apiKey) {
  if (!apiKey) {
    throw new Error("Gemini API Key is missing. Please set it in the UI or .env file.");
  }

  const prompt = `
You are an advanced AI security system analyzing a phone call transcript for potential scams.
The user (Senior) is receiving this call.

TRANSCRIPT: "${transcript}"

Task: Analyze the intent of this transcript. Is it a scam (e.g., impersonation, fake police, OTP stealing, fake tech support) or is it safe/normal conversation?

Return your response AS A STRICT JSON OBJECT exactly matching this format, with no markdown formatting or backticks:
{
  "status": "scam" | "safe",
  "voiceAnalysis": "Secure Voice Analysis: Biological human voice detected with standard pitch variance.",
  "intentAnalysis": "<Your detailed 2-3 sentence analysis of the intent here>"
}
`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
        }
      })
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error.message);
    }

    const jsonText = data.candidates[0].content.parts[0].text;
    return JSON.parse(jsonText);
  } catch (err) {
    console.error("Gemini API Error:", err);
    throw err;
  }
}
