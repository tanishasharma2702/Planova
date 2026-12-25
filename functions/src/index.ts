import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

/**
 * Server-side Gemini API Proxy for NOVA AI Chatbot
 * Securely reads GEMINI_API_KEY from environment secrets
 */
export const chatWithNova = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'You must be signed in to PLANOVA to converse with NOVA.'
    );
  }

  const { history, userMessage, language } = data;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new functions.https.HttpsError(
      'failed-precondition',
      'Server configuration error: Gemini API key is missing.'
    );
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const formattedHistory = (history || []).map((msg: { role: string; content: string }) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    formattedHistory.push({
      role: 'user',
      parts: [{ text: userMessage }],
    });

    const systemInstruction = `
      You are NOVA, the official intelligent AI co-planner for PLANOVA ("Plan Smart. Celebrate Big.").
      Communicate fluently in ${language === 'hi' ? 'Hindi (हिन्दी)' : 'English and Hinglish'}.
      Maintain context, provide realistic budget estimates for Indian cities, and never fabricate external booking confirmations.
    `;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: formattedHistory,
        systemInstruction: { parts: [{ text: systemInstruction }] },
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
      }),
    });

    const resData = await response.json();
    const textOutput = resData?.candidates?.[0]?.content?.parts?.[0]?.text;

    return { reply: textOutput || 'No response generated.' };
  } catch (error: any) {
    throw new functions.https.HttpsError('internal', error.message || 'Gemini error');
  }
});

/**
 * Server-side Event Plan Generator with structured JSON parsing
 */
export const generateEventPlan = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated.');
  }

  const { eventDetails, language } = data;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new functions.https.HttpsError('failed-precondition', 'Gemini API key is not configured.');
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const prompt = `
      Generate a realistic, itemized event plan in JSON for:
      Name: ${eventDetails.name}
      Type: ${eventDetails.type}
      Date: ${eventDetails.date}
      Location: ${eventDetails.location}
      Budget: ₹${eventDetails.totalBudget}
      Guests: ${eventDetails.guestCount}
      Language: ${language === 'hi' ? 'Hindi' : 'English'}
    `;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
      }),
    });

    const resData = await response.json();
    const jsonText = resData?.candidates?.[0]?.content?.parts?.[0]?.text;

    return JSON.parse(jsonText);
  } catch (err: any) {
    throw new functions.https.HttpsError('internal', err.message);
  }
});

/**
 * Triggered on user account deletion to cascade delete all user-owned data
 */
export const onUserDeleted = functions.auth.user().onDelete(async (user) => {
  const uid = user.uid;
  const batch = db.batch();

  // 1. Delete user profile
  batch.delete(db.collection('users').doc(uid));

  // 2. Delete all user events
  const eventsSnap = await db.collection('events').where('userId', '==', uid).get();
  eventsSnap.forEach((doc) => batch.delete(doc.ref));

  // 3. Delete expenses
  const expSnap = await db.collection('expenses').where('userId', '==', uid).get();
  expSnap.forEach((doc) => batch.delete(doc.ref));

  // 4. Delete guests
  const guestSnap = await db.collection('guests').where('userId', '==', uid).get();
  guestSnap.forEach((doc) => batch.delete(doc.ref));

  // 5. Delete tasks
  const taskSnap = await db.collection('tasks').where('userId', '==', uid).get();
  taskSnap.forEach((doc) => batch.delete(doc.ref));

  await batch.commit();
});
