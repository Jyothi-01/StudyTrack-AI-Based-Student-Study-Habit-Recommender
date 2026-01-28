import { useState } from "react";
import { Link } from "react-router-dom";
import StudentNav from "@/components/StudentNav";

export default function FeedbackRating() {
  const [rating, setRating] = useState<number>(0);
  const [hover, setHover] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function submitFeedback() {
    const entry = { rating, comment, date: new Date().toISOString() };
    try {
      const raw = localStorage.getItem("feedbackRatings");
      const arr = raw ? JSON.parse(raw) : [];
      arr.push(entry);
      localStorage.setItem("feedbackRatings", JSON.stringify(arr));
      setSubmitted(true);
    } catch (e) {
      console.error("Failed to save feedback", e);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <StudentNav />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl border border-border p-8">
          <h1 className="text-2xl font-bold text-foreground mb-4">Rate the Website</h1>
          <p className="text-sm text-muted-foreground mb-6">Tell us how we're doing — your feedback helps improve the platform.</p>

          <div className="mb-6">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setRating(i)}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(0)}
                  className={`text-3xl transition-colors ${i <= (hover || rating) ? "text-amber-400" : "text-gray-300"}`}
                  aria-label={`${i} star`}
                >
                  ★
                </button>
              ))}
              <div className="text-sm text-muted-foreground ml-4">{rating ? `${rating} / 5` : "No rating"}</div>
            </div>
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Optional: share what you liked or what we can improve"
            className="w-full border border-border rounded-md p-3 mb-4 min-h-[100px] text-sm"
          />

          {!submitted ? (
            <div className="flex gap-3">
              <button
                onClick={submitFeedback}
                className="px-4 py-2 bg-primary text-white rounded-md font-semibold hover:opacity-90 transition"
              >
                Submit Feedback
              </button>
              <Link to="/feedback" className="px-4 py-2 border border-border rounded-md text-sm text-foreground">
                Back to Feedback
              </Link>
            </div>
          ) : (
            <div className="p-4 bg-green-50 rounded-md">
              <div className="text-green-700 font-semibold">Thank you — your feedback has been recorded.</div>
              <div className="mt-3">
                <Link to="/student-dashboard" className="text-primary font-semibold">Return to Dashboard</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
