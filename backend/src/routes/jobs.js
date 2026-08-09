import express from 'express';
import { getDb } from '../db/mongo.js';
import { authMiddleware } from '../middleware/auth.js';
import { SERVICE_CATEGORIES } from '../constants/categories.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const user = await db.collection('users').findOne({ id: req.user.id });
    if (!user) return res.status(401).json({ detail: 'User not found' });

    if (user.user_type !== 'customer')
      return res.status(403).json({ detail: 'Only customers can post jobs' });

    const { title, description, category, budget_min, budget_max, urgency, city, requirements = '' } = req.body;
    if (!SERVICE_CATEGORIES.includes(category))
      return res.status(400).json({ detail: 'Invalid service category' });

    const id = uuidv4();
    const job = {
      id,
      customer_id: user.id,
      customer_name: user.name,
      title,
      description,
      category,
      budget_min,
      budget_max,
      urgency,
      city,
      requirements,
      status: 'open',
      created_at: new Date(),
      bids_count: 0
    };

    await db.collection('jobs').insertOne(job);
    return res.json(job);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const { category, city } = req.query;
    const filter = { status: 'open' };
    if (category && SERVICE_CATEGORIES.includes(category)) filter.category = category;
    if (city) filter.city = city;

    const jobs = await db.collection('jobs').find(filter).sort({ created_at: -1 }).limit(50).toArray();
    return res.json(jobs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/my', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const user = await db.collection('users').findOne({ id: req.user.id });
    if (!user) return res.status(401).json({ detail: 'User not found' });
    if (user.user_type !== 'customer')
      return res.status(403).json({ detail: 'Only customers can view their jobs' });

    const jobs = await db.collection('jobs').find({ customer_id: user.id }).sort({ created_at: -1 }).limit(100).toArray();
    return res.json(jobs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/:job_id', async (req, res) => {
  try {
    const db = getDb();
    const job = await db.collection('jobs').findOne({ id: req.params.job_id });
    if (!job) return res.status(404).json({ detail: 'Job not found' });
    return res.json(job);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/:job_id/bids', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const job = await db.collection('jobs').findOne({ id: req.params.job_id });
    if (!job) return res.status(404).json({ detail: 'Job not found' });

    const user = await db.collection('users').findOne({ id: req.user.id });
    if (!user) return res.status(401).json({ detail: 'User not found' });

    if (job.customer_id !== user.id) {
      const providerBid = await db.collection('bids').findOne({ job_id: job.id, provider_id: user.id });
      if (!providerBid) return res.status(403).json({ detail: 'Access denied' });
    }

    const bids = await db.collection('bids').find({ job_id: req.params.job_id }).sort({ created_at: -1 }).limit(100).toArray();
    return res.json(bids);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/provider/accepted', authMiddleware, async (req, res) => {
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

    if (user.user_type !== 'provider') {
      return res.status(403).json({
        detail: 'Only providers can view accepted jobs'
      });
    }

    const acceptedBids = await db.collection('bids').find({
      provider_id: user.id,
      status: 'accepted'
    }).sort({
      created_at: -1
    }).toArray();

    console.log('Logged in provider:', user.id);
    console.log('Accepted bids:', acceptedBids);

    if (acceptedBids.length === 0) {
      return res.json([]);
    }

    const jobIds = acceptedBids.map(bid => bid.job_id);

    const jobs = await db.collection('jobs').find({
      id: {
        $in: jobIds
      }
    }).sort({
      created_at: -1
    }).toArray();

    console.log('Accepted jobs:', jobs);

    const jobsWithContacts = await Promise.all(
      jobs.map(async (job) => {
        const acceptedBid = acceptedBids.find(
          bid => bid.job_id === job.id
        );

        const customer = await db.collection('users').findOne({
          id: job.customer_id
        });

        return {
          ...job,
          provider_id: user.id,
          accepted_bid_id: acceptedBid?.id || null,
          customer_name: customer?.name || 'Unknown',
          customer_email: customer?.email || 'Not provided',
          customer_mobile: customer?.mobile_number || null,
          customer_address: customer?.address || null,
          customer_city: customer?.city || 'Unknown'
        };
      })
    );

    console.log('Final response:', jobsWithContacts);

    return res.json(jobsWithContacts);

  } catch (err) {
    console.error('Accepted jobs error:', err);

    return res.status(500).json({
      detail: 'Server error'
    });
  }
});

