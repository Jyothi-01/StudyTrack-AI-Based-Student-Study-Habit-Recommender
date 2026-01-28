import { useState } from "react";
import StudentNav from "@/components/StudentNav";
import { Link } from "react-router-dom";

export default function StressCheckup() {
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [submitted, setSubmitted] = useState(false);
  const [stressLevel, setStressLevel] = useState(0);

  const questions = [
    "How would you rate your overall stress level lately?",
    "How often do you feel overwhelmed by your workload?",
    "How satisfied are you with your current academic progress?",
    "How well do you handle setbacks or failures?",
    "How often do you get adequate sleep (7-8 hours)?",
    "How much do you exercise or engage in physical activity?",
    "How would you rate your ability to focus on studies?",
    "How often do you take breaks during study sessions?",
    "How much do you struggle with time management?",
    "How would you rate your mental wellbeing?",
  ];

  const handleAnswer = (questionIdx: number, score: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionIdx]: score,
    }));
  };

  const handleSubmit = () => {
    const totalScore = Object.values(answers).reduce((a, b) => a + b, 0);
    const averageScore = totalScore / questions.length;
    const calculatedStressLevel = Math.round(averageScore);
    setStressLevel(calculatedStressLevel);
    setSubmitted(true);
    
    // Save stress checkup data to localStorage
    const stressCheckupData = {
      stressLevel: calculatedStressLevel,
      answers: answers,
      answers_detail: questions.map((question, idx) => ({
        question,
        answer: answers[idx]
      })),
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem("stressCheckupData", JSON.stringify(stressCheckupData));
  };

  const getStressCategory = () => {
    if (stressLevel >= 8) return { level: "High Stress", color: "text-red-600", bg: "bg-red-50" };
    if (stressLevel >= 6) return { level: "Moderate Stress", color: "text-orange-600", bg: "bg-orange-50" };
    if (stressLevel >= 4) return { level: "Mild Stress", color: "text-yellow-600", bg: "bg-yellow-50" };
    return { level: "Low Stress", color: "text-green-600", bg: "bg-green-50" };
  };

  const wellnessTips = [
    {
      icon: "🧘",
      title: "Mindfulness & Meditation",
      description: "Practice daily meditation for 10-15 minutes to reduce stress",
      activities: ["Guided meditation apps", "Deep breathing exercises", "Yoga"],
    },
    {
      icon: "🏃",
      title: "Physical Activity",
      description: "Regular exercise improves mood and reduces anxiety",
      activities: ["30 minutes of cardio", "Strength training", "Sports/games"],
    },
    {
      icon: "🍎",
      title: "Nutrition & Hydration",
      description: "Healthy eating habits support better mental health",
      activities: ["Balanced diet", "Limit caffeine", "Stay hydrated"],
    },
    {
      icon: "😴",
      title: "Quality Sleep",
      description: "Consistent sleep schedule is crucial for mental wellness",
      activities: ["7-8 hours nightly", "Fixed bedtime", "Avoid screens before bed"],
    },
    {
      icon: "👥",
      title: "Social Connection",
      description: "Spend time with friends and family for emotional support",
      activities: ["Regular hangouts", "Group activities", "Talk to friends"],
    },
    {
      icon: "🎨",
      title: "Hobbies & Creative Expression",
      description: "Engage in activities you enjoy for stress relief",
      activities: ["Art/music", "Reading", "Gaming/sports"],
    },
  ];

  const category = getStressCategory();

  return (
    <div className="min-h-screen bg-background">
      <StudentNav />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-3">Wellness Checkup</h1>
          <p className="text-lg text-muted-foreground">
            Take this assessment to understand your current stress levels and receive personalized wellness recommendations
          </p>
        </div>

        {!submitted ? (
          <div className="bg-white rounded-xl border border-border p-8">
            <h2 className="text-2xl font-bold text-foreground mb-8">Stress Assessment Questionnaire</h2>
            <p className="text-muted-foreground mb-8">
              Rate each statement on a scale of 1-10, where 1 is "Strongly Disagree" and 10 is "Strongly Agree"
            </p>

            <div className="space-y-8">
              {questions.map((question, idx) => (
                <div key={idx} className="border-b border-border pb-8">
                  <div className="flex justify-between items-start mb-4">
                    <label className="text-base font-medium text-foreground">{question}</label>
                    <span className="text-sm text-muted-foreground ml-4">
                      {answers[idx] ? `${answers[idx]}/10` : "—"}
                    </span>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((score) => (
                      <button
                        key={score}
                        onClick={() => handleAnswer(idx, score)}
                        className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                          answers[idx] === score
                            ? "bg-primary text-white scale-110"
                            : "bg-muted text-muted-foreground hover:bg-primary/20"
                        }`}
                      >
                        {score}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleSubmit}
              disabled={Object.keys(answers).length < questions.length}
              className="w-full mt-8 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Get My Wellness Report
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Results Summary */}
            <div className={`${category.bg} rounded-xl p-8 border-2 border-current`}>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div>
                  <h2 className={`text-3xl font-bold ${category.color} mb-2`}>
                    {category.level}
                  </h2>
                  <p className="text-muted-foreground text-lg">
                    Your current stress assessment score
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <div className="w-24 h-24 rounded-full border-4 border-current flex items-center justify-center bg-white">
                    <div className={`text-center ${category.color}`}>
                      <div className="text-3xl font-bold">{stressLevel}</div>
                      <div className="text-xs font-semibold">/10</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interpretation */}
              <div className="mt-6 text-sm">
                {stressLevel >= 8 && (
                  <p>
                    Your stress levels are high. Consider reaching out to a counselor or mental health professional. Implement relaxation techniques immediately.
                  </p>
                )}
                {stressLevel >= 6 && stressLevel < 8 && (
                  <p>
                    You're experiencing moderate stress. Focus on implementing wellness habits and time management techniques. Consider speaking with an advisor.
                  </p>
                )}
                {stressLevel >= 4 && stressLevel < 6 && (
                  <p>
                    You're managing well overall, but there's room for improvement. Maintaining your wellness habits will help keep stress in check.
                  </p>
                )}
                {stressLevel < 4 && (
                  <p>
                    Excellent! Your stress levels are low and you're managing well. Keep up your current wellness practices.
                  </p>
                )}
              </div>
            </div>

            {/* Wellness Recommendations */}
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-6">Personalized Wellness Recommendations</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wellnessTips.map((tip, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-xl border border-border p-6 hover:shadow-lg transition-all"
                  >
                    <div className="text-4xl mb-3">{tip.icon}</div>
                    <h4 className="text-lg font-bold text-foreground mb-2">{tip.title}</h4>
                    <p className="text-sm text-muted-foreground mb-4">{tip.description}</p>
                    <div className="space-y-2">
                      {tip.activities.map((activity, actIdx) => (
                        <div key={actIdx} className="flex gap-2 text-sm">
                          <span className="text-primary font-bold">→</span>
                          <span className="text-muted-foreground">{activity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Daily Wellness Routine */}
            <div className="bg-primary-light rounded-xl p-8">
              <h3 className="text-xl font-bold text-foreground mb-6">Suggested Daily Routine</h3>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="text-2xl">🌅</div>
                  <div>
                    <div className="font-bold text-foreground">Morning (6-8 AM)</div>
                    <p className="text-sm text-muted-foreground">Light exercise or stretching, healthy breakfast, set daily goals</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="text-2xl">☀️</div>
                  <div>
                    <div className="font-bold text-foreground">Midday (12-2 PM)</div>
                    <p className="text-sm text-muted-foreground">Healthy lunch, short walk, mental break from studies</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="text-2xl">🎯</div>
                  <div>
                    <div className="font-bold text-foreground">Afternoon (2-5 PM)</div>
                    <p className="text-sm text-muted-foreground">Focused study sessions with short breaks, hydration</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="text-2xl">🌙</div>
                  <div>
                    <div className="font-bold text-foreground">Evening (6-10 PM)</div>
                    <p className="text-sm text-muted-foreground">Light activity or hobby, no screen time 1 hour before bed, consistent sleep</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 flex-col sm:flex-row">
              <Link
                to="/student-analysis"
                className="flex-1 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg transition-all text-center"
              >
                View Your Analytics
              </Link>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setAnswers({});
                }}
                className="flex-1 py-3 border border-border text-foreground font-semibold rounded-lg hover:bg-muted transition-all"
              >
                Retake Assessment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
