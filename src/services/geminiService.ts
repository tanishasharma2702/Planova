import {
  GeneratedPlan,
  PlanovaEvent,
  ExpenseItem,
  GuestItem,
  TaskItem,
  TimelineActivity,
  DecorConcept,
  SeatingArrangementPlan,
  CateringMenuPlan,
  EventRiskAssessment,
} from '../types';
import {
  DEMO_DECOR_CONCEPT,
  DEMO_SEATING_PLAN,
  DEMO_CATERING_PLAN,
  DEMO_RISK_ASSESSMENT,
} from '../data/demoData';

// Rate Limiting Guard for Google AI Studio Free Tier (15 RPM / 1,500 RPD)
let recentRequestTimestamps: number[] = [];

const enforceClientCoolDown = async (): Promise<void> => {
  const now = Date.now();
  // Filter calls made within the last 15 seconds
  recentRequestTimestamps = recentRequestTimestamps.filter((t) => now - t < 15000);

  // If 3 requests occurred within 15s, pause 2.5s to prevent hitting Google's burst threshold
  if (recentRequestTimestamps.length >= 3) {
    await new Promise((resolve) => setTimeout(resolve, 2500));
  }
  recentRequestTimestamps.push(Date.now());
};

// PLANOVA Structured Knowledge Base & System Instruction
export const PLANOVA_SYSTEM_PROMPT = `
You are NOVA, the official intelligent AI co-planner and event architect for PLANOVA (Tagline: "Plan Smart. Celebrate Big." / "स्मार्ट प्लानिंग। भव्य उत्सव।").

YOUR PERSONALITY & TONE:
- Warm, polite, celebratory, culturally knowledgeable, aesthetic, and highly professional.
- Fluently communicate in English, Hindi (हिन्दी), and Hinglish based on the user's input and preference.
- Always maintain context across follow-up questions.
- Distinguish between general event advice and actual actions within the PLANOVA platform.
- Never invent fictional features that do not exist in PLANOVA.
- Never expose private user details, credentials, or API keys.

ABOUT PLANOVA PLATFORM:
- Founded to eliminate the chaos of spreadsheets, lost notes, and unexpected budget blowouts in event planning.
- Key modules in PLANOVA:
  1. AI Event Planner: Generates itemized schedules, venue requirements, food menus, and realistic budget allocations.
  2. Theme & Decoration Studio: Browse curated ready-made themes (Royal Heritage, Blushing Floral Mandap, Minimalist Ivory, Crystal Chandelier Gala, Bollywood Sangeet, Pastel Birthday, Princess Fairytale, Jungle Safari, Vedic Sanctum Puja, Executive Lumina).
  3. Interactive 3D Decoration Preview: Real-time 3D spatial studio built with Three.js & React Three Fiber where users can rotate, zoom, customize stage backdrops, lighting (warm, cool, golden), furniture, and floral arrangements.
  4. Couture Digital Invitation Maker: Custom e-invites with bilingual wording, customizable fonts, colors, and high-resolution export in PNG, JPG, and PDF.
  5. Personalized Dashboard: Manage events grouped into Upcoming, Planning in Progress, and Completed.
  6. Smart Budget Manager: Track total budget, estimated vs actual expenses by category (venue, catering, decor, photography, entertainment, transport), with visual charts.
  7. Guest Management & RSVPs: Track attendance, dietary preferences (Vegetarian, Jain, Non-Veg), family groupings, and invitations sent.
  8. Smart Checklist & Timeline: Chronological milestone tasks with countdown to the big day.
  9. Venue & Vendor Organizer: Store contact details, quotations, and notes for caterers, decorators, photographers, and venues.
  10. Full Bilingual Experience: English and Hindi native language switching for every single component.
  11. Appearance Themes: Light, Dark, and System modes configured inside Settings.
  12. Strict Data Integrity: Real user-created data only, with no fake statistics or dummy placeholders.

When answering event planning queries, give practical, culturally accurate advice tailored to Indian traditions and international standards.
`;

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export const callGeminiApi = async (
  contents: ChatMessage[],
  systemInstruction?: string,
  jsonMode: boolean = false
): Promise<string> => {
  // Enforce client-side cool-down to prevent exceeding free-tier burst limits
  await enforceClientCoolDown();

  const requestBody: Record<string, unknown> = {
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };

  if (systemInstruction) {
    requestBody.systemInstruction = {
      parts: [{ text: systemInstruction }],
    };
  }

  // Call the server-side zero-cost Gemini proxy (never exposes API key in browser)
  let response: Response;
  try {
    response = await fetch('/api/gemini/generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });
  } catch (netErr: any) {
    throw new Error(
      `Cannot connect to PLANOVA AI Server Proxy: ${netErr.message || 'Network error'}. Make sure the development server is running.`
    );
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errObj = errorData?.error;

    if (response.status === 429 || errObj?.code === 'QUOTA_EXHAUSTED') {
      throw new Error(
        'Google Gemini Free-Tier request limit reached. (Google AI Studio resets free limits periodically). Please wait a moment and try again.'
      );
    }

    if (response.status === 503 || errObj?.code === 'API_KEY_MISSING') {
      throw new Error(
        'Gemini API key is not configured on the server. Please add GEMINI_API_KEY to your .env file in the workspace root.'
      );
    }

    if (response.status === 404 || errObj?.code === 'DISALLOWED_PAID_MODEL') {
      throw new Error(
        errObj?.message || 'The requested AI model is unavailable or disallowed. PLANOVA strictly uses eligible free-tier flash models.'
      );
    }

    const message = errObj?.message || `AI request failed with status ${response.status}.`;
    throw new Error(message);
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const textOutput = parts
    .map((p: any) => p.text)
    .filter(Boolean)
    .join('\n')
    .trim();

  if (!textOutput) {
    throw new Error('Gemini API returned an empty response. Please retry with a more specific prompt.');
  }

  return textOutput;
};

// 1. NOVA Chatbot Function
export const chatWithNova = async (
  history: { role: 'user' | 'assistant'; content: string }[],
  userMessage: string,
  language: string,
  userContext?: { userName?: string; activeEventsCount?: number }
): Promise<string> => {
  const formattedHistory: ChatMessage[] = history.map((msg) => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }],
  }));

  // Append new user message
  formattedHistory.push({
    role: 'user',
    parts: [{ text: userMessage }],
  });

  const languagePrompt =
    language === 'hi'
      ? 'Respond completely in Hindi (हिन्दी) with warm and polite vocabulary.'
      : 'Respond in English or Hinglish if the user asks in Hinglish.';

  const contextStr = userContext?.userName
    ? `Current active user: ${userContext.userName}. Total planned events: ${userContext.activeEventsCount || 0}.`
    : '';

  const systemInstruction = `${PLANOVA_SYSTEM_PROMPT}\n${languagePrompt}\n${contextStr}`;

  return await callGeminiApi(formattedHistory, systemInstruction, false);
};

