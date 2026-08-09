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

function parseDuration(value) {
  if (!value) {
    return 999999;
  }

  const text = String(value).toLowerCase().trim();

  const match = text.match(/[\d.]+/);

  if (!match) {
    return 999999;
  }

  const number = parseFloat(match[0]);

  if (text.includes('minute')) {
    return number / 60;
  }

  if (text.includes('hour')) {
    return number;
  }

  if (text.includes('day')) {
    return number * 24;
  }

  if (text.includes('week')) {
    return number * 24 * 7;
  }

  return number;
}

function calculatePriceScore(price, budgetMin, budgetMax) {
  const amount = Number(price) || 0;
  const minimum = Number(budgetMin) || 0;
  const maximum = Number(budgetMax) || 0;

  if (amount <= 0) {
    return 0;
  }

  if (maximum <= 0) {
    return 20;
  }

  if (amount > maximum) {
    const excessPercentage =
      ((amount - maximum) / maximum) * 100;

    return Math.max(
      0,
      25 - excessPercentage
    );
  }

  if (amount <= minimum) {
    return 40;
  }

  const range = maximum - minimum;

  if (range <= 0) {
    return 40;
  }

  const position =
    (amount - minimum) / range;

  return 40 - (position * 10);
}

function calculateDurationScore(duration, fastestDuration) {
  if (
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    return 0;
  }

  if (
    !Number.isFinite(fastestDuration) ||
    fastestDuration <= 0
  ) {
    return 25;
  }

  return Math.min(
    25,
    Math.max(
      0,
      (fastestDuration / duration) * 25
    )
  );
}

function calculateDistanceScore(distance, maxDistance) {
  const value = Number(distance);

  if (!Number.isFinite(value)) {
    return 0;
  }

  if (maxDistance <= 0) {
    return 15;
  }

  return Math.max(
    0,
    15 - ((value / maxDistance) * 15)
  );
}

function calculateRatingScore(rating) {
  const value = Number(rating) || 0;

  return Math.min(
    10,
    Math.max(
      0,
      (value / 5) * 10
    )
  );
}

function calculateCompletedJobsScore(
  completedJobs,
  maxCompletedJobs
) {
  const value = Number(completedJobs) || 0;

  if (maxCompletedJobs <= 0) {
    return 0;
  }

  return Math.min(
    5,
    Math.max(
      0,
      (value / maxCompletedJobs) * 5
    )
  );
}

function calculateRequirementScore(
  requirements,
  message
) {
  if (!requirements || !message) {
    return 0;
  }

  const requirementWords = String(requirements)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length >= 4);

  const messageWords = String(message)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length >= 4);

  if (
    requirementWords.length === 0 ||
    messageWords.length === 0
  ) {
    return 0;
  }

  const uniqueRequirements = [
    ...new Set(requirementWords)
  ];

  const uniqueMessageWords = new Set(
    messageWords
  );

  const matches = uniqueRequirements.filter(
    word => uniqueMessageWords.has(word)
  );

  const ratio =
    matches.length /
    uniqueRequirements.length;

  return Math.min(
    5,
    ratio * 5
  );
}

