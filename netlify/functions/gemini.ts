/**
 * PLANOVA - Netlify Serverless Function for Google Gemini API Proxy
 * Strictly ZERO-COST Architecture:
 * 1. Operates on Netlify's 100% Free Starter Tier (125,000 function invocations/month).
 * 2. GEMINI_API_KEY is stored securely in Netlify Environment Variables (never exposed in client bundle).
 * 3. Enforces eligible free flash models only; rejects all paid models (Pro / Ultra).
 * 4. Transparently surfaces quota exhaustion (HTTP 429) and provides high-demand fallback.
 */

const ALLOWED_FREE_MODELS = [
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
];

interface NetlifyEvent {
  httpMethod: string;
  headers: Record<string, string | undefined>;
  body: string | null;
  isBase64Encoded?: boolean;
}

interface NetlifyResponse {
  statusCode: number;
  headers?: Record<string, string>;
  body: string;
}

export const handler = async (event: NetlifyEvent): Promise<NetlifyResponse> => {
  const responseHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  // Handle CORS Preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: responseHeaders,
      body: '',
    };
  }

  // Enforce POST method
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: responseHeaders,
      body: JSON.stringify({
        error: {
          code: 'METHOD_NOT_ALLOWED',
          message: 'Only POST requests are supported.',
          messageHi: 'केवल POST अनुरोध समर्थित हैं।',
        },
      }),
    };
  }

  // Server-side Secret API Key (Configured in Netlify Site Settings > Environment Variables)
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return {
      statusCode: 503,
      headers: responseHeaders,
      body: JSON.stringify({
        error: {
          code: 'API_KEY_MISSING',
          message: 'Server configuration error: GEMINI_API_KEY is missing in Netlify Environment Variables.',
          messageHi: 'सर्वर पर GEMINI_API_KEY अनुपलब्ध है। कृपया Netlify साइट सेटिंग्स में GEMINI_API_KEY जोड़ें।',
        },
      }),
    };
  }

  // Parse Request Body
  let parsedBody: Record<string, any> = {};
  try {
    const rawBody = event.isBase64Encoded && event.body
      ? Buffer.from(event.body, 'base64').toString('utf8')
      : event.body || '{}';
    parsedBody = JSON.parse(rawBody);
  } catch (parseErr: any) {
    return {
      statusCode: 400,
      headers: responseHeaders,
      body: JSON.stringify({
        error: {
          code: 'INVALID_JSON',
          message: 'Request body must be valid JSON.',
          messageHi: 'अनुरोध बॉडी वैध JSON होनी चाहिए।',
        },
      }),
    };
  }

  const { contents, systemInstruction, generationConfig, model } = parsedBody;

  if (!contents || !Array.isArray(contents)) {
    return {
      statusCode: 400,
      headers: responseHeaders,
      body: JSON.stringify({
        error: {
          code: 'INVALID_PAYLOAD',
          message: 'Request payload must contain a valid "contents" array.',
          messageHi: 'अनुरोध में वैध "contents" ऐरे होना आवश्यक है।',
        },
      }),
    };
  }

  // Model Validation - Strictly Free Models Only
  const targetModel = model || process.env.GEMINI_MODEL || 'gemini-3.5-flash';
  const isFreeModel = ALLOWED_FREE_MODELS.some((m) => targetModel.toLowerCase().includes(m));

  if (!isFreeModel) {
    return {
      statusCode: 400,
      headers: responseHeaders,
      body: JSON.stringify({
        error: {
          code: 'DISALLOWED_PAID_MODEL',
          message: `Model "${targetModel}" is not an eligible free-tier model. PLANOVA strictly permits free flash models only.`,
          messageHi: `मॉडल "${targetModel}" निःशुल्क मॉडल नहीं है। प्लानोवा केवल निःशुल्क फ़्लैश मॉडल की अनुमति देता है।`,
        },
      }),
    };
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${apiKey}`;

    const payload: Record<string, unknown> = {
      contents,
      generationConfig: generationConfig || { temperature: 0.7, maxOutputTokens: 2048 },
    };

    if (systemInstruction) {
      payload.systemInstruction = systemInstruction;
    }

    let response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    // High-demand resilience: if primary flash model returns 503 or 404, fallback to gemini-3.5-flash-lite
    if ((response.status === 503 || response.status === 404) && targetModel !== 'gemini-3.5-flash-lite') {
      const fallbackEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;
      const fallbackResp = await fetch(fallbackEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (fallbackResp.ok) {
        response = fallbackResp;
      }
    }

    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data?.error?.message || `Google API error (HTTP ${response.status})`;
      return {
        statusCode: response.status,
        headers: responseHeaders,
        body: JSON.stringify({
          error: {
            code: response.status === 429 ? 'QUOTA_EXHAUSTED' : 'UPSTREAM_API_ERROR',
            status: response.status,
            message: errorMsg,
            messageHi: response.status === 429
              ? 'निःशुल्क दैनिक कोटा समाप्त हो गया है। कृपया कुछ समय बाद पुनः प्रयास करें।'
              : 'गूगल जेमिनी एपीआई से प्रतिक्रिया प्राप्त करने में त्रुटि।',
          },
        }),
      };
    }

    return {
      statusCode: 200,
      headers: responseHeaders,
      body: JSON.stringify(data),
    };
  } catch (err: any) {
    return {
      statusCode: 500,
      headers: responseHeaders,
      body: JSON.stringify({
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: err.message || 'An unexpected error occurred in the Gemini proxy.',
          messageHi: 'जेमिनी प्रॉक्सी में अप्रत्याशित त्रुटि उत्पन्न हुई।',
        },
      }),
    };
  }
};

export default handler;