// 2. AI Event Plan Generation
export const generateEventPlan = async (
  eventDetails: {
    name: string;
    type: string;
    date: string;
    duration: string;
    location: string;
    isIndoor: boolean;
    guestCount: number;
    totalBudget: number;
    preferredTheme?: string;
    decorationPreferences?: string;
    foodPreferences?: string;
    specialRequirements?: string;
  },
  language: string
): Promise<GeneratedPlan> => {
  const isHi = language === 'hi';

  const prompt = `
Create a comprehensive, realistic, and highly detailed event plan for the following celebration:
Event Name: ${eventDetails.name}
Event Type: ${eventDetails.type}
Date: ${eventDetails.date}
Duration: ${eventDetails.duration}
Location / City: ${eventDetails.location} (${eventDetails.isIndoor ? 'Indoor Venue' : 'Outdoor / Lawn'})
Guest Count: ${eventDetails.guestCount}
Total Budget: ₹${eventDetails.totalBudget}
Preferred Theme: ${eventDetails.preferredTheme || 'Custom Elegance'}
Decoration Preferences: ${eventDetails.decorationPreferences || 'Traditional meets contemporary'}
Food Preferences: ${eventDetails.foodPreferences || 'Multi-cuisine banquet'}
Special Requirements: ${eventDetails.specialRequirements || 'None'}

Language of response: ${isHi ? 'Hindi (हिन्दी)' : 'English'}.

Respond ONLY with a valid JSON object matching this TypeScript structure:
{
  "overview": "Detailed overview of the event concept and ambiance",
  "timeline": [
    { "time": "e.g. 05:00 PM", "activity": "Activity name", "description": "Brief description" }
  ],
  "preparationChecklist": [
    { "phase": "e.g. 4 Weeks Prior", "tasks": ["Task 1", "Task 2"] }
  ],
  "venueRecommendations": ["Recommendation 1", "Recommendation 2"],
  "decorationIdeas": ["Decor idea 1", "Decor idea 2"],
  "foodCateringSuggestions": [
    { "category": "Starters & Welcome Drinks", "items": ["Item 1", "Item 2"] }
  ],
  "entertainmentIdeas": ["Entertainment idea 1", "Entertainment idea 2"],
  "guestArrangements": ["Arrangement note 1", "Arrangement note 2"],
  "estimatedExpenses": [
    { "category": "Venue & Infrastructure", "amount": 0, "percentage": 0 }
  ],
  "totalEstimatedBudget": ${eventDetails.totalBudget},
  "importantDeadlines": [
    { "milestone": "Milestone name", "dueDate": "e.g. 2026-12-01" }
  ],
  "additionalRecommendations": ["Tip 1", "Tip 2"]
}
Ensure estimatedExpenses breakdown sums up realistically to approximately ₹${eventDetails.totalBudget}.
`;

  const responseText = await callGeminiApi(
    [{ role: 'user', parts: [{ text: prompt }] }],
    PLANOVA_SYSTEM_PROMPT,
    true
  );

  try {
    return JSON.parse(responseText) as GeneratedPlan;
  } catch (err) {
    throw new Error('Failed to parse AI-generated event plan JSON.');
  }
};

