import React, { useState } from "react";
import axios from "axios";
import RatingStars from "./RatingStars";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function WriteReview({
  open,
  onClose,
  jobId,
  providerId,
  onSuccess
}) {

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const submitReview = async () => {

    if (!title.trim()) {
      alert("Enter review title");
      return;
    }

    if (!comment.trim()) {
      alert("Enter review");
      return;
    }

    try {

      setLoading(true);

      await axios.post(`${API}/reviews`, {
        job_id: jobId,
        provider_id: providerId,
        rating,
        title,
        comment
      });

      setRating(5);
      setTitle("");
      setComment("");

      if (onSuccess) {
        onSuccess();
      }

      onClose();

    } catch (err) {

      alert(
        err.response?.data?.detail ||
        "Unable to submit review"
      );

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50">

      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8">

        <h2 className="text-2xl font-bold text-center mb-6">
          Rate Your Experience
        </h2>

        <div className="flex justify-center mb-6">

          <RatingStars
            editable={true}
            value={rating}
            onChange={setRating}
          />

        </div>

        <input
          value={title}
          onChange={(e)=>setTitle(e.target.value)}
          placeholder="Review Title"
          className="w-full border rounded-xl p-3 mb-4 outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <textarea
          rows={5}
          value={comment}
          onChange={(e)=>setComment(e.target.value)}
          placeholder="Tell others about your experience..."
          className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />

        <div className="text-right mt-1 text-gray-500 text-sm">

          {comment.length}/300

        </div>

        <div className="flex gap-4 mt-8">

          <button
            onClick={onClose}
            className="flex-1 border rounded-xl py-3 font-semibold hover:bg-gray-100 transition"
          >
            Cancel
          </button>

          <button
            disabled={loading}
            onClick={submitReview}
            className="flex-1 bg-indigo-600 text-white rounded-xl py-3 font-semibold hover:bg-indigo-700 transition"
          >
            {loading ? "Submitting..." : "Submit Review"}
          </button>

        </div>

      </div>

    </div>

  );

}

export default WriteReview;