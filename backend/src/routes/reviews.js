import express from "express";
import { getDb } from "../db/mongo.js";
import { authMiddleware } from "../middleware/auth.js";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

async function updateProviderRating(providerId) {
  const db = getDb();

  const reviews = await db
    .collection("reviews")
    .find({ provider_id: providerId })
    .toArray();

  const totalReviews = reviews.length;

  if (totalReviews === 0) {
    await db.collection("provider_profiles").updateOne(
      { user_id: providerId },
      {
        $set: {
          average_rating: 0,
          total_reviews: 0,
          rating_breakdown: {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0,
          },
        },
      }
    );
    return;
  }

  let totalRating = 0;

  const breakdown = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  reviews.forEach((review) => {
    totalRating += review.rating;
    breakdown[review.rating]++;
  });

  const averageRating = Number(
    (totalRating / totalReviews).toFixed(1)
  );

  await db.collection("provider_profiles").updateOne(
    { user_id: providerId },
    {
      $set: {
        rating: averageRating,
        average_rating: averageRating,
        total_reviews: totalReviews,
        rating_breakdown: breakdown,
      },
    }
  );
}

router.post("/", authMiddleware, async (req, res) => {
  try {
    const db = getDb();

    const user = await db.collection("users").findOne({
      id: req.user.id,
    });

    if (!user)
      return res.status(401).json({
        detail: "User not found",
      });

    if (user.user_type !== "customer")
      return res.status(403).json({
        detail: "Only customers can review providers",
      });

    const {
      job_id,
      provider_id,
      rating,
      title,
      comment,
    } = req.body;

    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({
        detail: "Invalid rating",
      });

    const job = await db.collection("jobs").findOne({
      id: job_id,
    });

    if (!job)
      return res.status(404).json({
        detail: "Job not found",
      });

    if (job.customer_id !== user.id)
      return res.status(403).json({
        detail: "Access denied",
      });

    if (job.status !== "completed")
      return res.status(400).json({
        detail: "Complete the job before reviewing",
      });

    const acceptedBid = await db.collection("bids").findOne({
      job_id,
      provider_id,
      status: "accepted",
    });

    if (!acceptedBid)
      return res.status(400).json({
        detail: "Provider not assigned",
      });

    const existing = await db.collection("reviews").findOne({
      job_id,
      customer_id: user.id,
    });

    if (existing)
      return res.status(400).json({
        detail: "Review already submitted",
      });

    const review = {
      id: uuidv4(),
      job_id,
      provider_id,
      customer_id: user.id,
      customer_name: user.name,
      rating,
      title,
      comment,
      helpful: 0,
      created_at: new Date(),
    };

    await db.collection("reviews").insertOne(review);

    await updateProviderRating(provider_id);

    res.json({
      message: "Review submitted",
      review,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      detail: "Server Error",
    });
  }
});

router.get("/provider/:provider_id", async (req, res) => {
  try {
    const db = getDb();

    const reviews = await db
      .collection("reviews")
      .find({
        provider_id: req.params.provider_id,
      })
      .sort({
        created_at: -1,
      })
      .toArray();

    res.json(reviews);
  } catch (err) {
    res.status(500).json({
      detail: "Server Error",
    });
  }
});

router.patch("/:review_id/helpful", authMiddleware, async (req, res) => {
  try {
    const db = getDb();

    await db.collection("reviews").updateOne(
      {
        id: req.params.review_id,
      },
      {
        $inc: {
          helpful: 1,
        },
      }
    );

    const review = await db.collection("reviews").findOne({
      id: req.params.review_id,
    });

    res.json(review);
  } catch (err) {
    res.status(500).json({
      detail: "Server Error",
    });
  }
});

router.delete("/:review_id", authMiddleware, async (req, res) => {
  try {
    const db = getDb();

    const review = await db.collection("reviews").findOne({
      id: req.params.review_id,
    });

    if (!review)
      return res.status(404).json({
        detail: "Review not found",
      });

    if (review.customer_id !== req.user.id)
      return res.status(403).json({
        detail: "Access denied",
      });

    await db.collection("reviews").deleteOne({
      id: req.params.review_id,
    });

    await updateProviderRating(review.provider_id);

    res.json({
      message: "Review deleted",
    });
  } catch (err) {
    res.status(500).json({
      detail: "Server Error",
    });
  }
});

export default router;