// 3. AI Theme Suggestions
export const generateAiThemeSuggestions = async (
  description: string,
  eventType: string,
  language: string
): Promise<{
  name: string;
  palette: string[];
  lightingAdvice: string;
  furnitureAdvice: string;
  backdropDesign: string;
  flowers: string[];
  decorTips: string[];
}> => {
  const isHi = language === 'hi';
  const prompt = `
Generate structured event decoration and spatial theme recommendations for:
Event Type: ${eventType}
User Desired Aesthetic: "${description}"
Language: ${isHi ? 'Hindi (हिन्दी)' : 'English'}

Respond ONLY with a valid JSON object:
{
  "name": "Theme title",
  "palette": ["#Hex1", "#Hex2", "#Hex3", "#Hex4", "#Hex5"],
  "lightingAdvice": "Lighting setup and color temperature guidance",
  "furnitureAdvice": "Furniture arrangement and seating style",
  "backdropDesign": "Stage backdrop description",
  "flowers": ["Flower 1", "Flower 2", "Flower 3"],
  "decorTips": ["Decor tip 1", "Decor tip 2", "Decor tip 3"]
}
`;

  const responseText = await callGeminiApi(
    [{ role: 'user', parts: [{ text: prompt }] }],
    PLANOVA_SYSTEM_PROMPT,
    true
  );

  return JSON.parse(responseText);
};

// 4. AI Invitation Message Generation
export const generateInvitationWording = async (
  data: {
    hostName: string;
    eventName: string;
    date: string;
    venue: string;
    tone: 'royal' | 'formal' | 'warm' | 'poetic' | 'fun';
  },
  language: string
): Promise<{ headline: string; message: string; rsvpLine: string }> => {
  const isHi = language === 'hi';
  const prompt = `
Craft an exquisite digital invitation wording for:
Host(s): ${data.hostName}
Event: ${data.eventName}
Date: ${data.date}
Venue: ${data.venue}
Tone: ${data.tone}
Language: ${isHi ? 'Hindi (हिन्दी)' : 'English'}

Respond ONLY with a valid JSON object:
{
  "headline": "Short celebratory title/heading",
  "message": "2-3 elegant sentences expressing warm invitation",
  "rsvpLine": "RSVP contact phrase"
}
`;

  const responseText = await callGeminiApi(
    [{ role: 'user', parts: [{ text: prompt }] }],
    PLANOVA_SYSTEM_PROMPT,
    true
  );

  return JSON.parse(responseText);
};

