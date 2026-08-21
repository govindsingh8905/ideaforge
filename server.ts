import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initialize Gemini AI client
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY is not defined in environment variables. Mocking or placeholder mode may be required if no key is provided.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'IdeaForge AI Engine',
  });
});

// Deep AI Validation Endpoint
app.post('/api/validate-idea', async (req, res) => {
  try {
    const { idea, focusArea, targetMarket } = req.body;

    if (!idea || typeof idea !== 'string' || idea.trim().length < 5) {
      return res.status(400).json({
        error: 'Please provide a descriptive startup idea (at least 5 characters).',
      });
    }

    const ai = getAIClient();

    const systemPrompt = `You are a world-class startup investor, Y-Combinator partner, seasoned venture builder, and principal product strategist.
Your task is to analyze the user's startup idea with deep market realism, rigorous analytical insight, actionable clarity, and realistic numbers.

Return a comprehensive, mathematically consistent, well-structured JSON object following the required schema:

1. Startup Idea Summary:
   - Clear overview in simple, inspiring language
   - Core problem being solved
   - Target solution & mechanics
   - Key innovations

2. Problem Score:
   - Score (1-10 integer)
   - Severity ("Low", "Moderate", "Critical", "Extreme")
   - Clear importance reasoning and urgency

3. Target Audience:
   - Primary and secondary target groups
   - 2-3 detailed user personas (name, role, demographics, specific pain points, willingnessToPay: "Low"|"Medium"|"High"|"Very High", authentic quote)

4. Market Potential:
   - Category: "Small" | "Medium" | "Large" | "Massive"
   - TAM, SAM, SOM estimates (e.g., "$24.5B Global TAM", "$4.2B SAM", "$320M SOM")
   - Estimated CAGR %
   - In-depth market reasoning and growth tailwinds

5. Competitor Analysis:
   - Realistic breakdown of 3-4 actual or representative competitors/alternatives
   - Type: "Direct" | "Indirect" | "Alternative/Legacy"
   - Specific strengths, vulnerabilities/weaknesses
   - Differentiation opportunity for this startup
   - Market share status

6. Unique Value Proposition (UVP):
   - Punchy, high-converting one-line UVP
   - Strategic differentiation angle
   - Long-term defensibility & moat (network effects, switching costs, proprietary data, etc.)
   - Key differentiators list

7. Monetization Strategy:
   - Recommended business model & justification
   - 3-4 monetization models with pricing tier examples, pros, cons, and fit scores (0-100)

8. Startup Viability Score:
   - Overall Viability Score (0-100, weighted composite)
   - Verdict ("Exceptional Opportunity" | "High Potential" | "Promising with Adjustments" | "Challenging / High Friction" | "Pivot Recommended")
   - Executive summary
   - Breakdown scores (0-100 each):
     * problemStrength
     * marketOpportunity
     * competitionLandscape (higher = more favorable for startup)
     * scalability
     * monetizationPotential
     * executionEase (higher = easier/faster to build & launch)

9. Risk Analysis:
   - 4-5 major risks categorized by Market, Technical, Regulatory, Competition, Adoption, or Financial
   - Severity: "Low" | "Medium" | "High"
   - Concrete mitigation strategy for each risk

10. MVP Roadmap:
    - 4 realistic phases (Phase 1: Core MVP Features [Weeks 1-6], Phase 2: Feedback & Improvements [Weeks 7-12], Phase 3: Growth Loops [Months 4-6], Phase 4: Scaling [Months 7-12])
    - Each phase must have title, duration, focus, 3-4 bullet deliverables, and 1 primary quantifiable success metric

11. AI Recommendations:
    - 3-4 immediate quick wins
    - 2-3 strategic pivots / test angles
    - 3-4 high-converting go-to-market channels
    - Key critical assumptions/risks to validate first in week 1`;

    const userPrompt = `Startup Idea: "${idea.trim()}"
${focusArea ? `Focus Area / Industry: ${focusArea}` : ''}
${targetMarket ? `Target Market: ${targetMarket}` : ''}

Generate a comprehensive startup validation report in JSON format. Provide an inspiring, distinct startup name and punchy tagline as well.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        temperature: 0.7,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            startupName: { type: Type.STRING, description: 'Creative and professional startup name' },
            tagline: { type: Type.STRING, description: 'Memorable one-line tagline' },
            industry: { type: Type.STRING, description: 'Industry vertical' },
            summary: {
              type: Type.OBJECT,
              properties: {
                overview: { type: Type.STRING },
                coreProblem: { type: Type.STRING },
                targetSolution: { type: Type.STRING },
                keyInnovations: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['overview', 'coreProblem', 'targetSolution', 'keyInnovations'],
            },
            problemAnalysis: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.NUMBER, description: '1 to 10 scale' },
                severity: { type: Type.STRING, enum: ['Low', 'Moderate', 'Critical', 'Extreme'] },
                importanceReasoning: { type: Type.STRING },
                urgencyLevel: { type: Type.STRING },
              },
              required: ['score', 'severity', 'importanceReasoning', 'urgencyLevel'],
            },
            targetAudience: {
              type: Type.OBJECT,
              properties: {
                primaryAudience: { type: Type.STRING },
                secondaryAudience: { type: Type.STRING },
                personas: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      role: { type: Type.STRING },
                      demographics: { type: Type.STRING },
                      painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                      willingnessToPay: { type: Type.STRING, enum: ['Low', 'Medium', 'High', 'Very High'] },
                      quote: { type: Type.STRING },
                    },
                    required: ['name', 'role', 'demographics', 'painPoints', 'willingnessToPay', 'quote'],
                  },
                },
              },
              required: ['primaryAudience', 'secondaryAudience', 'personas'],
            },
            marketPotential: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING, enum: ['Small', 'Medium', 'Large', 'Massive'] },
                tam: { type: Type.STRING },
                sam: { type: Type.STRING },
                som: { type: Type.STRING },
                cagr: { type: Type.STRING },
                reasoning: { type: Type.STRING },
                tailwinds: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['category', 'tam', 'sam', 'som', 'cagr', 'reasoning', 'tailwinds'],
            },
            competitorAnalysis: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                competitors: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      type: { type: Type.STRING, enum: ['Direct', 'Indirect', 'Alternative/Legacy'] },
                      strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                      weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                      ourOpportunity: { type: Type.STRING },
                      marketShareEstimate: { type: Type.STRING },
                    },
                    required: ['name', 'type', 'strengths', 'weaknesses', 'ourOpportunity', 'marketShareEstimate'],
                  },
                },
              },
              required: ['summary', 'competitors'],
            },
            uvp: {
              type: Type.OBJECT,
              properties: {
                oneLineUVP: { type: Type.STRING },
                differentiationAngle: { type: Type.STRING },
                defensibilityMoat: { type: Type.STRING },
                keyDifferentiators: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['oneLineUVP', 'differentiationAngle', 'defensibilityMoat', 'keyDifferentiators'],
            },
            monetization: {
              type: Type.OBJECT,
              properties: {
                recommendedModel: { type: Type.STRING },
                recommendedModelReasoning: { type: Type.STRING },
                models: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      pricingTierExample: { type: Type.STRING },
                      pros: { type: Type.ARRAY, items: { type: Type.STRING } },
                      cons: { type: Type.ARRAY, items: { type: Type.STRING } },
                      fitScore: { type: Type.NUMBER },
                      isRecommended: { type: Type.BOOLEAN },
                    },
                    required: ['name', 'pricingTierExample', 'pros', 'cons', 'fitScore'],
                  },
                },
              },
              required: ['recommendedModel', 'recommendedModelReasoning', 'models'],
            },
            viability: {
              type: Type.OBJECT,
              properties: {
                overallScore: { type: Type.NUMBER },
                verdict: { type: Type.STRING },
                executiveSummary: { type: Type.STRING },
                breakdown: {
                  type: Type.OBJECT,
                  properties: {
                    problemStrength: { type: Type.NUMBER },
                    marketOpportunity: { type: Type.NUMBER },
                    competitionLandscape: { type: Type.NUMBER },
                    scalability: { type: Type.NUMBER },
                    monetizationPotential: { type: Type.NUMBER },
                    executionEase: { type: Type.NUMBER },
                  },
                  required: [
                    'problemStrength',
                    'marketOpportunity',
                    'competitionLandscape',
                    'scalability',
                    'monetizationPotential',
                    'executionEase',
                  ],
                },
              },
              required: ['overallScore', 'verdict', 'executiveSummary', 'breakdown'],
            },
            risks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING, enum: ['Market', 'Technical', 'Regulatory', 'Competition', 'Adoption', 'Financial'] },
                  severity: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
                  description: { type: Type.STRING },
                  mitigationStrategy: { type: Type.STRING },
                },
                required: ['category', 'severity', 'description', 'mitigationStrategy'],
              },
            },
            roadmap: {
              type: Type.OBJECT,
              properties: {
                phase1: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    focus: { type: Type.STRING },
                    keyDeliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
                    successMetric: { type: Type.STRING },
                  },
                  required: ['title', 'duration', 'focus', 'keyDeliverables', 'successMetric'],
                },
                phase2: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    focus: { type: Type.STRING },
                    keyDeliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
                    successMetric: { type: Type.STRING },
                  },
                  required: ['title', 'duration', 'focus', 'keyDeliverables', 'successMetric'],
                },
                phase3: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    focus: { type: Type.STRING },
                    keyDeliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
                    successMetric: { type: Type.STRING },
                  },
                  required: ['title', 'duration', 'focus', 'keyDeliverables', 'successMetric'],
                },
                phase4: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    focus: { type: Type.STRING },
                    keyDeliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
                    successMetric: { type: Type.STRING },
                  },
                  required: ['title', 'duration', 'focus', 'keyDeliverables', 'successMetric'],
                },
              },
              required: ['phase1', 'phase2', 'phase3', 'phase4'],
            },
            recommendations: {
              type: Type.OBJECT,
              properties: {
                quickWins: { type: Type.ARRAY, items: { type: Type.STRING } },
                strategicPivots: { type: Type.ARRAY, items: { type: Type.STRING } },
                goToManyChannels: { type: Type.ARRAY, items: { type: Type.STRING } },
                keyRisksToValidateFirst: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['quickWins', 'strategicPivots', 'goToManyChannels', 'keyRisksToValidateFirst'],
            },
          },
          required: [
            'startupName',
            'tagline',
            'industry',
            'summary',
            'problemAnalysis',
            'targetAudience',
            'marketPotential',
            'competitorAnalysis',
            'uvp',
            'monetization',
            'viability',
            'risks',
            'roadmap',
            'recommendations',
          ],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('AI returned an empty response.');
    }

    const parsedReport = JSON.parse(text);

    // Attach server-side metadata
    const completeReport = {
      ...parsedReport,
      id: 'report_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      createdAt: new Date().toISOString(),
      originalIdea: idea.trim(),
    };

    res.json(completeReport);
  } catch (error: any) {
    console.error('Error in /api/validate-idea:', error);
    res.status(500).json({
      error: error.message || 'Failed to analyze startup idea with AI.',
    });
  }
});

// Interactive AI Copilot / Follow-up Advice endpoint
app.post('/api/ask-advisor', async (req, res) => {
  try {
    const { report, question, chatHistory } = req.body;
    if (!question || !report) {
      return res.status(400).json({ error: 'Report and question are required.' });
    }

    const ai = getAIClient();

    const systemPrompt = `You are the IdeaForge Lead Venture Advisor, assisting a startup founder about their validated startup report:
Startup Name: "${report.startupName}"
Tagline: "${report.tagline}"
Idea: "${report.originalIdea}"
Industry: "${report.industry}"
Viability Score: ${report.viability?.overallScore}/100
Recommended Monetization: "${report.monetization?.recommendedModel}"
UVP: "${report.uvp?.oneLineUVP}"

Provide concise, sharp, highly actionable startup advice, pitch tips, or technical strategy in markdown format. Keep answers concise, clear, and direct.`;

    const conversation = [
      ...(Array.isArray(chatHistory) ? chatHistory.map((msg: any) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      })) : []),
      {
        role: 'user',
        parts: [{ text: question }],
      },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: conversation,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    res.json({ answer: response.text });
  } catch (err: any) {
    console.error('Error in /api/ask-advisor:', err);
    res.status(500).json({ error: err.message || 'Failed to consult AI advisor.' });
  }
});

async function startServer() {
  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IdeaForge AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
