import express from 'express';
import Groq from 'groq-sdk';
import { getDb } from '../db/mongo.js';
import { authMiddleware } from '../middleware/auth.js';
import { calculateDistance } from '../utils/distance.js';

const router = express.Router();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'ServiceHub AI route is working'
  });
});

router.post('/analyze-bids', authMiddleware, async (req, res) => {
  try {
    const db = getDb();

    const user = await db.collection('users').findOne({
      id: req.user.id
    });

    if (!user) {
      return res.status(401).json({
        detail: 'User not found'
      });
    }

    if (user.user_type !== 'customer') {
      return res.status(403).json({
        detail: 'Only customers can analyze bids'
      });
    }

    const { job_id } = req.body;

    if (!job_id) {
      return res.status(400).json({
        detail: 'job_id is required'
      });
    }

    const job = await db.collection('jobs').findOne({
      id: job_id
    });

    if (!job) {
      return res.status(404).json({
        detail: 'Job not found'
      });
    }

    if (job.customer_id !== user.id) {
      return res.status(403).json({
        detail: 'You can only analyze bids for your own jobs'
      });
    }

    const bids = await db.collection('bids')
      .find({
        job_id: job_id
      })
      .sort({
        created_at: -1
      })
      .toArray();

    if (bids.length === 0) {
      return res.status(400).json({
        detail: 'No bids available for this job'
      });
    }

    const bidData = await Promise.all(
      bids.map(async (bid) => {
        const provider = await db.collection('users').findOne({
          id: bid.provider_id
        });

        const profile = await db.collection('provider_profiles').findOne({
          user_id: bid.provider_id
        });

       const providerCity = provider?.city || 'Unknown';

const distance = calculateDistance(
  job.city,
  providerCity
);

return {
  provider_id: bid.provider_id,
  provider_name: bid.provider_name,
  provider_rating: profile?.rating || bid.provider_rating || 0,
  completed_jobs: profile?.completed_jobs || 0,
  proposed_price: bid.proposed_price,
  estimated_duration: bid.estimated_duration,
  message: bid.message || '',
  provider_city: providerCity,
  distance_from_job_km: distance
};
      })
    );

    const prompt = `
You are ServiceHub AI, an assistant that helps customers compare service provider bids.

Analyze the following job and provider bids.

JOB:
Title: ${job.title}
Category: ${job.category}
Description: ${job.description}
Budget Minimum: ${job.budget_min}
Budget Maximum: ${job.budget_max}
Urgency: ${job.urgency}
City: ${job.city}
Requirements: ${job.requirements || 'Not specified'}

PROVIDER BIDS:
${JSON.stringify(bidData, null, 2)}

Evaluate each provider using:

1. Price compared with the customer's budget
2. Estimated completion time
3. Provider rating
4. Completed jobs
5. Provider's message
6. Exact calculated distance from the job location
7. Match with the job requirements

IMPORTANT LOCATION RULE:

The field "distance_from_job_km" is calculated by the ServiceHub backend using geographic coordinates.

DO NOT calculate, estimate, guess, or override this distance using your own knowledge.

A smaller distance_from_job_km means the provider is geographically closer.

For example:
- 50 km is closer than 150 km.
- Never claim that 150 km is closer than 50 km.

Use the supplied distance_from_job_km value exactly as provided.

IMPORTANT SCORING RULE:

The match_score must be between 0 and 100.

Use this general weighting:

Price and budget fit: 30 points
Location proximity: 20 points
Provider rating: 15 points
Completed jobs: 15 points
Estimated duration: 10 points
Message and requirements match: 10 points

Do not give negative scores.

The minimum score is 0.
The maximum score is 100.

Do not invent provider information.

Only use information supplied above.

Return ONLY valid JSON using exactly this structure:

{
  "recommended_provider_id": "provider id",
  "recommended_provider_name": "provider name",
  "match_score": 0,
  "summary": "short explanation",
  "strengths": [
    "strength 1",
    "strength 2",
    "strength 3"
  ],
  "considerations": [
    "consideration 1",
    "consideration 2"
  ],
  "bid_comparison": [
    {
      "provider_id": "provider id",
      "provider_name": "provider name",
      "score": 0,
      "reason": "short reason"
    }
  ]
}
`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful AI assistant for the ServiceHub marketplace. Return only valid JSON when requested.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.2,
      max_tokens: 1200
    });

    const aiText = completion.choices[0]?.message?.content || '';

    let analysis;

    try {
      analysis = JSON.parse(aiText);
    } catch (parseError) {
      console.error('AI JSON parsing error:', parseError);
      console.error('AI response:', aiText);

      return res.status(500).json({
        detail: 'AI returned an invalid response'
      });
    }

    return res.json({
      success: true,
      job_id,
      analysis
    });

  } catch (err) {
    console.error('AI bid analysis error:', err);

    return res.status(500).json({
      detail: 'Failed to analyze bids'
    });
  }
});

export default router;