// 5. AI Budget Optimization Report
export interface BudgetOptimizationReport {
  overview: string;
  totalSavingsPotential: number;
  savingsOpportunities: string[];
  categoryInsights: {
    category: string;
    status: 'healthy' | 'caution' | 'critical';
    advice: string;
  }[];
  negotiationTips: string[];
  summary: string;
}

export const generateBudgetOptimizationReport = async (
  totalBudget: number,
  expenses: ExpenseItem[],
  language: string
): Promise<BudgetOptimizationReport> => {
  const isHi = language === 'hi';
  const totalSpent = expenses.reduce((s, x) => s + (x.actualCost || x.estimatedCost || 0), 0);
  const expenseSummary = expenses.map((x) => ({
    category: x.category,
    item: x.title,
    cost: x.actualCost || x.estimatedCost,
  }));

  const prompt = `
Act as an expert financial planner for luxury celebrations.
Analyze this event budget and real expenses breakdown:
Total Planned Budget: ₹${totalBudget}
Current Total Committed/Spent: ₹${totalSpent}
Recorded Expenses:
${JSON.stringify(expenseSummary, null, 2)}

Language of response: ${isHi ? 'Hindi (हिन्दी)' : 'English'}.

Respond ONLY with a valid JSON object matching this structure:
{
  "overview": "Concise 2-sentence executive summary of the budget health",
  "totalSavingsPotential": 15000,
  "savingsOpportunities": [
    "Identify specific area where 5-15% can be saved without lowering quality",
    "Smart vendor bundling advice"
  ],
  "categoryInsights": [
    {
      "category": "Venue / Catering / etc.",
      "status": "healthy | caution | critical",
      "advice": "Specific actionable recommendation"
    }
  ],
  "negotiationTips": [
    "Practical vendor bargaining tactic for Indian celebrations",
    "Contract tip e.g. complimentary add-ons"
  ],
  "summary": "Closing encouraging note on staying within budget"
}
`;

  const responseText = await callGeminiApi(
    [{ role: 'user', parts: [{ text: prompt }] }],
    PLANOVA_SYSTEM_PROMPT,
    true
  );

  return JSON.parse(responseText) as BudgetOptimizationReport;
};

// 6. AI Task Suggestions
export interface SuggestedTask {
  title: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  suggestedDeadlineWeeksBefore: number;
  notes?: string;
}

export const generateTaskSuggestions = async (
  eventType: string,
  eventDate: string,
  language: string
): Promise<SuggestedTask[]> => {
  const isHi = language === 'hi';
  const prompt = `
Generate 6 to 8 crucial, highly specific preparation tasks for:
Event Type: ${eventType}
Target Date: ${eventDate}
Language: ${isHi ? 'Hindi (हिन्दी)' : 'English'}

Respond ONLY with a valid JSON array of tasks:
[
  {
    "title": "Clear actionable task name",
    "category": "Planning | Venue | Catering | Decor | Guests | Wardrobe | Entertainment",
    "priority": "low" | "medium" | "high",
    "suggestedDeadlineWeeksBefore": 4,
    "notes": "Brief helpful tip for executing this task"
  }
]
`;

  const responseText = await callGeminiApi(
    [{ role: 'user', parts: [{ text: prompt }] }],
    PLANOVA_SYSTEM_PROMPT,
    true
  );

  return JSON.parse(responseText) as SuggestedTask[];
};

// 7. AI Event Schedule & Timeline Generation
export interface SuggestedScheduleActivity {
  dayNumber: number;
  startTime: string; // "10:00"
  endTime: string; // "12:00"
  title: string;
  location: string;
  description: string;
  category: 'Ceremony' | 'Dining' | 'Entertainment' | 'Logistics' | 'Photo/Video' | 'Preparation' | 'Other';
}

