import { Link } from "react-router-dom";
import StudentNav from "@/components/StudentNav";
import { useEffect, useState } from "react";

// Comprehensive recommendation system based on student input analysis
function generateRecommendation(formData: any) {
  let report = {
    urgent_alert: "",
    strategy_fix: "",
    quick_win: "",
    personalizedPlan: [] as Array<{ title: string; description: string }>,
    tags: [] as string[],
    riskScore: 0,
    strengthScore: 0,
  };

  // Extract all input data
  const sleepHours = formData.sleepHours;
  const studyLocation = formData.studyLocation;
  const stressLevel = Number(formData.stressLevel || 0);
  const physicalFreq = formData.physicalFreq;
  const delayReason = formData.delayReason;
  const breakActivities = formData.breakActivities || [];
  const hardSubjectIssues = formData.hardSubjectIssues || [];
  const marksCostFactors = formData.marksCostFactors || [];
  const prepMethods = formData.prepMethods || [];
  const sessionLength = formData.sessionLength;
  const productiveTime = formData.productiveTime;
  const subjects = formData.subjects || [];

  // --- FOUNDATION ANALYSIS: Physical & Environmental Base ---
  const foundationIssues = [];
  
  if (sleepHours === "<5" || sleepHours === "5-6") {
    foundationIssues.push("insufficient_sleep");
    report.riskScore += 30;
    report.tags.push("⚠️ Risk: Sleep Deprived");
  } else if (sleepHours === "7-8" || sleepHours === ">8") {
    report.strengthScore += 20;
    report.tags.push("✅ Strength: Good Sleep");
  }

  if (studyLocation === "On my bed") {
    foundationIssues.push("poor_location");
    report.riskScore += 15;
    report.tags.push("⚠️ Risk: Poor Study Space");
  } else if (studyLocation === "Library" || studyLocation === "Cafe") {
    report.strengthScore += 15;
  }

  if (stressLevel >= 8) {
    foundationIssues.push("high_stress");
    report.riskScore += 25;
    report.tags.push("🔴 Critical: High Stress");
  } else if (stressLevel >= 6) {
    report.tags.push("⚠️ Risk: Moderate Stress");
    report.riskScore += 10;
  } else if (stressLevel <= 4) {
    report.strengthScore += 15;
    report.tags.push("✅ Strength: Low Stress");
  }

  if (physicalFreq === "rarely" || physicalFreq === "never") {
    foundationIssues.push("low_activity");
    report.riskScore += 10;
    report.tags.push("⚠️ Health: Low Activity");
  } else if (physicalFreq === "daily" || physicalFreq === "4-5 times a week") {
    report.strengthScore += 15;
  }

  // Generate urgent alert based on foundation issues
  if (foundationIssues.includes("high_stress")) {
    report.urgent_alert = "🔴 CRITICAL: Your stress level is in the danger zone. A stressed brain cannot learn effectively. Immediate action: Take a full evening off today—no screens, no studying. Go for a walk, meditate, or sleep. Your wellbeing comes first.";
  } else if (foundationIssues.includes("insufficient_sleep")) {
    report.urgent_alert = "⚠️ URGENT: Your brain is erasing your study efforts because you're not sleeping enough. Sleep is where memory consolidation happens. Target: 7-8 hours tonight. This single change can boost your performance by 20-30%.";
  } else if (foundationIssues.includes("poor_location")) {
    report.urgent_alert = "📍 LOCATION ISSUE: Studying in bed signals your brain that it's time to sleep. This kills focus and creates insomnia. Move to a table, library, or even the floor TODAY. This change alone can dramatically improve focus.";
  } else if (foundationIssues.length > 0) {
    report.urgent_alert = "✅ Foundation looks reasonable. Let's optimize your study strategy for maximum results.";
  } else {
    report.urgent_alert = "✅ GREAT! Your foundation is solid. Sleep, location, and stress are well-managed. Now let's level up your study approach.";
  }

  // --- LEARNING STRATEGY ANALYSIS ---
  const passive_methods = ["Re-reading textbook chapters", "Highlighting notes", "Watching video tutorials"];
  const active_methods = ["Solving practice problems / past papers", "Flashcards / Spaced Repetition", "Teaching the concept to someone else"];

  const usesActive = prepMethods.some((r: string) => active_methods.includes(r));
  const usesPassive = prepMethods.some((r: string) => passive_methods.includes(r));

  if (usesActive && !usesPassive) {
    report.strengthScore += 25;
    report.tags.push("💡 Strength: Active Learner");
    report.strategy_fix = "Excellent news! You're already using high-impact active learning methods. Keep solving problems and practicing. To push further: try teaching complex concepts to a friend to deepen understanding.";
  } else if (!usesActive && usesPassive) {
    report.riskScore += 20;
    report.tags.push("⚠️ Issue: Passive Learning Only");
    report.strategy_fix = "⚡ EFFICIENCY LEAK DETECTED: You're using only passive methods (reading/highlighting). This feels productive but has 5-10% retention. **Immediate Fix:** Stop reading. Spend 80% of your time solving practice problems instead. Use notes only when stuck.";
  } else if (usesActive && usesPassive) {
    report.strengthScore += 10;
    report.strategy_fix = "Good balance of methods! You mix passive and active learning. To optimize: spend 70% time on active problems/flashcards and only 30% on reading/videos when needed.";
  } else {
    report.strategy_fix = "You haven't selected specific study methods. We recommend: 70% Active (problems + flashcards) and 30% Passive (reading when stuck).";
  }

  // Hard subject-specific recommendations
  if (hardSubjectIssues.length > 0) {
    if (hardSubjectIssues.includes("Complex math/formulas")) {
      report.personalizedPlan.push({
        title: "Math & Formula Strategy",
        description: "Stop reading textbook derivations. Solve past exam problems first. When stuck on formulas, then look them up. Your brain learns formulas through usage, not reading."
      });
    }
    if (hardSubjectIssues.includes("Too much theory/memorization")) {
      report.personalizedPlan.push({
        title: "Theory & Memorization Strategy",
        description: "Use Spaced Repetition (Anki app): Study flashcards for 15 mins daily instead of 3-hour cramming sessions. Your brain consolidates theory during sleep between sessions."
      });
    }
    if (hardSubjectIssues.includes("Too many topics/concepts")) {
      report.personalizedPlan.push({
        title: "Conceptual Overload Strategy",
        description: "Create a concept map: Write the main topic in the center, then draw connections to subtopics. This forces your brain to organize information logically instead of memorizing lists."
      });
    }
  }

  // --- PERFORMANCE OPTIMIZATION ---
  if (marksCostFactors.length > 0) {
    if (marksCostFactors.includes("I run out of time")) {
      report.personalizedPlan.push({
        title: "Speed Training",
        description: "Set a timer for 10% less time than you think you need. Force yourself to work faster. Do 5 timed practice sets weekly. Speed comes from familiarity and practice, not panic."
      });
      report.riskScore += 15;
    }
    if (marksCostFactors.includes("I make silly calculation/reading errors")) {
      report.personalizedPlan.push({
        title: "Error Prevention",
        description: "In exams, finish 10 minutes early specifically to re-read questions and check signs (+/-), units, and decimal places. You're losing easy marks—this is fixable immediately."
      });
      report.riskScore += 5;
    }
    if (marksCostFactors.includes("I blank out / forget everything in exam")) {
      report.personalizedPlan.push({
        title: "Exam Anxiety Management",
        description: "Practice deep breathing (4-7-8 technique) before exams. Simulate exam conditions in your practice sessions. Confidence comes from repeated success, not more studying."
      });
      report.riskScore += 15;
    }
  }

  // --- MOTIVATION & PROCRASTINATION HANDLING ---
  if (delayReason === "Fear") {
    report.quick_win = "🎯 Quick Win: Don't think about the whole chapter—just commit to 5 minutes of study. Fear is strongest before starting. Once you begin, it usually vanishes. Start now with just 5 mins.";
    report.personalizedPlan.push({
      title: "Fear Management",
      description: "Break topics into smaller chunks. Study one sub-topic per session instead of whole chapters. Success breeds confidence."
    });
  } else if (delayReason === "Boredom") {
    report.quick_win = "🎯 Quick Win: Use Pomodoro method (25m focused work + 5m reward). Challenge yourself to finish faster than last time. Make it a game.";
    report.personalizedPlan.push({
      title: "Boredom Antidote",
      description: "Add gamification: time yourself, compete with friends, or reward yourself with each completed task. Boredom is a motivation issue, not an ability issue."
    });
  } else if (delayReason === "Distraction") {
    report.quick_win = "🎯 Quick Win: Phone in another room, website blocker enabled, one task at a time. Distraction = choice to not focus. Make focusing the only option.";
    report.personalizedPlan.push({
      title: "Distraction Elimination",
      description: "Physical barriers work: phone in another room, close all tabs except study materials, tell a friend you'll text when done."
    });
  } else if (delayReason === "Procrastination") {
    report.quick_win = "🎯 Quick Win: Use the 2-minute rule. If a task takes < 2 mins, do it now. For bigger tasks, just start with 2 minutes. Momentum builds from starting.";
    report.personalizedPlan.push({
      title: "Procrastination Killer",
      description: "Start with smallest version of task. Instead of 'study algebra', do '1 algebra problem'. Completion of mini-tasks beats planning."
    });
  } else {
    report.quick_win = "🎯 Quick Win: Set a 25-minute timer and commit to focused work. No breaks until timer rings. Push for consistent daily sessions.";
  }

  // Break activities analysis
  if (breakActivities.includes("Scroll social media / Phone")) {
    report.riskScore += 5;
    report.personalizedPlan.push({
      title: "Smart Break Strategy",
      description: "Scrolling prevents brain recovery. Instead: stretch, grab water, stare outside, or chat with someone. 'Low-stimulation' breaks let your brain consolidate learning."
    });
  }

  // Session length analysis
  if (sessionLength === ">3") {
    report.riskScore += 15;
    report.tags.push("⚠️ Risk: Burnout Potential");
    report.personalizedPlan.push({
      title: "Session Management",
      description: "Studies show productivity drops after 45-60 mins. Break into: 45 min study + 10 min break (repeat 3-4 times) = 3.5 hours, not one long session. Quality > Quantity."
    });
  } else if (sessionLength === "45-60 mins" || sessionLength === "30-45 mins") {
    report.strengthScore += 10;
  }

  // Subject analysis for targeted recommendations
  const veryHardSubjects = subjects.filter((s: any) => s.difficulty === "Very Hard");
  const easySubjects = subjects.filter((s: any) => s.difficulty === "Easy");

  if (veryHardSubjects.length > 0) {
    report.personalizedPlan.push({
      title: `Focus Area: ${veryHardSubjects[0]?.name || "Difficult Subject"}`,
      description: `This is your growth opportunity. Allocate 40% of study time here. Start with fundamentals (Khan Academy), then practice problems. Mastery takes focused, consistent effort over weeks, not days.`
    });
  }

  if (easySubjects.length > 0) {
    report.personalizedPlan.push({
      title: `Strength Area: ${easySubjects[0]?.name || "Strong Subject"}`,
      description: `You're strong here. Use this as confidence-builder in your schedule. Maintain with light weekly review. Focus more energy on the challenging subjects.`
    });
  }

  // Time awareness
  if (productiveTime) {
    report.personalizedPlan.push({
      title: "Peak Performance Timing",
      description: `Your most productive time is ${productiveTime}. Schedule your hardest subjects and focused work during this window. Use off-peak times for lighter review or breaks.`
    });
  }

  return report;
}

