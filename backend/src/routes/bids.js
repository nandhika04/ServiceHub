import express from 'express';
import { getDb } from '../db/mongo.js';
import { authMiddleware } from '../middleware/auth.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const user = await db.collection('users').findOne({ id: req.user.id });
    if (!user) return res.status(401).json({ detail: 'User not found' });
    if (user.user_type !== 'provider')
      return res.status(403).json({ detail: 'Only providers can submit bids' });

    const { job_id, proposed_price, message, estimated_duration } = req.body;

    const job = await db.collection('jobs').findOne({ id: job_id, status: 'open' });
    if (!job) return res.status(404).json({ detail: 'Job not found or not accepting bids' });

    const existing = await db.collection('bids').findOne({ job_id, provider_id: user.id });
    if (existing) return res.status(400).json({ detail: 'You have already submitted a bid for this job' });

    const profile = await db.collection('provider_profiles').findOne({ user_id: user.id });
    const provider_rating = profile?.rating ?? 0.0;

    const id = uuidv4();
    const bid = {
  id,
  job_id,
  job_title: job.title,
  provider_id: user.id,
  provider_name: user.name,
  provider_rating,
  proposed_price,
  message,
  estimated_duration,
  status: 'submitted',
  created_at: new Date()
};

    await db.collection('bids').insertOne(bid);
    await db.collection('jobs').updateOne({ id: job_id }, { $inc: { bids_count: 1 } });

    return res.json(bid);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/job/:job_id', authMiddleware, async (req, res) => {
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

    // Add provider city information to each bid
    const bidsWithCity = await Promise.all(
      bids.map(async (bid) => {
        const provider = await db.collection('users').findOne({ id: bid.provider_id });
        return {
          ...bid,
          provider_city: provider?.city || 'Unknown'
        };
      })
    );

    return res.json(bidsWithCity);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

router.get('/my', authMiddleware, async (req, res) => {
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
        detail: 'Only providers can view their bids'
      });
    }

    const bids = await db.collection('bids')
      .find({
        provider_id: req.user.id
      })
      .sort({
        created_at: -1
      })
      .toArray();

    const bidsWithJobs = await Promise.all(
      bids.map(async (bid) => {
        const job = await db.collection('jobs').findOne({
          id: bid.job_id
        });

        console.log(
          'BID:',
          bid.id,
          'JOB ID:',
          bid.job_id,
          'JOB TITLE:',
          job?.title
        );

        return {
          ...bid,
          job_title: job?.title || 'Untitled Job'
        };
      })
    );

    console.log(
      'BIDS WITH JOBS:',
      JSON.stringify(bidsWithJobs, null, 2)
    );

    return res.json(bidsWithJobs);

  } catch (err) {
    console.error('Get my bids error:', err);

    return res.status(500).json({
      detail: 'Server error'
    });
  }
});

router.post('/:bid_id/accept', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const user = await db.collection('users').findOne({ id: req.user.id });
    if (!user) return res.status(401).json({ detail: 'User not found' });
    if (user.user_type !== 'customer')
      return res.status(403).json({ detail: 'Only customers can accept bids' });

    const bid = await db.collection('bids').findOne({ id: req.params.bid_id });
    if (!bid) return res.status(404).json({ detail: 'Bid not found' });

    const job = await db.collection('jobs').findOne({ id: bid.job_id });
    if (!job) return res.status(404).json({ detail: 'Job not found' });

    if (job.customer_id !== user.id)
      return res.status(403).json({ detail: 'You can only accept bids on your own jobs' });

    if (job.status !== 'open')
      return res.status(400).json({ detail: 'Job is not accepting bids' });

    // Accept the bid and update job status
    await db.collection('bids').updateOne(
      { id: req.params.bid_id },
      { $set: { status: 'accepted' } }
    );

    // Reject all other bids for this job
    await db.collection('bids').updateMany(
      { job_id: bid.job_id, id: { $ne: req.params.bid_id } },
      { $set: { status: 'rejected' } }
    );

    await db.collection('jobs').updateOne(
  { id: bid.job_id },
  {
    $set: {
      status: 'in_progress',
      accepted_bid_id: req.params.bid_id,
      provider_id: bid.provider_id
    }
  }
);

    // Get customer contact details
    const customer = await db.collection('users').findOne({ id: job.customer_id });

    const customerContact = {
      name: customer.name,
      email: customer.email,
      mobile_number: customer.mobile_number,
      address: customer.address,
      city: customer.city
    };

    return res.json({
      message: 'Bid accepted successfully',
      customer_contact: customerContact,
      job_details: {
        title: job.title,
        description: job.description,
        budget_min: job.budget_min,
        budget_max: job.budget_max
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ detail: 'Server error' });
  }
});

export default router;