// Update a job (only by the owning customer, only when status is 'open')
router.put('/:job_id', authMiddleware, async (req, res) => {
  try {
    const db = getDb();

    // Auth user
    const user = await db.collection('users').findOne({ id: req.user.id });
    if (!user) return res.status(401).json({ detail: 'User not found' });
    if (user.user_type !== 'customer')
      return res.status(403).json({ detail: 'Only customers can edit jobs' });

    // Find job
    const job = await db.collection('jobs').findOne({ id: req.params.job_id });
    if (!job) return res.status(404).json({ detail: 'Job not found' });

    // Authorization: must own the job and it must be open
    if (job.customer_id !== user.id)
      return res.status(403).json({ detail: 'You can only edit your own jobs' });
    if (job.status !== 'open')
      return res.status(400).json({ detail: 'Only open jobs can be edited' });

    // Build update payload (allow partial updates)
    const {
      title,
      description,
      category,
      budget_min,
      budget_max,
      urgency,
      city,
      requirements
    } = req.body || {};

    const update = { updated_at: new Date() };

    if (typeof title === 'string') update.title = title;
    if (typeof description === 'string') update.description = description;
    if (typeof category === 'string') {
      if (!SERVICE_CATEGORIES.includes(category))
        return res.status(400).json({ detail: 'Invalid service category' });
      update.category = category;
    }
    if (budget_min !== undefined) update.budget_min = Number(budget_min);
    if (budget_max !== undefined) update.budget_max = Number(budget_max);
    if (typeof urgency === 'string') update.urgency = urgency;
    if (typeof city === 'string') update.city = city;
    if (typeof requirements === 'string') update.requirements = requirements;

    await db.collection('jobs').updateOne({ id: req.params.job_id }, { $set: update });

    const updated = await db.collection('jobs').findOne({ id: req.params.job_id });
    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

// Delete a job (only by the owning customer, only when status is 'open')
router.delete('/:job_id', authMiddleware, async (req, res) => {
  try {
    const db = getDb();

    // Auth user
    const user = await db.collection('users').findOne({ id: req.user.id });
    if (!user) return res.status(401).json({ detail: 'User not found' });
    if (user.user_type !== 'customer')
      return res.status(403).json({ detail: 'Only customers can delete jobs' });

    // Find job
    const job = await db.collection('jobs').findOne({ id: req.params.job_id });
    if (!job) return res.status(404).json({ detail: 'Job not found' });

    // Authorization: must own the job and it must be open
    if (job.customer_id !== user.id)
      return res.status(403).json({ detail: 'You can only delete your own jobs' });
    if (job.status !== 'open')
      return res.status(400).json({ detail: 'Only open jobs can be deleted' });

    // Delete job and its bids
    await db.collection('bids').deleteMany({ job_id: job.id });
    await db.collection('jobs').deleteOne({ id: job.id });

    return res.json({ message: 'Job deleted successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

router.post("/:job_id/complete", authMiddleware, async (req, res) => {
  try {
    const db = getDb();

    const provider = await db.collection("users").findOne({
      id: req.user.id,
    });

    if (!provider)
      return res.status(401).json({
        detail: "User not found",
      });

    if (provider.user_type !== "provider")
      return res.status(403).json({
        detail: "Only providers can complete jobs",
      });

    const bid = await db.collection("bids").findOne({
      job_id: req.params.job_id,
      provider_id: provider.id,
      status: "accepted",
    });

    if (!bid)
      return res.status(404).json({
        detail: "Accepted bid not found",
      });

    const job = await db.collection("jobs").findOne({
      id: req.params.job_id,
    });

    if (!job)
      return res.status(404).json({
        detail: "Job not found",
      });

    if (job.status !== "in_progress")
      return res.status(400).json({
        detail: "Job is not in progress",
      });

    await db.collection("jobs").updateOne(
      {
        id: req.params.job_id,
      },
      {
        $set: {
          status: "waiting_confirmation",
          provider_completed_at: new Date(),
        },
      }
    );

    res.json({
      message: "Waiting for customer confirmation",
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      detail: "Server Error",
    });
  }
});

router.post("/:job_id/confirm", authMiddleware, async (req, res) => {
  try {

    const db = getDb();

    const customer = await db.collection("users").findOne({
      id: req.user.id,
    });

    if (!customer)
      return res.status(401).json({
        detail: "User not found",
      });

    if (customer.user_type !== "customer")
      return res.status(403).json({
        detail: "Only customers can confirm",
      });

    const job = await db.collection("jobs").findOne({
      id: req.params.job_id,
    });

    if (!job)
      return res.status(404).json({
        detail: "Job not found",
      });

    if (job.customer_id !== customer.id)
      return res.status(403).json({
        detail: "Access denied",
      });

    if (job.status !== "waiting_confirmation")
      return res.status(400).json({
        detail: "Provider has not completed this job",
      });

    await db.collection("jobs").updateOne(
      {
        id: req.params.job_id,
      },
      {
        $set: {
          status: "completed",
          completed_at: new Date(),
        },
      }
    );

    const acceptedBid = await db.collection("bids").findOne({
      job_id: req.params.job_id,
      status: "accepted",
    });

    if (acceptedBid) {

      await db.collection("provider_profiles").updateOne(
        {
          user_id: acceptedBid.provider_id,
        },
        {
          $inc: {
            completed_jobs: 1,
          },
        }
      );

    }

    res.json({
      message: "Job completed successfully"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      detail: "Server Error"
    });

  }
});

export default router;