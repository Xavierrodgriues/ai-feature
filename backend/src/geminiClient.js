import fetch from "node-fetch";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// ✔ NEW GEMINI 2.0 FLASH ENDPOINT
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

export async function extractResumeWithGemini(rawText) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in .env");
  }

  const prompt = `
You are a resume parser for a resume-building platform.
Input is raw text of a resume. Section names vary widely.

Extract the resume into a CLEAN JSON object with GENERIC fields.

Return **ONLY valid JSON**, no explanation, no markdown, no codeblocks.

JSON structure:

{
  "name": "",
  "contact": {
    "phone": "",
    "email": "",
    "location": "",
    "linkedin": ""
  },
  "summary": "",
  "skills": [],
  "experience": [
    {
      "title": "",
      "company": "",
      "location": "",
      "startDate": "",
      "endDate": "",
      "bullets": []
    }
  ],
  "education": [
    {
      "degree": "",
      "field": "",
      "institution": "",
      "location": "",
      "startDate": "",
      "endDate": ""
    }
  ],
  "certifications": [],
  "projects": []
}

Resume text:
${rawText}
`;

  const payload = {
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }]
      }
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 4096
    }
  };

  // ----------- CALL GEMINI 2.0 FLASH -----------
  const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("Gemini API Error:", errText);
    throw new Error("Gemini 2.0 Flash request failed");
  }

  const result = await response.json();

  const responseText =
    result?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

  // ----------- CLEANUP JSON (MOST IMPORTANT PART) -----------
  const cleaned = responseText
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .replace(/^\s*Here is the JSON\s*:/i, "")
    .replace(/^\s*JSON\s*:/i, "")
    .trim();

  const jsonStart = cleaned.indexOf("{");
  const jsonEnd = cleaned.lastIndexOf("}");

  if (jsonStart === -1 || jsonEnd === -1) {
    console.error("CLEANED TEXT (NO JSON FOUND):\n", cleaned);
    throw new Error("No JSON object found in Gemini response");
  }

  const jsonString = cleaned.slice(jsonStart, jsonEnd + 1);

  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.error(
      "JSON parsing failed\n==== RAW CLEANED JSON STRING ====\n",
      jsonString
    );
    throw new Error("Gemini returned invalid JSON after cleanup");
  }
}