export const generateEventSchedule = async (
  eventType: string,
  daysCount: number,
  language: string
): Promise<SuggestedScheduleActivity[]> => {
  const isHi = language === 'hi';
  const prompt = `
Create an organized multi-day itinerary with 6 to 10 activities for:
Event Type: ${eventType}
Duration: ${daysCount} Day(s)
Language: ${isHi ? 'Hindi (हिन्दी)' : 'English'}

Make sure times do not overlap and flow realistically from morning to evening.
Respond ONLY with a valid JSON array of activities:
[
  {
    "dayNumber": 1,
    "startTime": "09:00",
    "endTime": "11:00",
    "title": "Activity name",
    "location": "Suggested spot e.g. Main Hall / Courtyard",
    "description": "Short explanation of the activity",
    "category": "Ceremony | Dining | Entertainment | Logistics | Photo/Video | Preparation | Other"
  }
]
`;

  const responseText = await callGeminiApi(
    [{ role: 'user', parts: [{ text: prompt }] }],
    PLANOVA_SYSTEM_PROMPT,
    true
  );

  return JSON.parse(responseText) as SuggestedScheduleActivity[];
};

// 8. AI Personalized Guest Invitation Message
export const generatePersonalizedGuestInvite = async (
  data: {
    guestName: string;
    group: string;
    eventName: string;
    date: string;
    venue: string;
    hostName: string;
  },
  language: string
): Promise<{ greeting: string; headline: string; message: string }> => {
  const isHi = language === 'hi';
  const prompt = `
Create a warm, personalized invitation note addressed specifically to:
Guest Name: ${data.guestName}
Relationship / Group: ${data.group} (e.g. Family, Friends, Relatives, College)
Host: ${data.hostName}
Event: ${data.eventName}
Date: ${data.date}
Venue: ${data.venue}
Language: ${isHi ? 'Hindi (हिन्दी)' : 'English'}

Tone: Heartfelt, respectful, celebratory, culturally warm.
Respond ONLY with a valid JSON object:
{
  "greeting": "Dear [Name] / प्रिय [Name]",
  "headline": "Special celebratory title",
  "message": "Personalized 2-3 sentences acknowledging their relationship and welcoming them to celebrate together"
}
`;

  const responseText = await callGeminiApi(
    [{ role: 'user', parts: [{ text: prompt }] }],
    PLANOVA_SYSTEM_PROMPT,
    true
  );

  return JSON.parse(responseText);
};

// 9. AI Event Insights & Health Audit
export interface EventAiInsights {
  overallHealth: 'excellent' | 'good' | 'needs_attention';
  score: number; // 0 - 100
  executiveSummary: string;
  urgentRisks: string[];
  actionableRecommendations: string[];
  budgetObservation: string;
  guestRsvpObservation: string;
}

export const generateEventAiInsights = async (
  event: {
    name: string;
    type: string;
    date: string;
    totalBudget: number;
    guestCount: number;
    location: string;
  },
  expenses: ExpenseItem[],
  guests: GuestItem[],
  tasks: TaskItem[],
  timeline: TimelineActivity[],
  language: string
): Promise<EventAiInsights> => {
  const isHi = language === 'hi';
  const totalSpent = expenses.reduce((s, x) => s + (x.actualCost || x.estimatedCost || 0), 0);
  const completedTasks = tasks.filter((t) => t.isCompleted || t.status === 'Completed').length;
  const acceptedGuests = guests.filter((g) => g.rsvpStatus === 'Accepted' || g.rsvpStatus === 'Attending').length;

  const prompt = `
Conduct a rigorous AI Health & Risk Audit for this celebration:
Event: ${event.name} (${event.type}) on ${event.date} in ${event.location}
Budget: ₹${event.totalBudget} planned | ₹${totalSpent} committed across ${expenses.length} expense items.
Tasks: ${completedTasks} completed out of ${tasks.length} total tasks.
Guests: ${guests.length} invited, ${acceptedGuests} accepted RSVPs. Target guest capacity: ${event.guestCount}.
Schedule: ${timeline.length} scheduled itinerary activities.

Language: ${isHi ? 'Hindi (हिन्दी)' : 'English'}.

Respond ONLY with a valid JSON object:
{
  "overallHealth": "excellent" | "good" | "needs_attention",
  "score": 85,
  "executiveSummary": "2 clear sentences evaluating overall readiness",
  "urgentRisks": [
    "Immediate potential bottle-neck or risk if any, e.g. budget limit or pending tasks"
  ],
  "actionableRecommendations": [
    "Action item 1",
    "Action item 2",
    "Action item 3"
  ],
  "budgetObservation": "One crisp sentence on budget health",
  "guestRsvpObservation": "One crisp sentence on guest headcount readiness"
}
`;

  const responseText = await callGeminiApi(
    [{ role: 'user', parts: [{ text: prompt }] }],
    PLANOVA_SYSTEM_PROMPT,
    true
  );

  return JSON.parse(responseText) as EventAiInsights;
};

