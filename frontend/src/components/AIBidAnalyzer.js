import React, { useState } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AIBidAnalyzer = ({ jobId, onClose }) => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const analyzeBids = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(
        `${API}/ai/analyze-bids`,
        {
          job_id: jobId
        },
        {
          withCredentials: true
        }
      );

      setAnalysis(response.data.analysis);
    } catch (error) {
      console.error('AI analysis error:', error);

      setError(
        error.response?.data?.detail ||
        'Unable to analyze bids. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6 border-t pt-6">
      {!analysis && !loading && (
        <div className="rounded-2xl bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border border-indigo-100 p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-2xl shadow">
              🤖
            </div>

            <div className="flex-1">
              <h4 className="text-lg font-bold text-gray-800">
                ServiceHub AI Assistant
              </h4>

              <p className="text-sm text-gray-600 mt-1">
                Let AI compare price, duration, provider experience and
                job requirements to find the best overall match.
              </p>

              <button
                onClick={analyzeBids}
                className="mt-4 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-sm"
              >
                ✨ Analyze Bids with AI
              </button>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 p-8 text-center">
          <div className="text-4xl mb-3 animate-pulse">
            🤖
          </div>

          <h4 className="text-lg font-bold text-gray-800">
            AI is analyzing the bids...
          </h4>

          <p className="text-sm text-gray-600 mt-2">
            Comparing price, duration, experience and requirements
          </p>

          <div className="mt-5 w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div className="bg-indigo-600 h-2 rounded-full w-2/3 animate-pulse"></div>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4">
          <p className="font-medium">AI Analysis Failed</p>
          <p className="text-sm mt-1">{error}</p>

          <button
            onClick={analyzeBids}
            className="mt-3 text-sm font-semibold text-red-700 hover:underline"
          >
            Try Again
          </button>
        </div>
      )}

      {analysis && (
        <div className="rounded-2xl border border-indigo-100 overflow-hidden shadow-sm">
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white p-6">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🤖</span>
                  <h4 className="text-xl font-bold">
                    ServiceHub AI Analysis
                  </h4>
                </div>

                <p className="text-indigo-100 text-sm mt-2">
                  AI-powered comparison of available provider bids
                </p>
              </div>

              <button
                onClick={() => setAnalysis(null)}
                className="text-white/80 hover:text-white text-xl"
              >
                ×
              </button>
            </div>
          </div>

          <div className="p-6 bg-white">
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-5">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-green-600">
                    🏆 AI Recommended Provider
                  </p>

                  <h3 className="text-2xl font-bold text-gray-800 mt-1">
                    {analysis.recommended_provider_name}
                  </h3>

                  <p className="text-gray-600 mt-2">
                    {analysis.summary}
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 rounded-full bg-white border-8 border-green-200 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {analysis.match_score}
                      </div>
                      <div className="text-xs text-gray-500">
                        / 100
                      </div>
                    </div>
                  </div>

                  <span className="text-xs font-semibold text-green-700 mt-2">
                    Match Score
                  </span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5 mt-5">
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
                <h4 className="font-bold text-blue-800 mb-3">
                  ✨ Why AI recommends this provider
                </h4>

                <div className="space-y-2">
                  {analysis.strengths?.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 text-sm text-gray-700"
                    >
                      <span className="text-green-600 font-bold">✓</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-100 rounded-xl p-5">
                <h4 className="font-bold text-amber-800 mb-3">
                  ⚠️ Things to consider
                </h4>

                <div className="space-y-2">
                  {analysis.considerations?.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 text-sm text-gray-700"
                    >
                      <span className="text-amber-600 font-bold">•</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {analysis.bid_comparison?.length > 0 && (
              <div className="mt-6">
                <h4 className="text-lg font-bold text-gray-800 mb-4">
                  📊 AI Bid Comparison
                </h4>

                <div className="space-y-3">
                  {analysis.bid_comparison
                    .sort((a, b) => b.score - a.score)
                    .map((bid, index) => (
                      <div
                        key={bid.provider_id}
                        className={`rounded-xl border p-4 ${
                          index === 0
                            ? 'border-green-300 bg-green-50'
                            : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold ${
                                index === 0
                                  ? 'bg-green-600 text-white'
                                  : 'bg-gray-200 text-gray-700'
                              }`}
                            >
                              {index + 1}
                            </div>

                            <div>
                              <p className="font-semibold text-gray-800">
                                {bid.provider_name}
                              </p>

                              <p className="text-xs text-gray-500">
                                {bid.reason}
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-xl font-bold text-indigo-600">
                              {bid.score}
                            </p>

                            <p className="text-xs text-gray-500">
                              Match
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              index === 0
                                ? 'bg-green-500'
                                : 'bg-indigo-500'
                            }`}
                            style={{
                              width: `${Math.min(
                                Math.max(Number(bid.score) || 0, 0),
                                100
                              )}%`
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            <div className="mt-6 bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="text-xs text-gray-500">
                🤖 AI provides recommendations based on the information
                available in the submitted bids. The final provider selection
                remains your decision.
              </p>
            </div>

            <button
              onClick={onClose}
              className="mt-5 w-full bg-gray-800 text-white py-3 rounded-xl font-semibold hover:bg-gray-900 transition-colors"
            >
              Close AI Analysis
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIBidAnalyzer;