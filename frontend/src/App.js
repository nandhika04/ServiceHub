import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import CATEGORY_ICONS from './components/CategoryIcons';
import ServiceHubLogo from './shl.webp';
import HeroVideo from './Vdo.mp4';
const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

axios.defaults.withCredentials = true;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get(`${API}/auth/me`);
        setUser(response.data);
      } catch (e) {
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`);
      setUser(response.data);
    } catch (error) {
     
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API}/auth/login`, { email, password });
      const { user: userData } = response.data;
      setUser(userData);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Login failed' 
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${API}/auth/register`, userData);
      const { user: newUser } = response.data;
      setUser(newUser);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Registration failed' 
      };
    }
  };

  const logout = async () => {
  try {
    await axios.post(`${API}/auth/logout`);
  } catch {}

  setUser(null);
};

const updateUser = (updatedUser) => {
  setUser(updatedUser);
};

const updateProfile = async (profile) => {
  const response = await axios.put(
    `${API}/auth/profile`,
    profile
  );

  return response.data.user;
};

const value = {
  user,
  login,
  register,
  logout,
  loading,
  updateUser,
  updateProfile
};

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const CategoryCard = ({ category }) => {
  const Icon = CATEGORY_ICONS[category] || CATEGORY_ICONS.default;
  return (
    <div className="bg-white p-6 rounded-xl text-center hover:shadow-lg transition-shadow cursor-pointer">
      <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center ring-2 ring-indigo-100">
        <Icon className="w-8 h-8" />
      </div>
      <span className="font-medium text-gray-700">{category}</span>
    </div>
  );
};

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <section className="px-6 py-0">
        <div className="relative max-w-7xl mx-auto overflow-hidden rounded-2xl shadow-lg">
          <video
            src={HeroVideo}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-[360px] md:h-[520px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/50"></div>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6 text-white drop-shadow">
              Find Local Services
              <br />
              <span className="text-3xl md:text-5xl">Post Jobs & Get Bids</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              Connect with skilled local service providers or find your next opportunity.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register?type=customer" 
                    className="bg-indigo-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-indigo-700 transition-all transform hover:scale-105">
                I Need a Service
              </Link>
              <Link to="/register?type=provider" 
                    className="bg-white text-indigo-600 border-2 border-indigo-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-indigo-50 transition-all transform hover:scale-105">
                I'm a Service Provider
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-gray-800">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">📝</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">Post Your Job</h3>
              <p className="text-gray-600">Describe what you need done, set your budget, and post your job request.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">💰</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">Receive Bids</h3>
              <p className="text-gray-600">Local service providers will bid on your job with their best offers.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">✅</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">Choose & Complete</h3>
              <p className="text-gray-600">Select the best bid and work with your chosen service provider.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="px-6 py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-gray-800">Popular Services</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {['Plumbing', 'Electrician', 'Cleaning', 'Tutoring', 'Photography', 'Catering', 'Home Repair', 'Beauty & Wellness', 'Pet Care', 'Gardening'].map((category) => (
              <CategoryCard key={category} category={category} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

// Auth Forms Component
const AuthForm = ({ type }) => {
  const { login, register } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    user_type: new URLSearchParams(window.location.search).get('type') || 'customer',
    city: 'Coimbatore',
    mobile_number: '',
    address: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = type === 'login' 
      ? await login(formData.email, formData.password)
      : await register(formData);

    if (result.success) {
      window.location.href = '/dashboard';
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center px-6">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">
            {type === 'login' ? 'Welcome Back' : 'Get Started'}
          </h2>
          <p className="text-gray-600 mt-2">
            {type === 'login' ? 'Sign in to your account' : 'Create your account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {type === 'register' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">I am a...</label>
                <select
                  value={formData.user_type}
                  onChange={(e) => setFormData({...formData, user_type: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="customer">Customer (Need Services)</option>
                  <option value="provider">Service Provider</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={formData.mobile_number}
                  onChange={(e) => setFormData({...formData, mobile_number: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter your mobile number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <textarea
                  required
                  rows={3}
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter your full address"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Loading...' : (type === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="text-center mt-6">
          <span className="text-gray-600">
            {type === 'login' ? "Don't have an account? " : "Already have an account? "}
          </span>
          <Link 
            to={type === 'login' ? '/register' : '/login'}
            className="text-indigo-600 hover:text-indigo-700 font-semibold"
          >
            {type === 'login' ? 'Sign up' : 'Sign in'}
          </Link>
        </div>
      </div>
    </div>
  );
};

// Dashboard Component
const Dashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState(user?.user_type === 'customer' ? 'my-jobs' : 'browse-jobs');
  const [jobs, setJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [myBids, setMyBids] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  // Job form state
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

  // Bid form state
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

  useEffect(() => {
    if (user?.user_type === 'provider' && activeTab === 'my-accepted-jobs') {
      fetchAcceptedJobs();
    }
  }, [activeTab, user]);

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

  const fetchAcceptedJobs = async () => {
    try {
      const response = await axios.get(`${API}/jobs/provider/accepted`);
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching accepted jobs:', error);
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
      
      // Reset form and refresh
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

  // Edit a posted job via prompt-based quick editor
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

  // Delete a posted job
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
    if (acceptingBidId) return; // Prevent multiple simultaneous requests

    // Show confirmation dialog
    const confirmAccept = window.confirm(
      'Are you sure you want to accept this bid? This will reject all other bids and start the job.'
    );

    if (!confirmAccept) return;

    setAcceptingBidId(bidId);

    try {
      const response = await axios.post(`${API}/bids/${bidId}/accept`);

      // Show success message
      alert('✅ Bid accepted successfully! The job is now in progress.');

      // Show customer contact details to provider
      if (response.data.customer_contact) {
        setCustomerContact({
          ...response.data.customer_contact,
          job_details: response.data.job_details
        });
        setShowContactModal(true);
      }

      // Close bids modal and refresh data
      setShowBidsModal(false);
      fetchMyJobs();

      // Reset accepting state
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
                onClick={() => setActiveTab('my-accepted-jobs')}
                className={`flex-1 py-3 px-4 rounded-md font-medium transition-colors ${
                  activeTab === 'my-accepted-jobs'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                My Jobs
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

        {activeTab === 'my-accepted-jobs' && user.user_type === 'provider' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">My Accepted Jobs</h2>
            <div className="space-y-4">
              {jobs.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                  No accepted jobs yet. Start bidding on jobs to get work!
                </div>
              ) : (
                jobs
                  .filter(job => job.accepted_bid_id && job.provider_id === user.id)
                  .map(job => (
                    <div key={job.id} className="bg-white rounded-lg shadow p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-800">{job.title}</h3>
                          <p className="text-gray-600">{job.category} • {job.city}</p>
                          <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                            In Progress
                          </span>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">Budget: ₹{job.budget_min} - ₹{job.budget_max}</p>
                          <p className="text-sm text-gray-500">Accepted: {new Date(job.updated_at || job.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <p className="text-gray-700 mb-4">{job.description}</p>

                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <h4 className="font-semibold text-blue-800 mb-2">Customer Contact Information</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Name</p>
                            <p className="font-medium text-gray-800">{job.customer_name}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Email</p>
                            <p className="font-medium text-gray-800">{job.customer_email}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Mobile</p>
                            <p className="font-medium text-gray-800">{job.customer_mobile || 'Not provided'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Address</p>
                            <p className="font-medium text-gray-800">{job.customer_address || 'Not provided'}</p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(
                              `Customer: ${job.customer_name}\nEmail: ${job.customer_email}\nMobile: ${job.customer_mobile || 'Not provided'}\nAddress: ${job.customer_address || 'Not provided'}, ${job.customer_city}`
                            );
                            alert('Contact details copied to clipboard!');
                          }}
                          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                        >
                          📋 Copy Contact Details
                        </button>
                        <button
                          onClick={() => {
                            if (job.customer_mobile) {
                              window.open(`tel:${job.customer_mobile}`, '_blank');
                            } else {
                              alert('Mobile number not available');
                            }
                          }}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                        >
                          📞 Call Customer
                        </button>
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

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
};

// Simple reusable Navbar component
const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="px-6 py-4 bg-white/80 backdrop-blur-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <img
            src={ServiceHubLogo}
            alt="ServiceHub"
            className="w-8 h-8 rounded-lg object-cover"
          />
          <Link
            to="/"
            className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
          >
            ServiceHub
          </Link>
        </div>

        <div className="flex items-center space-x-5">
          <Link to="/" className="text-gray-700 hover:text-indigo-600">
            Home
          </Link>

          <Link to="/contact" className="text-gray-700 hover:text-indigo-600">
            Contact Us
          </Link>

          {user ? (
            <>
            <Link
  to="/profile"
  className="flex items-center gap-3 bg-indigo-600 text-white px-4 py-2 rounded-full shadow-md hover:bg-indigo-700 hover:shadow-lg transition-all duration-200 cursor-pointer"
>
  <div className="w-9 h-9 rounded-full bg-white text-indigo-600 flex items-center justify-center font-bold">
    {user.name.charAt(0).toUpperCase()}
  </div>

  <div className="flex flex-col text-left">
    {/* <span className="text-xs text-indigo-100">
      My Profile
    </span> */}
    <span className="font-semibold">
      {user.name}
    </span>
  </div>
</Link>

              <button
                onClick={logout}
                className="bg-red-500 text-white px-4 py-2 rounded-full hover:bg-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-gray-700 hover:text-indigo-600"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="bg-indigo-600 text-white px-4 py-2 rounded-full hover:bg-indigo-700"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}


const Profile = () => {
  const { user, updateUser, updateProfile } = useAuth();

  const [editing, setEditing] = useState(false);

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: user.name,
    city: user.city,
    mobile_number: user.mobile_number || "",
    address: user.address || ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      const updated = await updateProfile(form);

updateUser(updated);

      setEditing(false);

      alert("Profile updated successfully");
    } catch (err) {
      alert("Unable to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-10 px-6">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">

        <div className="h-48 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 relative">

          <div className="absolute -bottom-16 left-10">

            <div className="w-32 h-32 rounded-full bg-white p-2 shadow-xl">

              <div className="w-full h-full rounded-full bg-indigo-600 flex items-center justify-center text-white text-5xl font-bold">

                {form.name.charAt(0).toUpperCase()}

              </div>

            </div>

          </div>

        </div>

        <div className="pt-20 px-10 pb-10">

          <div className="flex justify-between items-center">

            <div>

              <h2 className="text-3xl font-bold">

                {form.name}

              </h2>

              <p className="text-gray-500">

                {user.email}

              </p>

            </div>

            {!editing ? (

              <button
                onClick={() => setEditing(true)}
                className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700"
              >
                Edit Profile
              </button>

            ) : (

              <div className="space-x-3">

                <button
                  onClick={() => {
                    setEditing(false);

                    setForm({
                      name: user.name,
                      city: user.city,
                      mobile_number: user.mobile_number || "",
                      address: user.address || ""
                    });
                  }}
                  className="px-6 py-3 rounded-xl bg-gray-200"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="px-6 py-3 rounded-xl bg-green-600 text-white hover:bg-green-700"
                >
                  {loading ? "Saving..." : "Save"}
                </button>

              </div>

            )}

          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-10">

            <div>

              <label className="font-semibold">

                Full Name

              </label>

              <input
                name="name"
                disabled={!editing}
                value={form.name}
                onChange={handleChange}
                className="mt-2 w-full p-3 border rounded-xl"
              />

            </div>

            <div>

              <label className="font-semibold">

                Email

              </label>

              <input
                disabled
                value={user.email}
                className="mt-2 w-full p-3 border rounded-xl bg-gray-100"
              />

            </div>

            <div>

              <label className="font-semibold">

                City

              </label>

              <input
                name="city"
                disabled={!editing}
                value={form.city}
                onChange={handleChange}
                className="mt-2 w-full p-3 border rounded-xl"
              />

            </div>

            <div>

              <label className="font-semibold">

                Mobile Number

              </label>

              <input
                name="mobile_number"
                disabled={!editing}
                value={form.mobile_number}
                onChange={handleChange}
                className="mt-2 w-full p-3 border rounded-xl"
              />

            </div>

            <div className="md:col-span-2">

              <label className="font-semibold">

                Address

              </label>

              <textarea
                rows={4}
                name="address"
                disabled={!editing}
                value={form.address}
                onChange={handleChange}
                className="mt-2 w-full p-3 border rounded-xl"
              />

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

// Contact page
const Contact = () => (
  <div className="min-h-screen bg-gray-50">
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Contact Us</h1>
      <p className="text-gray-600 mb-8">Have questions or need help? Send us a message.</p>
      <form className="bg-white p-6 rounded-xl shadow space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
          <input className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <input type="email" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
          <textarea rows="5" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" />
        </div>
        <button type="button" className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700">Send</button>
      </form>
    </div>
  </div>
);

// Main App Component
function App() {
  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<AuthForm type="login" />} />
            <Route path="/register" element={<AuthForm type="register" />} />
            <Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  }
/>
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;