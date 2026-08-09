import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import AIBidAnalyzer from './AIBidAnalyzer';
import WriteReview from './reviews/WriteReview';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

axios.defaults.withCredentials = true;


const Dashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState(user?.user_type === 'customer' ? 'my-jobs' : 'browse-jobs');
  const [jobs, setJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [myBids, setMyBids] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const [jobForm, setJobForm] = useState({
    title: '',
    description: '',
    category: '',
    budget_min: '',
    budget_max: '',
    urgency: 'medium',
    city: user?.city || 'Coimbatore',
    requirements: ''
  });

  const [bidForm, setBidForm] = useState({
    job_id: '',
    proposed_price: '',
    message: '',
    estimated_duration: ''
  });
  const [showBidModal, setShowBidModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showBidsModal, setShowBidsModal] = useState(false);
  const [selectedJobBids, setSelectedJobBids] = useState([]);
  const [selectedJobForBids, setSelectedJobForBids] = useState(null);
  const [acceptingBidId, setAcceptingBidId] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [customerContact, setCustomerContact] = useState(null);

  useEffect(() => {
    fetchCategories();
    if (user?.user_type === 'customer') {
      fetchMyJobs();
    } else {
      fetchJobs();
      fetchMyBids();
    }
  }, [user]);



  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API}/categories`);
      setCategories(response.data.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchJobs = async () => {
    try {
      const response = await axios.get(`${API}/jobs`);
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const fetchMyJobs = async () => {
    try {
      const response = await axios.get(`${API}/jobs/my`);
      setMyJobs(response.data);
    } catch (error) {
      console.error('Error fetching my jobs:', error);
    }
  };


  const fetchMyBids = async () => {
    try {
      const response = await axios.get(`${API}/bids/my`);
      setMyBids(response.data);
    } catch (error) {
      console.error('Error fetching my bids:', error);
    }
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await axios.post(`${API}/jobs`, {
        ...jobForm,
        budget_min: parseFloat(jobForm.budget_min),
        budget_max: parseFloat(jobForm.budget_max)
      });
      
    
      setJobForm({
        title: '',
        description: '',
        category: '',
        budget_min: '',
        budget_max: '',
        urgency: 'medium',
        city: user?.city || 'Coimbatore',
        requirements: ''
      });
      
      fetchMyJobs();
      alert('Job posted successfully!'); 
    } catch (error) {
      alert('Error posting job: ' + (error.response?.data?.detail || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await axios.post(`${API}/bids`, {
        ...bidForm,
        proposed_price: parseFloat(bidForm.proposed_price)
      });
      
      setShowBidModal(false);
      setBidForm({ job_id: '', proposed_price: '', message: '', estimated_duration: '' });
      fetchMyBids();
      alert('Bid submitted successfully!');
    } catch (error) {
      alert('Error submitting bid: ' + (error.response?.data?.detail || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  
  const openEditDialog = async (job) => {
    if (job.status !== 'open') {
      alert('Only open jobs can be edited.');
      return;
    }
    try {
      const title = window.prompt('Title', job.title);
      if (title === null) return;
      const description = window.prompt('Description', job.description ?? '');
      if (description === null) return;
      const category = window.prompt('Category', job.category ?? '');
      if (category === null) return;
      const budgetMinStr = window.prompt('Min Budget (₹)', String(job.budget_min ?? ''));
      if (budgetMinStr === null) return;
      const budgetMaxStr = window.prompt('Max Budget (₹)', String(job.budget_max ?? ''));
      if (budgetMaxStr === null) return;
      const urgency = window.prompt('Urgency (low|medium|high)', job.urgency ?? 'medium');
      if (urgency === null) return;
      const city = window.prompt('City', job.city ?? '');
      if (city === null) return;
      const requirements = window.prompt('Special Requirements', job.requirements ?? '');
      if (requirements === null) return;

      setLoading(true);
      await axios.put(`${API}/jobs/${job.id}`, {
        title,
        description,
        category,
        budget_min: budgetMinStr === '' ? undefined : Number(budgetMinStr),
        budget_max: budgetMaxStr === '' ? undefined : Number(budgetMaxStr),
        urgency,
        city,
        requirements
      });
      await fetchMyJobs();
      alert('Job updated successfully!');
    } catch (error) {
      alert('Error updating job: ' + (error.response?.data?.detail || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

 
  const handleJobDelete = async (jobId) => {
    const ok = window.confirm('Delete this job? This will also remove all its bids.');
    if (!ok) return;
    setLoading(true);
    try {
      await axios.delete(`${API}/jobs/${jobId}`);
      await fetchMyJobs();
      alert('Job deleted successfully!');
    } catch (error) {
      alert('Error deleting job: ' + (error.response?.data?.detail || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const openBidModal = (job) => {
    setSelectedJob(job);
    setBidForm({ ...bidForm, job_id: job.id });
    setShowBidModal(true);
  };

  const openBidsModal = async (job) => {
    setSelectedJobForBids(job);
    try {
      const response = await axios.get(`${API}/jobs/${job.id}/bids`);
      setSelectedJobBids(response.data);
      setShowBidsModal(true);
    } catch (error) {
      console.error('Error fetching bids:', error);
      alert('Error loading bids. Please try again.');
    }
  };

  const acceptBid = async (bidId) => {
    if (acceptingBidId) return; 

    
    const confirmAccept = window.confirm(
      'Are you sure you want to accept this bid? This will reject all other bids and start the job.'
    );

    if (!confirmAccept) return;

    setAcceptingBidId(bidId);

    try {
      const response = await axios.post(`${API}/bids/${bidId}/accept`);

      
      alert('✅ Bid accepted successfully! The job is now in progress.');

     
      if (response.data.customer_contact) {
        setCustomerContact({
          ...response.data.customer_contact,
          job_details: response.data.job_details
        });
        setShowContactModal(true);
      }

      setShowBidsModal(false);
      fetchMyJobs();

     
      setAcceptingBidId(null);
    } catch (error) {
      console.error('Error accepting bid:', error);

      let errorMessage = 'Error accepting bid. Please try again.';

      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response?.status === 403) {
        errorMessage = 'You do not have permission to accept this bid.';
      } else if (error.response?.status === 404) {
        errorMessage = 'Bid not found. It may have been removed.';
      } else if (error.response?.status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      }

      alert(`❌ ${errorMessage}`);
      setAcceptingBidId(null);
    }
  };

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className="mb-8">
          {user.user_type === 'customer' ? (
            <div className="flex space-x-1 bg-white p-1 rounded-lg shadow">
              <button
                onClick={() => setActiveTab('my-jobs')}
                className={`flex-1 py-3 px-4 rounded-md font-medium transition-colors ${
                  activeTab === 'my-jobs'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                My Jobs
              </button>
              <button
                onClick={() => setActiveTab('post-job')}
                className={`flex-1 py-3 px-4 rounded-md font-medium transition-colors ${
                  activeTab === 'post-job'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                Post Job
              </button>
            </div>
          ) : (
            <div className="flex space-x-1 bg-white p-1 rounded-lg shadow">
              <button
                onClick={() => setActiveTab('browse-jobs')}
                className={`flex-1 py-3 px-4 rounded-md font-medium transition-colors ${
                  activeTab === 'browse-jobs'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                Browse Jobs
              </button>
             
              <button
                onClick={() => setActiveTab('my-bids')}
                className={`flex-1 py-3 px-4 rounded-md font-medium transition-colors ${
                  activeTab === 'my-bids'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                My Bids
              </button>
            </div>
          )}
        </div>

        {/* Tab Content */}
        {activeTab === 'post-job' && user.user_type === 'customer' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Post a New Job</h2>
            <form onSubmit={handleJobSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
                  <input
                    type="text"
                    required
                    value={jobForm.title}
                    onChange={(e) => setJobForm({...jobForm, title: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g., Fix leaky faucet in kitchen"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    required
                    value={jobForm.category}
                    onChange={(e) => setJobForm({...jobForm, category: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Select a category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  required
                  rows={4}
                  value={jobForm.description}
                  onChange={(e) => setJobForm({...jobForm, description: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="Provide detailed description of work needed..."
                />
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Min Budget (₹)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={jobForm.budget_min}
                    onChange={(e) => setJobForm({...jobForm, budget_min: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Budget (₹)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={jobForm.budget_max}
                    onChange={(e) => setJobForm({...jobForm, budget_max: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Urgency</label>
                  <select
                    value={jobForm.urgency}
                    onChange={(e) => setJobForm({...jobForm, urgency: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="low">Low - Within a week</option>
                    <option value="medium">Medium - Within 3 days</option>
                    <option value="high">High - ASAP</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  <input
                    type="text"
                    value={jobForm.city}
                    onChange={(e) => setJobForm({...jobForm, city: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Special Requirements</label>
                  <input
                    type="text"
                    value={jobForm.requirements}
                    onChange={(e) => setJobForm({...jobForm, requirements: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Any specific tools, timing, etc."
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Posting...' : 'Post Job'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'my-jobs' && user.user_type === 'customer' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">My Posted Jobs</h2>
            </div>
            <div className="space-y-4">
              {myJobs.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                  No jobs posted yet. <button onClick={() => setActiveTab('post-job')} className="text-indigo-600 hover:underline">Post your first job</button>
                </div>
              ) : (
                myJobs.map(job => (
                  <div key={job.id} className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-800">{job.title}</h3>
                        <p className="text-gray-600">{job.category} • {job.city}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          job.status === 'open' ? 'bg-green-100 text-green-700' :
                          job.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {job.status.replace('_', ' ').toUpperCase()}
                        </span>
                        <p className="text-sm text-gray-500 mt-1">{job.bids_count} bids</p>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">{job.description}</p>
                    <div className="flex justify-between items-center text-sm text-gray-600">
                      <span>Budget: ₹{job.budget_min} - ₹{job.budget_max}</span>
                      <span>Urgency: {job.urgency}</span>
                      <span>{new Date(job.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="mt-4 flex gap-2">
                      {job.status === 'open' && (
                        <>
                          <button
                            onClick={() => openEditDialog(job)}
                            className="bg-white border border-gray-300 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleJobDelete(job.id)}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                          >
                            Delete
                          </button>
                        </>
                      )}

                      {job.bids_count > 0 && (
                        <button
                          onClick={() => openBidsModal(job)}
                          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                        >
                          View Bids ({job.bids_count})
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        

        {activeTab === 'browse-jobs' && user.user_type === 'provider' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Available Jobs</h2>
            <div className="space-y-4">
              {jobs.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                  No jobs available at the moment. Check back later!
                </div>
              ) : (
                jobs.map(job => (
                  <div key={job.id} className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-800">{job.title}</h3>
                        <p className="text-gray-600">{job.category} • {job.city} • by {job.customer_name}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          job.urgency === 'high' ? 'bg-red-100 text-red-700' :
                          job.urgency === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {job.urgency.toUpperCase()}
                        </span>
                        <p className="text-sm text-gray-500 mt-1">{job.bids_count} bids</p>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">{job.description}</p>
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-600">
                        <span className="font-semibold">Budget: ₹{job.budget_min} - ₹{job.budget_max}</span>
                        <span className="ml-4">{new Date(job.created_at).toLocaleDateString()}</span>
                      </div>
                      <button
                        onClick={() => openBidModal(job)}
                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        Submit Bid
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'my-bids' && user.user_type === 'provider' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">My Bids</h2>
            <div className="space-y-4">
              {myBids.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                  No bids submitted yet. <button onClick={() => setActiveTab('browse-jobs')} className="text-indigo-600 hover:underline">Browse available jobs</button>
                </div>
              ) : (
                myBids.map(bid => (
                  <div key={bid.id} className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">Bid for Job #{bid.job_id.slice(-6)}</h3>
                        <p className="text-gray-600">Proposed Price: ₹{bid.proposed_price}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        bid.status === 'submitted' ? 'bg-blue-100 text-blue-700' :
                        bid.status === 'accepted' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {bid.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-700 mb-2"><strong>Message:</strong> {bid.message}</p>
                    <p className="text-gray-700 mb-4"><strong>Estimated Duration:</strong> {bid.estimated_duration}</p>
                    <p className="text-sm text-gray-500">Submitted on {new Date(bid.created_at).toLocaleDateString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bid Modal */}
      {showBidModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowBidModal(false)}>
          <div className="bg-white rounded-lg max-w-md w-full p-6 relative z-50" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Submit Bid</h3>
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <h4 className="font-semibold">{selectedJob?.title}</h4>
              <p className="text-sm text-gray-600">Budget: ₹{selectedJob?.budget_min} - ₹{selectedJob?.budget_max}</p>
            </div>
            
            <form onSubmit={handleBidSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Price (₹)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={bidForm.proposed_price}
                  onChange={(e) => setBidForm({...bidForm, proposed_price: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Estimated Duration</label>
                <input
                  type="text"
                  required
                  value={bidForm.estimated_duration}
                  onChange={(e) => setBidForm({...bidForm, estimated_duration: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., 2-3 hours, 1 day, etc."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message to Customer</label>
                <textarea
                  required
                  rows={3}
                  value={bidForm.message}
                  onChange={(e) => setBidForm({...bidForm, message: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="Explain your approach, experience, or any questions..."
                />
              </div>
              
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowBidModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Submitting...' : 'Submit Bid'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bids Modal for Customers */}
      {showBidsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowBidsModal(false)}>
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto relative z-50" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Bids for: {selectedJobForBids?.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {selectedJobForBids?.status === 'open'
                      ? 'Accept a bid to start the job'
                      : 'Job is in progress'
                    }
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => openBidsModal(selectedJobForBids)}
                    className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                  >
                    ↻ Refresh
                  </button>
                  <button
                    onClick={() => setShowBidsModal(false)}
                    className="text-gray-400 hover:text-gray-600 text-2xl"
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6">
              {selectedJobBids.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  No bids received yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedJobBids.map(bid => (
                    <div key={bid.id} className={`border rounded-lg p-4 ${
                      bid.status === 'accepted'
                        ? 'border-green-300 bg-green-50'
                        : bid.status === 'rejected'
                        ? 'border-red-300 bg-red-50'
                        : 'border-gray-200'
                    }`}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                            {bid.provider_name}
                            {bid.status === 'accepted' && (
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                ✅ Accepted
                              </span>
                            )}
                            {bid.status === 'rejected' && (
                              <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
                                ❌ Rejected
                              </span>
                            )}
                          </h4>
                          <p className="text-sm text-gray-600">{bid.provider_city}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-indigo-600">₹{bid.proposed_price}</div>
                          <div className="text-sm text-gray-500">{bid.estimated_duration}</div>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-gray-700">{bid.message}</p>
                      </div>

                      <div className="flex justify-between items-center text-sm text-gray-600">
                        <span>Bid submitted: {new Date(bid.created_at).toLocaleDateString()}</span>
                        {bid.status === 'submitted' && selectedJobForBids?.status === 'open' && (
                          <button
                            onClick={() => acceptBid(bid.id)}
                            disabled={acceptingBidId === bid.id}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                              acceptingBidId === bid.id
                                ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                                : 'bg-green-600 text-white hover:bg-green-700'
                            }`}
                          >
                            {acceptingBidId === bid.id ? 'Accepting...' : 'Accept Bid'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
               {selectedJobBids.length > 0 &&
    selectedJobForBids?.status === 'open' && (
      <AIBidAnalyzer
        jobId={selectedJobForBids.id}
        onClose={() => {}}
      />
    )}
            </div>
          </div>
        </div>
      )}

      {/* Customer Contact Modal for Providers */}
      {showContactModal && customerContact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={() => setShowContactModal(false)}>
          <div className="bg-white rounded-lg max-w-lg w-full relative z-50" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-800">📞 Customer Contact Details</h3>
                <button
                  onClick={() => setShowContactModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-800 mb-2">Job: {customerContact.job_details?.title}</h4>
                <p className="text-sm text-blue-600">
                  Budget: ₹{customerContact.job_details?.budget_min} - ₹{customerContact.job_details?.budget_max}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    👤
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{customerContact.name}</p>
                    <p className="text-sm text-gray-600">Customer Name</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    📧
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{customerContact.email}</p>
                    <p className="text-sm text-gray-600">Email Address</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    📱
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{customerContact.mobile_number || 'Not provided'}</p>
                    <p className="text-sm text-gray-600">Mobile Number</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mt-1">
                    🏠
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{customerContact.city}</p>
                    <p className="text-sm text-gray-600 mb-1">City</p>
                    <p className="font-medium text-gray-800">{customerContact.address || 'Not provided'}</p>
                    <p className="text-sm text-gray-600">Full Address</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-green-600">✅</span>
                  <span className="font-medium text-green-800">Bid Accepted!</span>
                </div>
                <p className="text-sm text-green-700">
                  You can now contact the customer directly to arrange the service.
                  The job status has been updated to "In Progress".
                </p>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowContactModal(false)}
                  className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Got it! Start Working
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `Customer: ${customerContact.name}\nEmail: ${customerContact.email}\nMobile: ${customerContact.mobile_number || 'Not provided'}\nAddress: ${customerContact.address || 'Not provided'}, ${customerContact.city}`
                    );
                    alert('Contact details copied to clipboard!');
                  }}
                  className="px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  📋 Copy
                </button>
                
              </div>
            </div>
          </div>
        </div>
      )}
     
    </div>
  );
};

export default Dashboard;