// 10. AI Decoration Concept & Shopping List
export const generateDecorConcept = async (
  details: {
    eventType: string;
    themeStyle: string;
    colorPalette: string;
    venueType: string;
    budget: number;
  },
  language: string
): Promise<{ concept: DecorConcept; isFallback: boolean }> => {
  const isHi = language === 'hi';
  const prompt = `
Generate a luxurious, culturally rich event decoration concept and itemized shopping list for:
Event Type: ${details.eventType}
Theme Style: ${details.themeStyle}
Preferred Palette: ${details.colorPalette}
Venue Type: ${details.venueType}
Allocated Decor Budget: ₹${details.budget}
Language: ${isHi ? 'Hindi (हिन्दी)' : 'English'}

Respond ONLY with a valid JSON object matching this TypeScript structure:
{
  "themeTitle": "Grand Theme Name",
  "narrative": "Detailed 2-sentence artistic description of the concept and ambiance",
  "stageMandapDesign": "Detailed stage or mandap architectural decor description",
  "entranceDesign": "Entrance pathway, floral arch and installation description",
  "diningAmbiance": "Table centerpieces, cutlery, runner styling and lighting",
  "recommendedFlowers": ["Flower 1 with local name", "Flower 2", "Flower 3"],
  "lightingArrangement": "Specific lighting setup (e.g. 2700K warm amber, chandeliers, fairy light grid)",
  "fabricRecommendations": ["Fabric 1 (e.g. Velvet)", "Fabric 2 (e.g. Raw Silk)", "Fabric 3"],
  "colorPalette": ["#Hex1", "#Hex2", "#Hex3", "#Hex4", "#Hex5"],
  "shoppingList": [
    {
      "id": "dec_1",
      "name": "Item name",
      "quantity": "e.g. 500 meters / 20 units",
      "estimatedCost": 25000,
      "category": "flowers | lighting | fabric | props | furniture | misc",
      "vendorType": "Wholesale Florist / Lighting Rigging / etc."
    }
  ],
  "totalEstimatedCost": ${Math.round(details.budget * 0.95)},
  "matching3DPresetId": "theme-royal-heritage",
  "proceduralColor": "#D88180"
}
Ensure shoppingList contains 6 to 8 realistic items and estimated costs sum up close to ₹${details.budget}.
`;

  try {
    const responseText = await callGeminiApi(
      [{ role: 'user', parts: [{ text: prompt }] }],
      PLANOVA_SYSTEM_PROMPT,
      true
    );

    const parsed = JSON.parse(responseText);
    const totalCost = Number(parsed.totalEstimatedCost) || details.budget;
    return {
      concept: {
        ...parsed,
        budgetComparison: {
          allocatedBudget: details.budget,
          difference: details.budget - totalCost,
          status: totalCost <= details.budget ? 'within_budget' : 'over_budget',
        },
      },
      isFallback: false,
    };
  } catch (err) {
    console.warn('AI generateDecorConcept failed, using demo fallback:', err);
    return {
      concept: {
        ...DEMO_DECOR_CONCEPT,
        budgetComparison: {
          allocatedBudget: details.budget,
          difference: details.budget - DEMO_DECOR_CONCEPT.totalEstimatedCost,
          status: DEMO_DECOR_CONCEPT.totalEstimatedCost <= details.budget ? 'within_budget' : 'over_budget',
        },
      },
      isFallback: true,
    };
  }
};

