require('dotenv').config();

const { GoogleGenAI, Type, createPartFromUri } = require('@google/genai');


const ai = new GoogleGenAI({});

const analyzeTikTokVideo = async (mp4FilePath) => {
  console.log('Uploading video to Gemini...');
  const uploadedFile = await ai.files.upload({
    file: mp4FilePath,
    mimeType: 'video/mp4',
  });

  let fileState = await ai.files.get({ name: uploadedFile.name });
  while (fileState.state === 'PROCESSING') {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    fileState = await ai.files.get({ name: uploadedFile.name });
  }

  const prompt = `
  Watch and listen to this TikTok video carefully. Fact-check the claims made in the video.
  Return a structured JSON analysis matching the required schema:
  - overall_status MUST be strictly one of: "Verified Legitimate", "Potentially Misleading", or "Purely Fake".
  - Extract 2 to 4 specific factual claims from the video for "claims".
  - For each claim, include "timestamp_label" as the exact moment the claim appears in the video in MM:SS format (e.g., "0:04" or "0:18"). If it spans a few seconds, give the starting timestamp.
  - IMPORTANT: For every claim, "verdict" MUST be strictly one of these exact 3 words: "Misleading", "Supported", or "Unverified". Do NOT use any other words like "False" or "Staged".
  - Provide 1 to 2 credible real-world news or official sources (e.g. Straits Times, CNA, Reuters, gov.sg) relevant to verifying these claims.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: [
      createPartFromUri(uploadedFile.uri, uploadedFile.mimeType),
      prompt,
    ],
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overall_status: { type: Type.STRING },
          headline: { type: Type.STRING },
          subheadline: { type: Type.STRING },
          ai_feedback: { type: Type.STRING },

          claims: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                claim_text: { type: Type.STRING },
                timestamp_label: { type: Type.STRING },
                verdict: { type: Type.STRING }, 
                display_order: { type: Type.INTEGER },
              },
              required: ['claim_text', 'verdict', 'display_order'],
            },
          },

          sources: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                publisher_name: { type: Type.STRING },
                summary_snippet: { type: Type.STRING },
                published_date: { type: Type.STRING },
                article_url: { type: Type.STRING },
              },
              required: ['publisher_name', 'summary_snippet', 'published_date'],
            },
          },
        },
        required: ['overall_status', 'headline', 'subheadline', 'ai_feedback', 'claims', 'sources'],
      },
    },
  });

  await ai.files.delete({ name: uploadedFile.name });

  const parsed = JSON.parse(response.text);

  // Safety normalizer: forces any unexpected AI wording into your 3 exact badge types
  const allowedVerdicts = ['Misleading', 'Supported', 'Unverified'];
  parsed.claims = parsed.claims.map((claim) => ({
    ...claim,
    timestamp_label: claim.timestamp_label || null,
    verdict: allowedVerdicts.includes(claim.verdict) ? claim.verdict : 'Misleading',
  }));

  return parsed;
};

module.exports = { analyzeTikTokVideo };