export default function AIRecommendations() {
  const [profileSurvey, setProfileSurvey] = useState<any>(null);
  const [recommendationReport, setRecommendationReport] = useState<{
    urgent_alert: string;
    strategy_fix: string;
    quick_win: string;
    personalizedPlan: Array<{ title: string; description: string }>;
    tags: string[];
    riskScore: number;
    strengthScore: number;
  } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("studentProfile");
      const profile = raw ? JSON.parse(raw) : null;
      const survey = profile?.survey || null;
      setProfileSurvey(survey);
      if (survey) {
        setRecommendationReport(generateRecommendation(survey));
      }
    } catch (err) {
      console.error("Failed to read studentProfile", err);
      setProfileSurvey(null);
      setRecommendationReport(null);
    }
  }, []);

  const renderTags = (tags: string[]) => {
    return tags.map((tag, index) => (
      <span key={index} className="inline-flex items-center rounded-md bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 mr-2 mb-2">
        {tag}
      </span>
    ));
  };

  const getHealthColor = (riskScore: number, strengthScore: number) => {
    const netScore = strengthScore - riskScore;
    if (netScore >= 20) return "bg-green-50 border-green-200";
    if (netScore >= 0) return "bg-blue-50 border-blue-200";
    if (netScore >= -20) return "bg-yellow-50 border-yellow-200";
    return "bg-red-50 border-red-200";
  };

  const getHealthLabel = (riskScore: number, strengthScore: number) => {
    const netScore = strengthScore - riskScore;
    if (netScore >= 20) return "Excellent";
    if (netScore >= 0) return "Good";
    if (netScore >= -20) return "Fair";
    return "Needs Attention";
  };

  return (
    <div className="min-h-screen bg-background">
      <StudentNav />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Personalized Study Recommendations</h1>
          <p className="text-sm text-muted-foreground">Based on your study habits and profile — using the "Hierarchy of Student Needs" method.</p>
        </div>

        {!profileSurvey ? (
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold mb-2">No survey data found</h2>
            <p className="text-sm text-muted-foreground mb-4">Complete your study snapshot first to get tailored advice.</p>
            <div className="flex gap-3">
              <Link to="/student-details" className="px-4 py-2 bg-primary text-white rounded">Fill Survey</Link>
              <Link to="/student-dashboard" className="px-4 py-2 border border-border rounded">Back</Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Health Score Card */}
            {recommendationReport && (
              <div className={`rounded-xl border-2 p-6 ${getHealthColor(recommendationReport.riskScore, recommendationReport.strengthScore)}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold mb-2">Overall Health Score</h3>
                    <p className="text-sm mb-3">Status: <span className="font-semibold">{getHealthLabel(recommendationReport.riskScore, recommendationReport.strengthScore)}</span></p>
                  </div>
                  <div className="text-right">
                    <div className="flex gap-4">
                      <div>
                        <div className="text-2xl font-bold text-green-600">+{recommendationReport.strengthScore}</div>
                        <div className="text-xs text-gray-600">Strengths</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-red-600">-{recommendationReport.riskScore}</div>
                        <div className="text-xs text-gray-600">Risks</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Analysis Tags */}
            <div className="bg-white rounded-xl border border-border p-6">
              <h3 className="font-bold mb-3 text-lg">📊 Analysis Tags:</h3>
              <div className="flex flex-wrap">
                {recommendationReport?.tags && renderTags(recommendationReport.tags)}
              </div>
            </div>

            {/* Action Plan */}
            <div className="bg-white rounded-xl border border-border p-6">
              <h3 className="font-bold mb-4 text-xl">🎯 Your Personalized Action Plan:</h3>
              <div className="space-y-4">
                <div className="border-l-4 border-red-500 pl-4">
                  <h4 className="font-semibold text-red-900 mb-1">1. Fix This First (Foundation):</h4>
                  <p className="text-sm text-gray-700">{recommendationReport?.urgent_alert || ""}</p>
                </div>
                
                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold text-blue-900 mb-1">2. Your Study Strategy Upgrade:</h4>
                  <p className="text-sm text-gray-700">{recommendationReport?.strategy_fix || ""}</p>
                </div>
                
                <div className="border-l-4 border-green-500 pl-4">
                  <h4 className="font-semibold text-green-900 mb-1">3. Quick Win for Today:</h4>
                  <p className="text-sm text-gray-700">{recommendationReport?.quick_win || ""}</p>
                </div>
              </div>
            </div>

            {/* Personalized Plan Cards */}
            {recommendationReport?.personalizedPlan && recommendationReport.personalizedPlan.length > 0 && (
              <div className="bg-white rounded-xl border border-border p-6">
                <h3 className="font-bold mb-4 text-xl">📋 Detailed Personalized Plan:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recommendationReport.personalizedPlan.map((item, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <h4 className="font-semibold text-foreground mb-2">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Link to="/schedule-habits" className="flex-1 px-4 py-3 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-all">
                📅 View/Update Schedule
              </Link>
              <Link to="/student-analysis" className="flex-1 px-4 py-3 border border-border rounded-lg font-semibold hover:bg-gray-50 transition-all">
                📊 See Detailed Analysis
              </Link>
            </div>

            <div className="flex gap-3">
              <Link to="/feedback" className="flex-1 px-4 py-3 border border-border rounded-lg font-semibold hover:bg-gray-50 transition-all">
                💬 Share Feedback
              </Link>
              <Link to="/student-dashboard" className="flex-1 px-4 py-3 border border-border rounded-lg font-semibold hover:bg-gray-50 transition-all">
                ← Back to Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