// 11. AI Seating Arrangement Planner
export const generateSeatingArrangement = async (
  guests: GuestItem[],
  tableCapacity: number = 8,
  shape: 'round' | 'rect' | 'banquet' = 'round',
  language: string = 'en'
): Promise<{ plan: SeatingArrangementPlan; isFallback: boolean }> => {
  const isHi = language === 'hi';
  const guestsSummary = guests.slice(0, 30).map((g) => ({
    id: g.id,
    name: g.name,
    group: g.group,
    dietary: g.dietary,
  }));

  const prompt = `
Create an optimal wedding & event seating chart for ${guests.length} guests:
Table Capacity: ${tableCapacity} persons per table
Table Shape: ${shape}
Seating rules: Group family members together, VIPs together with stage view, friends together, and college batchmates together.
Guests:
${JSON.stringify(guestsSummary, null, 2)}
Language: ${isHi ? 'Hindi (हिन्दी)' : 'English'}

Respond ONLY with a valid JSON array of tables:
[
  {
    "id": "tbl_1",
    "tableNumber": 1,
    "name": "Creative Table Name (e.g. Rajputana Royals)",
    "shape": "${shape}",
    "capacity": ${tableCapacity},
    "assignedGuestIds": ["id1", "id2"],
    "assignedGuestNames": ["Name 1", "Name 2"],
    "groupTag": "VIP | Family | Friends | College | Relatives | Mixed",
    "x": 200,
    "y": 150
  }
]
`;

  try {
    const responseText = await callGeminiApi(
      [{ role: 'user', parts: [{ text: prompt }] }],
      PLANOVA_SYSTEM_PROMPT,
      true
    );

    const tables = JSON.parse(responseText);
    return {
      plan: {
        eventId: guests[0]?.eventId || 'evt_active',
        totalGuests: guests.length,
        tables,
        unassignedGuestIds: [],
        notes: isHi
          ? 'एआई द्वारा तैयार किया गया बैठने का क्रम: वीआईपी और परिवार मंच के निकट हैं।'
          : 'AI-generated layout: VIPs and Family seated near stage with unhindered views.',
      },
      isFallback: false,
    };
  } catch (err) {
    console.warn('AI generateSeatingArrangement failed, using demo fallback:', err);
    return {
      plan: DEMO_SEATING_PLAN,
      isFallback: true,
    };
  }
};

// 12. AI Catering & Menu Planner
export const generateCateringMenuPlan = async (
  details: {
    guestCount: number;
    mealType: string;
    cuisine: string;
    dietaryType: string;
    budgetPerPlate: number;
  },
  language: string
): Promise<{ plan: CateringMenuPlan; isFallback: boolean }> => {
  const isHi = language === 'hi';
  const prompt = `
Generate a complete authentic Indian catering banquet menu and raw ingredient calculator:
Guest Count: ${details.guestCount}
Meal Type: ${details.mealType}
Regional Cuisine: ${details.cuisine}
Dietary Category: ${details.dietaryType}
Budget Per Plate: ₹${details.budgetPerPlate}
Language: ${isHi ? 'Hindi (हिन्दी)' : 'English'}

Respond ONLY with a valid JSON object matching this structure:
{
  "cuisineTitle": "e.g. Royal Rajasthani & Awadhi Heritage Banquet",
  "regionalType": "${details.cuisine}",
  "mealType": "${details.mealType}",
  "guestCount": ${details.guestCount},
  "perPlateCost": ${details.budgetPerPlate},
  "totalFoodCost": ${details.guestCount * details.budgetPerPlate},
  "serviceEquipmentCost": 35000,
  "grandTotalCost": ${details.guestCount * details.budgetPerPlate + 35000},
  "items": [
    {
      "name": "Item name",
      "hindiName": "हिंदी नाम",
      "category": "drinks | starters | mains | rice_bread | desserts | accompaniments",
      "dietary": "Veg | Non-Veg | Jain",
      "portionPerGuest": "e.g. 150 gm",
      "totalQuantity": "Calculated total quantity for ${details.guestCount} pax (e.g. 70 kg)",
      "description": "Short culinary description"
    }
  ],
  "rawIngredients": [
    {
      "ingredient": "Basmati Rice / Paneer / Ghee etc",
      "hindiName": "हिंदी नाम",
      "quantity": "kg or liters needed for ${details.guestCount} pax",
      "approxRatePerUnit": "₹/kg",
      "approxTotalCost": 15000
    }
  ],
  "dietaryBreakdown": {
    "vegetarianCount": ${Math.round(details.guestCount * 0.75)},
    "jainCount": ${Math.round(details.guestCount * 0.15)},
    "nonVegetarianCount": ${Math.round(details.guestCount * 0.10)}
  },
  "wastageMitigationTips": [
    "Tip 1 for preventing food waste during banquet service",
    "Tip 2 for live counter batch control"
  ]
}
Ensure items array includes 8 to 12 items across drinks, starters, mains, breads, and desserts.
`;

  try {
    const responseText = await callGeminiApi(
      [{ role: 'user', parts: [{ text: prompt }] }],
      PLANOVA_SYSTEM_PROMPT,
      true
    );

    const parsed = JSON.parse(responseText);
    return {
      plan: parsed,
      isFallback: false,
    };
  } catch (err) {
    console.warn('AI generateCateringMenuPlan failed, using demo fallback:', err);
    return {
      plan: DEMO_CATERING_PLAN,
      isFallback: true,
    };
  }
};

