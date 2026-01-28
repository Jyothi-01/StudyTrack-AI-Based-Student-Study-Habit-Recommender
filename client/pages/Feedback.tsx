import { useEffect, useState } from "react";
import StudentNav from "@/components/StudentNav";
import { Link } from "react-router-dom";

type SubjectRow = { name: string; score: string; difficulty: "Easy" | "Manageable" | "Hard" | "Very Hard" };

// Map difficulty levels to progress percentages
const getProgressFromDifficulty = (difficulty: string): number => {
  switch (difficulty) {
    case "Easy":
      return 90;
    case "Manageable":
      return 70;
    case "Hard":
      return 40;
    case "Very Hard":
      return 20;
    default:
      return 50;
  }
};

// Get color for difficulty badge
const getDifficultyColor = (difficulty: string): string => {
  switch (difficulty) {
    case "Easy":
      return "bg-green-100 text-green-700 border-green-300";
    case "Manageable":
      return "bg-blue-100 text-blue-700 border-blue-300";
    case "Hard":
      return "bg-orange-100 text-orange-700 border-orange-300";
    case "Very Hard":
      return "bg-red-200 text-red-800 border-red-400";
    default:
      return "bg-gray-100 text-gray-700 border-gray-300";
  }
};

// Capitalize first letter of each word
const capitalizeWords = (str: string): string => {
  return str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

// Generate practice suggestions based on subject name
const getPracticeSuggestion = (subjectName: string, difficulty: string): string => {
  const lowerName = subjectName.toLowerCase();
  
  if (lowerName.includes("coding") || lowerName.includes("programming") || lowerName.includes("dsa")) {
    return difficulty === "Very Hard" || difficulty === "Hard" 
      ? "Start with basics: 1 easy problem daily" 
      : "1 problem daily on LeetCode";
  }
  if (lowerName.includes("math") || lowerName.includes("aptitude")) {
    return "30 mins practice twice a week";
  }
  if (lowerName.includes("project") || lowerName.includes("development")) {
    return "Build 2 major projects for your resume";
  }
  if (lowerName.includes("speaking") || lowerName.includes("communication")) {
    return "Mock interviews with friends";
  }
  
  // Default suggestions based on difficulty
  if (difficulty === "Very Hard" || difficulty === "Hard") {
    return "Focus on fundamentals: 30 mins daily practice";
  }
  return "Regular practice sessions: 2-3 times per week";
};

function StrengthRow({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between items-center">
        <div className="text-foreground">{label}</div>
        <div className="text-sm font-bold text-foreground">{value}%</div>
      </div>
      <div className="h-2 bg-slate-100 rounded-full mt-2 overflow-hidden">
        <div className="h-2 bg-blue-600" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function GrowthRow({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between items-center">
        <div className="text-foreground">{label}</div>
        <div className="text-sm font-bold text-foreground">Growth potential: +{value}%</div>
      </div>
      <div className="h-3 bg-slate-100 rounded-full mt-3 overflow-hidden">
        <div className="h-3 bg-amber-400" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export default function Feedback() {
  const [reviewSections, setReviewSections] = useState<Array<{
    area: string;
    keyFocus: string;
    practice: string;
    progress: number;
  }>>([]);
  const [strengths, setStrengths] = useState<Array<{ label: string; value: number }>>([]);
  const [growthAreas, setGrowthAreas] = useState<Array<{ label: string; value: number }>>([]);
  const [quickTips, setQuickTips] = useState<string[]>([]);
  const [studentFeedback, setStudentFeedback] = useState("");
  const [feedbackCategory, setFeedbackCategory] = useState("general");
  const [feedbackHistory, setFeedbackHistory] = useState<Array<{
    id: string;
    category: string;
    feedback: string;
    response: string;
    date: string;
  }>>([]);
  const [showResponse, setShowResponse] = useState(false);
  const [generatedResponse, setGeneratedResponse] = useState("");
  const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | null>(null);
  const [improvementInput, setImprovementInput] = useState("");
  const [showImprovementForm, setShowImprovementForm] = useState(false);

  // Function to generate improvement analysis
  const generateImprovementAnalysis = (originalFeedback: string, improvementText: string, originalResponse: string): string => {
    const lowerImprovement = improvementText.toLowerCase();
    const lowerOriginal = originalFeedback.toLowerCase();
    
    let analysis = "";
    
    // Check for positive improvement indicators
    const positiveIndicators = ["improved", "better", "easier", "understanding", "progress", "helped", "working", "consistent", "completed", "mastered"];
    const negativeIndicators = ["still struggling", "no change", "harder", "confused", "didn't help", "still difficult"];
    
    const hasPositive = positiveIndicators.some(indicator => lowerImprovement.includes(indicator));
    const hasNegative = negativeIndicators.some(indicator => lowerImprovement.includes(indicator));
    
    if (hasPositive && !hasNegative) {
      analysis = "🎉 **Great Progress!** We're thrilled to see your improvement! ";
      analysis += "Your consistent effort and willingness to act on feedback shows strong commitment. ";
      analysis += "Keep maintaining the strategies that worked for you and continue building on this momentum. ";
      analysis += "Remember, sustained progress comes from consistent practice and adaptation.";
    } else if (hasNegative && !hasPositive) {
      analysis = "📊 **Adjustment Needed** - It seems the initial approach isn't fully working yet. This is completely normal! ";
      analysis += "Learning is non-linear, and sometimes strategies need tweaking. ";
      analysis += "Let's try a different approach: break the goal into even smaller steps, or try an alternative method. ";
      analysis += "Consider scheduling a review in a few days to assess the new strategy. Persistence is key!";
    } else if (hasPositive && hasNegative) {
      analysis = "📈 **Mixed Progress** - You're showing improvement in some areas while facing challenges in others. ";
      analysis += "This is a realistic learning journey! Focus your energy on the areas showing progress, ";
      analysis += "and take a different approach to the still-difficult areas. ";
      analysis += "Consider mixing strategies: combine what's working with new techniques to address the harder parts.";
    } else {
      analysis = "💭 **Keep Going!** Thank you for the update. ";
      analysis += "Continue applying the suggested strategies and track your progress over the next week or two. ";
      analysis += "Small improvements compound over time into significant results. ";
      analysis += "Feel free to share updates and adjust your approach as needed.";
    }
    
    return analysis;
  };

  // Handle follow-up submission
  const handleSubmitImprovement = (feedbackId: string) => {
    if (!improvementInput.trim()) {
      alert("Please share your progress or current status.");
      return;
    }

    const feedbackEntry = feedbackHistory.find(entry => entry.id === feedbackId);
    if (!feedbackEntry) return;

    const improvementAnalysis = generateImprovementAnalysis(
      feedbackEntry.feedback,
      improvementInput,
      feedbackEntry.response
    );

    // Update the feedback entry with improvement data
    const updatedHistory = feedbackHistory.map(entry => {
      if (entry.id === feedbackId) {
        return {
          ...entry,
          followUp: improvementInput,
          improvementAnalysis: improvementAnalysis,
          lastUpdated: new Date().toLocaleString(),
        };
      }
      return entry;
    });

    setFeedbackHistory(updatedHistory);
    localStorage.setItem("studentFeedbackHistory", JSON.stringify(updatedHistory));
    
    setImprovementInput("");
    setShowImprovementForm(false);
    setSelectedFeedbackId(null);
  };

  // Function to analyze schedule data
  const analyzeScheduleMetrics = (): { totalSessions: number; completedSessions: number; completionRate: number; daysActive: number; consistency: string } => {
    try {
      const roleSchedules = JSON.parse(localStorage.getItem("roleSchedules") || "{}");
      let totalSessions = 0;
      let completedSessions = 0;
      const daysWithSessions = new Set<string>();

      Object.values(roleSchedules).forEach((weekArr: any) => {
        if (!Array.isArray(weekArr)) return;
        weekArr.forEach((day: any) => {
          if (day?.day) daysWithSessions.add(day.day);
          (day.sessions || []).forEach((s: any) => {
            totalSessions += 1;
            if (s.completed) completedSessions += 1;
          });
        });
      });

      const completionRate = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
      const consistency = 
        completionRate >= 80 ? "excellent" :
        completionRate >= 60 ? "good" :
        completionRate >= 40 ? "fair" :
        "needs improvement";

      return {
        totalSessions,
        completedSessions,
        completionRate,
        daysActive: daysWithSessions.size,
        consistency
      };
    } catch (e) {
      return { totalSessions: 0, completedSessions: 0, completionRate: 0, daysActive: 0, consistency: "unknown" };
    }
  };

  // Function to generate personalized feedback response
  const generateFeedbackResponse = (category: string, feedback: string, profile: any): string => {
    const survey = profile?.survey || profile;
    const scheduleMetrics = analyzeScheduleMetrics();
    
    let response = "";
    const lowerFeedback = feedback.toLowerCase();

    // Build schedule-aware context
    let scheduleContext = "";
    if (scheduleMetrics.totalSessions > 0) {
      scheduleContext = `Based on your schedule, you've completed ${scheduleMetrics.completedSessions}/${scheduleMetrics.totalSessions} sessions (${scheduleMetrics.completionRate}% completion rate). Your consistency level is ${scheduleMetrics.consistency}.`;
    }

    switch(category) {
      case "difficulty":
        if (lowerFeedback.includes("hard") || lowerFeedback.includes("difficult")) {
          response = "It's great that you're recognizing difficult areas! Break down the topic into smaller chunks and focus on understanding fundamentals first. ";
          if (scheduleMetrics.completionRate < 60) {
            response += "I notice your schedule completion is lower than ideal—try scheduling shorter, focused sessions (15-20 mins) on difficult topics to build momentum.";
          } else if (scheduleMetrics.completionRate >= 80) {
            response += "Your strong schedule consistency is working in your favor! Keep maintaining your routine while tackling difficult concepts.";
          }
          response += " Consistent practice over time is more effective than cramming.";
        } else if (lowerFeedback.includes("easy")) {
          response = "Excellent! You're mastering this area. ";
          if (scheduleMetrics.completionRate >= 80) {
            response += "Your commitment to the schedule is clearly paying off! ";
          }
          response += "Once confident, try teaching it to others or working on advanced problems to deepen your expertise.";
        } else {
          response = "Thanks for sharing. Consider identifying the specific concepts causing confusion and focus on those areas with targeted practice sessions. ";
          if (scheduleMetrics.completionRate < 50) {
            response += "Adding more consistent study sessions to your schedule would help significantly.";
          }
        }
        break;

      case "time":
        if (lowerFeedback.includes("busy") || lowerFeedback.includes("no time") || lowerFeedback.includes("manage")) {
          response = "Time management is key to your success. Try blocking out specific 45-minute study slots and prioritizing the most challenging subjects first when your mind is fresh. Use the Pomodoro technique: 25 mins focus + 5 mins break. ";
          if (scheduleMetrics.totalSessions > 0) {
            response += `Your schedule shows you're tracking ${scheduleMetrics.totalSessions} sessions with ${scheduleMetrics.completionRate}% completion. Try reducing session length to 25-30 mins if completion is low, or sticking to your current 45-min blocks if they work.`;
          }
        } else if (lowerFeedback.includes("procrastinate")) {
          response = "Procrastination is common but manageable! Use the 2-minute rule: if something takes less than 2 minutes, do it immediately. Break tasks into smaller, less intimidating sub-tasks. ";
          if (scheduleMetrics.completionRate < 50) {
            response += `Your schedule shows lower completion (${scheduleMetrics.completionRate}%). Start with just 2-3 sessions per week to build the habit, then expand.`;
          }
        } else {
          response = "Your time awareness is a strength! Continue scheduling study sessions and tracking your progress. ";
          if (scheduleMetrics.completionRate >= 80) {
            response += `Your ${scheduleMetrics.completionRate}% completion rate proves you're managing time effectively!`;
          }
        }
        break;

      case "stress":
        if (lowerFeedback.includes("stressed") || lowerFeedback.includes("anxious") || lowerFeedback.includes("overwhelm")) {
          response = "Your well-being is important. Try stress-relief techniques: deep breathing (4-7-8 technique), 20 mins daily exercise, ensure 7-8 hours of sleep, and take regular breaks. ";
          if (scheduleMetrics.completionRate > 80) {
            response += "Your high schedule completion might be contributing to stress—consider reducing session frequency. ";
          } else if (scheduleMetrics.totalSessions === 0) {
            response += "Creating a gentle study schedule might actually help reduce stress by making tasks more manageable. ";
          }
          response += "Consider talking to a counselor if stress persists.";
        } else if (lowerFeedback.includes("calm") || lowerFeedback.includes("relax") || lowerFeedback.includes("good")) {
          response = "Great! You're managing stress well. ";
          if (scheduleMetrics.completionRate >= 70) {
            response += `Your consistent schedule (${scheduleMetrics.completionRate}% completion) combined with healthy stress management is excellent! `;
          }
          response += "Keep maintaining your wellness habits like regular exercise and adequate sleep.";
        } else {
          response = "Monitor your stress levels and take proactive steps. Regular breaks, exercise, and sleep are crucial for mental wellness and academic performance. ";
          if (scheduleMetrics.daysActive > 0) {
            response += `You're active on ${scheduleMetrics.daysActive} days of the week—ensure you have rest days scheduled too for recovery.`;
          }
        }
        break;

      case "study":
        if (lowerFeedback.includes("active") || lowerFeedback.includes("project") || lowerFeedback.includes("practice")) {
          response = "Excellent! Active learning techniques like solving problems and building projects are highly effective. You're on the right track for deep learning. ";
          if (scheduleMetrics.completionRate >= 75) {
            response += `With your consistent schedule performance (${scheduleMetrics.completionRate}%), active learning will compound your results significantly.`;
          }
        } else if (lowerFeedback.includes("reading") || lowerFeedback.includes("highlight") || lowerFeedback.includes("passive")) {
          response = "Consider switching to more active learning: solve practice problems, teach concepts to others, or build projects. This leads to better retention and understanding than passive reading. ";
          if (scheduleMetrics.totalSessions > 0) {
            response += `Dedicate some of your scheduled sessions to active practice rather than just reading.`;
          }
        } else {
          response = "Every student has a unique learning style. Experiment with different study methods and stick with what works best for you—whether it's visual, auditory, or kinesthetic learning. ";
          if (scheduleMetrics.completionRate > 0) {
            response += `Track which methods you use in your schedule sessions to identify your most effective approach.`;
          }
        }
        break;

      case "goal":
        if (lowerFeedback.includes("score") || lowerFeedback.includes("improve")) {
          response = "Setting clear improvement goals is motivating! Break your larger goal into weekly milestones and track progress. Celebrate small wins to stay motivated. ";
          if (scheduleMetrics.completionRate > 0) {
            response += `Your current schedule shows ${scheduleMetrics.completionRate}% completion—use this as a baseline and aim to reach 80%+ to maximize progress toward your goals.`;
          } else {
            response += "Create a structured schedule with weekly targets to systematically improve.";
          }
        } else if (lowerFeedback.includes("project") || lowerFeedback.includes("build") || lowerFeedback.includes("skill")) {
          response = "Building projects is an excellent goal! It's a practical way to apply knowledge and creates a strong portfolio. Document your projects on GitHub for future opportunities. ";
          if (scheduleMetrics.completionRate >= 70) {
            response += `Your schedule discipline shows you're ready for this challenge—allocate specific sessions for project work.`;
          }
        } else {
          response = "Whatever your goal, make sure it's specific, measurable, and achievable. Create a plan with milestones and review progress regularly. ";
          if (scheduleMetrics.totalSessions > 0) {
            response += `Your existing schedule is a good foundation—adjust it to directly support your goal achievement.`;
          }
        }
        break;

      case "general":
      default:
        if (lowerFeedback.includes("good") || lowerFeedback.includes("great") || lowerFeedback.includes("thanks")) {
          response = "Thank you for the positive feedback! We're here to support your learning journey. ";
          if (scheduleMetrics.completionRate >= 80) {
            response += `Your schedule consistency (${scheduleMetrics.completionRate}%) and engagement show you're dedicated. Keep up the great work!`;
          } else {
            response += "Keep up the great work!";
          }
        } else if (lowerFeedback.includes("improve") || lowerFeedback.includes("suggest") || lowerFeedback.includes("feedback")) {
          response = "We appreciate your suggestion! Your feedback helps us improve the platform. Keep sharing your thoughts as you progress. ";
          if (scheduleMetrics.totalSessions > 0) {
            response += `Combined with your schedule data showing ${scheduleMetrics.completedSessions} completed sessions, your insights are valuable for our improvements.`;
          }
        } else {
          response = "Thank you for sharing your thoughts! Remember, consistent effort and the right strategies will lead to success. ";
          if (scheduleMetrics.completionRate > 0 && scheduleMetrics.completionRate < 60) {
            response += `Your schedule shows room for improvement (${scheduleMetrics.completionRate}% completion)—focus on consistency. `;
          } else if (scheduleMetrics.completionRate >= 60) {
            response += `Your consistent schedule shows commitment. `;
          }
          response += "Don't hesitate to revisit these resources anytime.";
        }
        break;
    }

    return response;
  };

  // Handle feedback submission
  const handleSubmitFeedback = (profile: any) => {
    if (!studentFeedback.trim()) {
      alert("Please enter your feedback or question.");
      return;
    }

    const response = generateFeedbackResponse(feedbackCategory, studentFeedback, profile);
    setGeneratedResponse(response);
    setShowResponse(true);

    // Save to feedback history
    const newEntry = {
      id: Date.now().toString(),
      category: feedbackCategory,
      feedback: studentFeedback,
      response: response,
      date: new Date().toLocaleString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem("studentFeedbackHistory") || "[]");
      existing.push(newEntry);
      localStorage.setItem("studentFeedbackHistory", JSON.stringify(existing));
      setFeedbackHistory(existing);
    } catch (e) {
      console.error("Failed to save feedback", e);
    }

    // Clear input
    setStudentFeedback("");
  };

  useEffect(() => {
    // Load feedback history
    try {
      const history = JSON.parse(localStorage.getItem("studentFeedbackHistory") || "[]");
      setFeedbackHistory(history);
    } catch (e) {
      console.error("Failed to load feedback history", e);
    }

    try {
      const profileData = localStorage.getItem("studentProfile");
      if (profileData) {
        const profile = JSON.parse(profileData);
        const subjects: SubjectRow[] = profile?.survey?.subjects || [];
        const survey = profile?.survey || {};
        
        // Filter out empty subjects and map to review sections
        const sections = subjects
          .filter((s) => s.name && s.name.trim() !== "")
          .map((subject) => ({
            area: capitalizeWords(subject.name),
            keyFocus: subject.difficulty,
            practice: getPracticeSuggestion(subject.name, subject.difficulty),
            progress: getProgressFromDifficulty(subject.difficulty),
          }));
        
        setReviewSections(sections);

        // Calculate strengths from subjects with Easy/Manageable difficulty
        const strengthSubjects = subjects
          .filter((s) => s.name && s.name.trim() !== "" && (s.difficulty === "Easy" || s.difficulty === "Manageable"))
          .map((subject) => ({
            label: capitalizeWords(subject.name),
            value: getProgressFromDifficulty(subject.difficulty),
          }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 3);

        // Add general strengths based on profile data
        const generalStrengths: Array<{ label: string; value: number }> = [];
        
        if (survey.prepMethods && survey.prepMethods.length > 0) {
          const activeMethods = ["Solving practice problems / past papers", "Teaching concepts to others", "Building projects"];
          const hasActiveMethods = survey.prepMethods.some((m: string) => activeMethods.includes(m));
          if (hasActiveMethods) {
            generalStrengths.push({ label: "Active Learning", value: 88 });
          }
        }

        if (survey.sessionLength && parseInt(survey.sessionLength.split("-")[0]) >= 45) {
          generalStrengths.push({ label: "Focus Duration", value: 85 });
        }

        if (survey.productiveTime) {
          generalStrengths.push({ label: "Time Awareness", value: 82 });
        }

        // Combine and limit to top 3
        const allStrengths = [...strengthSubjects, ...generalStrengths]
          .sort((a, b) => b.value - a.value)
          .slice(0, 3);
        
        setStrengths(allStrengths.length > 0 ? allStrengths : [
          { label: "Problem Solving", value: 92 },
          { label: "Technical Skills", value: 88 },
          { label: "Critical Thinking", value: 85 },
        ]);

        // Calculate growth areas from subjects with Hard/Very Hard difficulty
        const growthSubjects = subjects
          .filter((s) => s.name && s.name.trim() !== "" && (s.difficulty === "Hard" || s.difficulty === "Very Hard"))
          .map((subject) => ({
            label: capitalizeWords(subject.name),
            value: 100 - getProgressFromDifficulty(subject.difficulty), // Growth potential
          }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 2);

        // Add growth areas based on profile data
        const generalGrowth: Array<{ label: string; value: number }> = [];

        if (survey.stressLevel && survey.stressLevel >= 7) {
          generalGrowth.push({ label: "Stress Management", value: Math.min(100 - survey.stressLevel * 10, 50) });
        }

        if (survey.delayReason) {
          if (survey.delayReason.includes("procrastination") || survey.delayReason.includes("distraction")) {
            generalGrowth.push({ label: "Time Management", value: 35 });
          }
        }

        if (survey.marksCostFactors && survey.marksCostFactors.length > 0) {
          if (survey.marksCostFactors.some((f: string) => f.includes("anxiety") || f.includes("nervous"))) {
            generalGrowth.push({ label: "Confidence Building", value: 40 });
          }
        }

        if (survey.physicalFreq === "rarely" || survey.physicalFreq === "never") {
          generalGrowth.push({ label: "Physical Activity", value: 45 });
        }

        // Combine and limit to top 2
        const allGrowth = [...growthSubjects, ...generalGrowth]
          .sort((a, b) => b.value - a.value)
          .slice(0, 2);
        
        setGrowthAreas(allGrowth.length > 0 ? allGrowth : [
          { label: "Time Management", value: 35 },
          { label: "Public Speaking", value: 42 },
        ]);

        // Generate personalized quick tips
        const tips: string[] = [];

        // Tips based on difficult subjects
        const veryHardSubjects = subjects.filter((s) => s.name && s.difficulty === "Very Hard");
        if (veryHardSubjects.length > 0) {
          tips.push(`Break down ${veryHardSubjects[0].name} into smaller, manageable chunks. Start with 15-20 minute focused sessions.`);
        }

        // Tips based on stress level
        if (survey.stressLevel && survey.stressLevel >= 7) {
          tips.push("Your stress level is high. Take regular breaks, practice deep breathing, and ensure you're getting enough sleep.");
        } else if (survey.stressLevel && survey.stressLevel >= 5) {
          tips.push("Monitor your stress levels and take proactive breaks to maintain your wellbeing.");
        }

        // Tips based on sleep
        if (survey.sleepHours && (survey.sleepHours === "<5" || survey.sleepHours === "5-6")) {
          tips.push("Prioritize getting 7-8 hours of sleep. Your brain consolidates learning during sleep, so adequate rest is crucial.");
        }

        // Tips based on study location
        if (survey.studyLocation === "On my bed") {
          tips.push("Move your study space away from your bed. Your brain associates bed with sleep, which reduces focus and retention.");
        }

        // Tips based on prep methods
        if (survey.prepMethods && survey.prepMethods.length > 0) {
          const passiveMethods = ["Re-reading textbook chapters", "Highlighting notes", "Watching video tutorials"];
          const hasPassiveOnly = survey.prepMethods.every((m: string) => passiveMethods.includes(m));
          if (hasPassiveOnly) {
            tips.push("Switch to active learning: solve problems, teach concepts to others, or build projects instead of just reading.");
          }
        }

        // Tips based on physical activity
        if (survey.physicalFreq === "rarely" || survey.physicalFreq === "never") {
          tips.push("Add 20-30 minutes of physical activity daily. Exercise improves focus, memory, and reduces stress.");
        }

        // Tips based on delay reasons
        if (survey.delayReason) {
          if (survey.delayReason.toLowerCase().includes("procrastination")) {
            tips.push("Combat procrastination with the 2-minute rule: if a task takes less than 2 minutes, do it immediately.");
          }
          if (survey.delayReason.toLowerCase().includes("distraction")) {
            tips.push("Minimize distractions by using website blockers during study time and keeping your phone in another room.");
          }
        }

        // Tips based on session length
        if (survey.sessionLength) {
          const minLength = parseInt(survey.sessionLength.split("-")[0]);
          if (minLength < 25) {
            tips.push("Try extending your study sessions to 25-45 minutes for better focus and deeper learning.");
          } else if (minLength > 60) {
            tips.push("Consider breaking long study sessions into 45-minute blocks with 10-minute breaks to maintain focus.");
          }
        }

        // Tips based on marks cost factors
        if (survey.marksCostFactors && survey.marksCostFactors.length > 0) {
          if (survey.marksCostFactors.some((f: string) => f.toLowerCase().includes("anxiety") || f.toLowerCase().includes("nervous"))) {
            tips.push("Practice relaxation techniques before exams. Deep breathing and positive self-talk can reduce test anxiety.");
          }
        }

        // Default tips if not enough personalized tips
        if (tips.length < 3) {
          const defaultTips = [
            "Set a weekly plan and track small wins to build momentum.",
            "Review difficult topics first thing in the morning when your mind is freshest.",
            "Prioritize understanding concepts over memorization for long-term retention.",
          ];
          tips.push(...defaultTips.slice(0, 3 - tips.length));
        }

        // Limit to 3 most relevant tips
        setQuickTips(tips.slice(0, 3));
      }
    } catch (err) {
      console.error("Failed to load student profile", err);
      // Set default tips on error
      setQuickTips([
        "Set a weekly plan and track small wins.",
        "Pair programming and mock interviews accelerate learning.",
        "Prioritise building and finishing projects over perfection.",
      ]);
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <StudentNav />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Personalized Feedback</h1>
          <p className="text-lg text-muted-foreground">
            Based on your current progress, here are the key areas to concentrate on
            and practical ways to practice.
          </p>
        </div>

        {/* Top cards with progress */}
        {reviewSections.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {reviewSections.map((s, index) => (
              <div key={`${s.area}-${index}`} className="bg-white rounded-xl border border-border p-5">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="text-lg font-bold text-foreground mb-2">{s.area}</div>
                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded border ${getDifficultyColor(s.keyFocus)}`}>
                      {s.keyFocus}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-foreground">{s.progress}%</div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-2 bg-primary"
                      style={{ width: `${s.progress}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">{s.practice}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-border p-6 mb-8">
            <p className="text-muted-foreground text-center">
              No subjects found. Please complete your profile in{" "}
              <Link to="/student-details" className="text-primary hover:underline">
                Student Details
              </Link>{" "}
              to see personalized feedback.
            </p>
          </div>
        )}

        {/* Strengths & Growth panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-border p-6">
            <h3 className="text-lg font-bold text-foreground mb-4">Top Strengths</h3>
            <div className="space-y-4">
              {strengths.length > 0 ? (
                strengths.map((strength, index) => (
                  <StrengthRow key={`strength-${index}`} label={strength.label} value={strength.value} />
                ))
              ) : (
                <>
                  <StrengthRow label="Problem Solving" value={92} />
                  <StrengthRow label="Technical Skills" value={88} />
                  <StrengthRow label="Critical Thinking" value={85} />
                </>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-border p-6">
            <h3 className="text-lg font-bold text-foreground mb-4">Areas for Growth</h3>
            <div className="space-y-6">
              {growthAreas.length > 0 ? (
                growthAreas.map((growth, index) => (
                  <GrowthRow key={`growth-${index}`} label={growth.label} value={growth.value} />
                ))
              ) : (
                <>
                  <GrowthRow label="Time Management" value={35} />
                  <GrowthRow label="Public Speaking" value={42} />
                </>
              )}
            </div>
          </div>
        </div>

        <div className="bg-primary-light rounded-xl p-6 mb-8">
          <h2 className="text-lg font-bold text-foreground mb-3">Quick Tips</h2>
          <ul className="list-disc list-inside text-muted-foreground space-y-2">
            {quickTips.length > 0 ? (
              quickTips.map((tip, index) => (
                <li key={`tip-${index}`}>{tip}</li>
              ))
            ) : (
              <>
                <li>Set a weekly plan and track small wins.</li>
                <li>Pair programming and mock interviews accelerate learning.</li>
                <li>Prioritise building and finishing projects over perfection.</li>
              </>
            )}
          </ul>
        </div>

        {/* Student Feedback Input Section */}
        <div className="bg-white rounded-xl border border-border p-8 mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">Share Your Feedback</h2>
          <p className="text-muted-foreground mb-6">Tell us about your challenges, questions, or progress. We'll provide personalized guidance.</p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Category</label>
              <select 
                value={feedbackCategory}
                onChange={(e) => setFeedbackCategory(e.target.value)}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="general">General Feedback</option>
                <option value="difficulty">Difficulty with Subjects</option>
                <option value="time">Time Management</option>
                <option value="stress">Stress & Wellbeing</option>
                <option value="study">Study Methods</option>
                <option value="goal">Goals & Aspirations</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Your Message</label>
              <textarea
                value={studentFeedback}
                onChange={(e) => setStudentFeedback(e.target.value)}
                placeholder="Share what's on your mind... What challenges are you facing? What would you like to improve? Any questions?"
                className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary min-h-[120px]"
              />
            </div>

            <button
              onClick={() => {
                try {
                  const profile = JSON.parse(localStorage.getItem("studentProfile") || "{}");
                  handleSubmitFeedback(profile);
                } catch (e) {
                  handleSubmitFeedback({});
                }
              }}
              className="px-6 py-2 bg-primary text-white rounded-lg font-semibold hover:opacity-90 transition-all"
            >
              Get Personalized Feedback
            </button>
          </div>

          {/* Generated Response */}
          {showResponse && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">💡 Our Response:</h3>
              <p className="text-blue-800">{generatedResponse}</p>
              <button
                onClick={() => setShowResponse(false)}
                className="mt-3 text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>

        {/* Feedback History */}
        {feedbackHistory.length > 0 && (
          <div className="bg-white rounded-xl border border-border p-8 mb-8">
            <h3 className="text-xl font-bold text-foreground mb-4">Your Feedback History</h3>
            <div className="space-y-4">
              {feedbackHistory.map((entry: any, idx) => (
                <div key={entry.id} className="p-4 border border-border rounded-lg hover:shadow-sm transition">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="inline-block px-2 py-1 text-xs font-medium bg-primary/10 text-primary rounded">
                          {entry.category}
                        </span>
                        <span className="text-xs text-muted-foreground">{entry.date}</span>
                      </div>
                      <p className="text-foreground font-medium mb-2">You: {entry.feedback}</p>
                      <p className="text-sm text-muted-foreground italic">Response: {entry.response}</p>
                      
                      {/* Follow-up improvement section */}
                      {entry.followUp && (
                        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                          <p className="text-sm font-medium text-green-900 mb-1">Your Progress Update:</p>
                          <p className="text-sm text-green-800 mb-2">{entry.followUp}</p>
                          {entry.improvementAnalysis && (
                            <div className="text-sm text-green-700 italic border-t border-green-200 pt-2 mt-2">
                              <p className="whitespace-pre-wrap">{entry.improvementAnalysis}</p>
                            </div>
                          )}
                          {entry.lastUpdated && (
                            <p className="text-xs text-green-600 mt-2">Updated: {entry.lastUpdated}</p>
                          )}
                        </div>
                      )}
                      
                      {/* Show improvement form button */}
                      {!entry.followUp && (
                        <button
                          onClick={() => {
                            setSelectedFeedbackId(entry.id);
                            setShowImprovementForm(true);
                          }}
                          className="mt-3 text-sm px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors font-medium"
                        >
                          Share Your Progress →
                        </button>
                      )}
                      
                      {/* Allow updating follow-up */}
                      {entry.followUp && (
                        <button
                          onClick={() => {
                            setSelectedFeedbackId(entry.id);
                            setImprovementInput(entry.followUp);
                            setShowImprovementForm(true);
                          }}
                          className="mt-3 text-sm px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors font-medium"
                        >
                          Update Progress
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {/* Improvement input form */}
                  {showImprovementForm && selectedFeedbackId === entry.id && (
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-semibold text-blue-900 mb-2">How has your progress been?</h4>
                      <p className="text-sm text-blue-800 mb-3">Share whether you've improved, any challenges you're still facing, or what's working well for you.</p>
                      <textarea
                        value={selectedFeedbackId === entry.id ? improvementInput : ""}
                        onChange={(e) => setImprovementInput(e.target.value)}
                        placeholder="e.g., 'I've been practicing daily and the concepts are becoming clearer!' or 'Still struggling with time management, tried the Pomodoro technique but...'"
                        className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px] text-sm"
                      />
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleSubmitImprovement(entry.id)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
                        >
                          Submit Progress
                        </button>
                        <button
                          onClick={() => {
                            setShowImprovementForm(false);
                            setSelectedFeedbackId(null);
                            setImprovementInput("");
                          }}
                          className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 transition-colors text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mb-6">
          <Link
            to="/feedback/rate"
            className="inline-block px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg transition-all mr-4"
          >
            Rate this website
          </Link>
        </div>

        <Link
          to="/student-dashboard"
          className="inline-block px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg hover:shadow-lg transition-all"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