router.post(
  '/analyze-bids',
  authMiddleware,
  async (req, res) => {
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
          detail:
            'You can only analyze bids for your own jobs'
        });
      }

      const bids = await db.collection('bids')
        .find({
          job_id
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
        bids.map(async bid => {
          const provider =
            await db.collection('users').findOne({
              id: bid.provider_id
            });

          const profile =
            await db.collection(
              'provider_profiles'
            ).findOne({
              user_id: bid.provider_id
            });

          const providerCity =
            provider?.city || 'Unknown';

          const distance =
            calculateDistance(
              job.city,
              providerCity
            );

          const durationHours =
            parseDuration(
              bid.estimated_duration
            );

          return {
            provider_id: bid.provider_id,
            provider_name:
              bid.provider_name ||
              provider?.name ||
              'Unknown Provider',
            provider_rating: Number(
              profile?.rating ??
              bid.provider_rating ??
              0
            ),
            completed_jobs: Number(
              profile?.completed_jobs ??
              0
            ),
            proposed_price: Number(
              bid.proposed_price ??
              0
            ),
            estimated_duration:
              bid.estimated_duration ||
              'Not specified',
            duration_hours:
              durationHours,
            message:
              bid.message || '',
            provider_city:
              providerCity,
            distance_from_job_km:
              Number(distance) || 0
          };
        })
      );

      const maxDistance = Math.max(
        ...bidData.map(
          bid =>
            Number(
              bid.distance_from_job_km
            ) || 0
        )
      );

      const maxCompletedJobs = Math.max(
        ...bidData.map(
          bid =>
            Number(
              bid.completed_jobs
            ) || 0
        )
      );

      const fastestDuration = Math.min(
        ...bidData.map(
          bid =>
            Number(
              bid.duration_hours
            )
        )
      );

      const scoredBids = bidData.map(bid => {
        const priceScore =
          calculatePriceScore(
            bid.proposed_price,
            job.budget_min,
            job.budget_max
          );

        const durationScore =
          calculateDurationScore(
            bid.duration_hours,
            fastestDuration
          );

        const distanceScore =
          calculateDistanceScore(
            bid.distance_from_job_km,
            maxDistance
          );

        const ratingScore =
          calculateRatingScore(
            bid.provider_rating
          );

        const completedJobsScore =
          calculateCompletedJobsScore(
            bid.completed_jobs,
            maxCompletedJobs
          );

        const requirementScore =
          calculateRequirementScore(
            job.requirements,
            bid.message
          );

        const totalScore =
          priceScore +
          durationScore +
          distanceScore +
          ratingScore +
          completedJobsScore +
          requirementScore;

        return {
          ...bid,
          scores: {
            price:
              Number(
                priceScore.toFixed(2)
              ),
            duration:
              Number(
                durationScore.toFixed(2)
              ),
            distance:
              Number(
                distanceScore.toFixed(2)
              ),
            rating:
              Number(
                ratingScore.toFixed(2)
              ),
            completed_jobs:
              Number(
                completedJobsScore.toFixed(2)
              ),
            requirements:
              Number(
                requirementScore.toFixed(2)
              )
          },
          total_score:
            Number(
              Math.min(
                100,
                totalScore
              ).toFixed(2)
            )
        };
      });

      const budgetMaximum =
        Number(
          job.budget_max
        ) || 0;

      const budgetMinimum =
        Number(
          job.budget_min
        ) || 0;

      for (const bid of scoredBids) {
        bid.within_budget =
          budgetMaximum <= 0 ||
          bid.proposed_price <=
            budgetMaximum;

        bid.budget_difference =
          budgetMaximum > 0
            ? budgetMaximum -
              bid.proposed_price
            : 0;

        bid.price_advantage =
          budgetMinimum > 0 &&
          bid.proposed_price <=
            budgetMinimum;
      }

      let winner = null;

      for (const current of scoredBids) {
        for (const other of scoredBids) {
          if (
            current.provider_id ===
            other.provider_id
          ) {
            continue;
          }

          const currentPrice =
            Number(
              current.proposed_price
            ) || 0;

          const otherPrice =
            Number(
              other.proposed_price
            ) || 0;

          const currentTime =
            Number(
              current.duration_hours
            );

          const otherTime =
            Number(
              other.duration_hours
            );

          if (
            currentPrice < otherPrice &&
            currentTime < otherTime
          ) {
            winner = current;
            break;
          }
        }

        if (winner) {
          break;
        }
      }

      if (!winner) {
        const sorted = [...scoredBids].sort(
          (a, b) => {
            if (
              b.total_score !==
              a.total_score
            ) {
              return (
                b.total_score -
                a.total_score
              );
            }

            if (
              a.proposed_price !==
              b.proposed_price
            ) {
              return (
                a.proposed_price -
                b.proposed_price
              );
            }

            return (
              a.duration_hours -
              b.duration_hours
            );
          }
        );

        winner = sorted[0];
      }
      console.log('========== BID DEBUG ==========');
console.log('JOB BUDGET:', job.budget_min, job.budget_max);

scoredBids.forEach(bid => {
  console.log(
    bid.provider_name,
    'PRICE:',
    bid.proposed_price,
    'TIME:',
    bid.estimated_duration,
    'HOURS:',
    bid.duration_hours,
    'SCORE:',
    bid.total_score
  );
});

console.log(
  'SELECTED WINNER:',
  winner.provider_name,
  winner.proposed_price,
  winner.estimated_duration
);

console.log('===============================');

      const finalWinner = winner;

      scoredBids.sort((a, b) => {
        if (
          a.provider_id ===
          finalWinner.provider_id
        ) {
          return -1;
        }

        if (
          b.provider_id ===
          finalWinner.provider_id
        ) {
          return 1;
        }

        if (
          b.total_score !==
          a.total_score
        ) {
          return (
            b.total_score -
            a.total_score
          );
        }

        if (
          a.proposed_price !==
          b.proposed_price
        ) {
          return (
            a.proposed_price -
            b.proposed_price
          );
        }

        return (
          a.duration_hours -
          b.duration_hours
        );
      });

      let aiSummary = '';
      let aiStrengths = [];
      let aiConsiderations = [];

      try {
        const aiPrompt = `
You are the explanation component of ServiceHub.

The backend has already selected the recommended provider.

You MUST NOT change the selected provider.

RECOMMENDED PROVIDER:
${JSON.stringify(
  finalWinner,
  null,
  2
)}

ALL PROVIDERS:
${JSON.stringify(
  scoredBids,
  null,
  2
)}

JOB:
${JSON.stringify(
  {
    title: job.title,
    category: job.category,
    description: job.description,
    budget_min: job.budget_min,
    budget_max: job.budget_max,
    urgency: job.urgency,
    city: job.city,
    requirements:
      job.requirements
  },
  null,
  2
)}

Explain why the backend-selected provider is recommended.

If the recommended provider has a lower price and shorter duration than another provider, explicitly mention that.

Do not say another provider is better.

Do not recalculate scores.

Return only:

{
  "summary": "short explanation",
  "strengths": [
    "strength 1",
    "strength 2",
    "strength 3"
  ],
  "considerations": [
    "consideration 1",
    "consideration 2"
  ]
}
`;

        const completion =
          await groq.chat.completions.create({
            model:
              'openai/gpt-oss-20b',
            messages: [
              {
                role: 'system',
                content:
  'Explain the supplied backend ranking. Never change the recommended provider. Return the response as valid JSON.'
              },
              {
                role: 'user',
                content:
                  aiPrompt
              }
            ],
            temperature: 0.1,
            max_tokens: 700,
            response_format: {
              type: 'json_object'
            }
          });

        const aiText =
          completion.choices[0]
            ?.message?.content || '';

        let cleanedText =
          aiText.trim();

        if (
          cleanedText.startsWith(
            '```'
          )
        ) {
          cleanedText =
            cleanedText
              .replace(
                /^```json\s*/i,
                ''
              )
              .replace(
                /^```\s*/i,
                ''
              )
              .replace(
                /\s*```$/i,
                ''
              )
              .trim();
        }

        const firstBrace =
          cleanedText.indexOf('{');

        const lastBrace =
          cleanedText.lastIndexOf('}');

        if (
          firstBrace !== -1 &&
          lastBrace !== -1
        ) {
          cleanedText =
            cleanedText.substring(
              firstBrace,
              lastBrace + 1
            );
        }

        const aiAnalysis =
          JSON.parse(
            cleanedText
          );

        aiSummary =
          aiAnalysis.summary ||
          '';

        aiStrengths =
          Array.isArray(
            aiAnalysis.strengths
          )
            ? aiAnalysis.strengths
            : [];

        aiConsiderations =
          Array.isArray(
            aiAnalysis.considerations
          )
            ? aiAnalysis.considerations
            : [];

      } catch (aiError) {
        console.error(
          'AI explanation error:',
          aiError
        );

        aiSummary =
          `${finalWinner.provider_name} is recommended based on the calculated bid comparison.`;

        aiStrengths = [
          `Price: ₹${finalWinner.proposed_price}`,
          `Estimated time: ${finalWinner.estimated_duration}`,
          `Match score: ${finalWinner.total_score}/100`
        ];

        aiConsiderations = [];
      }

      const bidComparison =
        scoredBids.map(
          bid => ({
            provider_id:
              bid.provider_id,
            provider_name:
              bid.provider_name,
            score:
              bid.total_score,
            reason:
              `₹${bid.proposed_price}, ${bid.estimated_duration}, ${bid.distance_from_job_km} km away, rating ${bid.provider_rating}/5`
          })
        );

      return res.json({
        success: true,
        job_id,
        analysis: {
          recommended_provider_id:
            finalWinner.provider_id,
          recommended_provider_name:
            finalWinner.provider_name,
          match_score:
            finalWinner.total_score,
          summary:
            aiSummary,
          strengths:
            aiStrengths,
          considerations:
            aiConsiderations,
          bid_comparison:
            bidComparison
        }
      });

    } catch (err) {
      console.error(
        'AI bid analysis error:',
        err
      );

      return res.status(500).json({
        detail:
          'Failed to analyze bids'
      });
    }
  }
);

export default router;