// 13. AI Event Risk Assessment
export const generateEventRiskAssessment = async (
  event: PlanovaEvent,
  expenses: ExpenseItem[],
  tasks: TaskItem[],
  guests: GuestItem[],
  language: string
): Promise<{ assessment: EventRiskAssessment; isFallback: boolean }> => {
  const isHi = language === 'hi';
  const totalSpent = expenses.reduce((s, x) => s + (x.actualCost || x.estimatedCost || 0), 0);
  const completedTasks = tasks.filter((t) => t.isCompleted || t.status === 'Completed').length;
  const acceptedGuests = guests.filter((g) => g.rsvpStatus === 'Accepted' || g.rsvpStatus === 'Attending').length;

  const prompt = `
Conduct an Event Risk Predictor & Contingency Audit:
Event: ${event.name} (${event.type}) on ${event.date} at ${event.location}
Budget: ₹${event.totalBudget} planned, ₹${totalSpent} spent across ${expenses.length} expense items.
Tasks: ${completedTasks} completed out of ${tasks.length} tasks.
Guests: ${guests.length} invited, ${acceptedGuests} accepted RSVPs. Capacity: ${event.guestCount}.
Language: ${isHi ? 'Hindi (हिन्दी)' : 'English'}

Respond ONLY with a valid JSON object matching this structure:
{
  "eventId": "${event.id}",
  "overallScore": 85,
  "readinessLevel": "Event Ready | Moderate Risk | High Risk",
  "lastCalculated": "${new Date().toISOString()}",
  "summary": "2-sentence executive risk audit summary",
  "contingencyChecklistSummary": { "total": 6, "resolved": 4 },
  "risks": [
    {
      "id": "rsk_1",
      "title": "Specific risk title",
      "category": "budget | timeline | vendor | guest | venue | weather",
      "severity": "low | medium | high",
      "scoreImpact": 10,
      "description": "Why this risk exists",
      "rootCause": "Identified operational root cause",
      "mitigationAdvice": "Step-by-step mitigation plan",
      "contingencyTasks": [
        { "id": "ct_1", "task": "Actionable task to mitigate", "isResolved": false, "priority": "high" }
      ],
      "isMitigated": false
    }
  ]
}
Include 3 to 5 realistic risk factors across budget, weather, vendors, or guest capacity.
`;

  try {
    const responseText = await callGeminiApi(
      [{ role: 'user', parts: [{ text: prompt }] }],
      PLANOVA_SYSTEM_PROMPT,
      true
    );

    const parsed = JSON.parse(responseText);
    return {
      assessment: parsed,
      isFallback: false,
    };
  } catch (err) {
    console.warn('AI generateEventRiskAssessment failed, using demo fallback:', err);
    return {
      assessment: DEMO_RISK_ASSESSMENT,
      isFallback: true,
    };
  }
};


