import StudentNav from "@/components/StudentNav";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

// --- Types ---
interface ProgressData {
  week: number;
  academicScore: number;
  stressLevel: number;
  habitCompletion: number;
}

interface HabitProgress {
  [key: string]: number;
}

type SubjectRow = { name: string; score: string; difficulty: "Easy" | "Manageable" | "Hard" | "Very Hard" };

// Helper: Get progress from difficulty
const getProgressFromDifficulty = (difficulty: string): number => {
  switch (difficulty) {
    case "Easy": return 90;
    case "Manageable": return 70;
    case "Hard": return 40;
    case "Very Hard": return 20;
    default: return 50;
  }
};

// Helper: Capitalize words
const capitalizeWords = (str: string): string => {
  return str.split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
};

interface StudentProfile {
  name?: string;
  subjects: SubjectRow[];
  sleepHours?: string;
  physicalFreq?: string;
  stressLevel?: number;
  productiveTime?: string;
  sessionLength?: string;
  delayReason?: string;
  marksCostFactors?: string[];
  prepMethods?: string[];
}

export default function StudentAnalysis() {
  const [customHabits, setCustomHabits] = useState<{ id: string; title: string; completed: boolean }[]>([]);
  const [habitProgressData, setHabitProgressData] = useState<HabitProgress>({});
  const [studentProfile, setStudentProfile] = useState<StudentProfile>({ subjects: [] });
  const [clusterSummary, setClusterSummary] = useState([
    { cluster: 1, icon: "🚀", avgScore: 92, avgStress: 2.5, avgAttendance: 98, color: "border-blue-500" },
    { cluster: 2, icon: "📈", avgScore: 78, avgStress: 4.2, avgAttendance: 85, color: "border-green-500" },
    { cluster: 3, icon: "🧘", avgScore: 65, avgStress: 7.8, avgAttendance: 72, color: "border-yellow-500" },
    { cluster: 4, icon: "⚠️", avgScore: 45, avgStress: 8.5, avgAttendance: 60, color: "border-red-500" },
  ]);
  const [strengths, setStrengths] = useState([
    { name: "Problem Solving", score: 92, rank: 1 },
    { name: "Technical Skills", score: 88, rank: 2 },
    { name: "Critical Thinking", score: 85, rank: 3 },
  ]);
  const [areasForGrowth, setAreasForGrowth] = useState([
    { name: "Time Management", score: 65, gap: 35 },
    { name: "Public Speaking", score: 58, gap: 42 },
  ]);
  const [userGroupIndex, setUserGroupIndex] = useState<number | null>(null);
  const [subjectPerformance, setSubjectPerformance] = useState<Array<{ name: string; difficulty: string; proficiency: number }>>([]);

  // Load student profile and calculate strengths/weaknesses
  // Prioritize loading from studentProfiles (admin-edited) over single studentProfile
  useEffect(() => {
    try {
      let profileData = null;

      // First, try to load from studentProfiles array (edited by admin)
      try {
        const profilesArr = JSON.parse(localStorage.getItem("studentProfiles") || "null");
        if (Array.isArray(profilesArr) && profilesArr.length > 0) {
          // Use the first profile if multiple exist
          profileData = profilesArr[0];
        }
      } catch (e) {
        console.error("Failed to parse studentProfiles array", e);
      }

      // Fallback to single studentProfile if no array found
      if (!profileData) {
        try {
          profileData = JSON.parse(localStorage.getItem("studentProfile") || "null");
        } catch (e) {
          console.error("Failed to parse studentProfile", e);
        }
      }

      if (profileData) {
        const profile = profileData;
        setStudentProfile(profile.survey || profile);
        
        const subjects: SubjectRow[] = profile?.survey?.subjects || [];
        const survey = profile?.survey || profile;
        
        // Create subject performance data
        const subjectPerfData = subjects
          .filter(s => s.name && s.name.trim() !== "")
          .map(s => ({
            name: capitalizeWords(s.name),
            difficulty: s.difficulty,
            proficiency: getProgressFromDifficulty(s.difficulty)
          }));
        setSubjectPerformance(subjectPerfData);
        
        // Calculate overall score from subjects
        const validSubjects = subjects.filter(s => s.name && s.name.trim() !== "");
        const avgScore = validSubjects.length > 0
          ? Math.round(validSubjects.reduce((sum, s) => sum + getProgressFromDifficulty(s.difficulty), 0) / validSubjects.length)
          : 75;
        
        // Get stress level from stress checkup if available, otherwise use survey data
        let userStressLevel = survey.stressLevel || 5;
        const stressCheckupData = localStorage.getItem("stressCheckupData");
        if (stressCheckupData) {
          try {
            const checkupData = JSON.parse(stressCheckupData);
            userStressLevel = checkupData.stressLevel || userStressLevel;
          } catch (e) {
            console.error("Failed to parse stress checkup data", e);
          }
        }
        
        // Calculate strengths from subjects with Easy/Manageable difficulty
        const strengthSubjects = validSubjects
          .filter((s) => s.difficulty === "Easy" || s.difficulty === "Manageable")
          .map((subject) => ({
            name: capitalizeWords(subject.name),
            score: getProgressFromDifficulty(subject.difficulty),
            rank: 0
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 3)
          .map((s, idx) => ({ ...s, rank: idx + 1 }));

        // Add general strengths
        const generalStrengths: Array<{ name: string; score: number; rank: number }> = [];
        
        if (survey.prepMethods && survey.prepMethods.length > 0) {
          const activeMethods = ["Solving practice problems / past papers", "Teaching concepts to others", "Building projects"];
          const hasActiveMethods = survey.prepMethods.some((m: string) => activeMethods.includes(m));
          if (hasActiveMethods) {
            generalStrengths.push({ name: "Active Learning", score: 88, rank: 0 });
          }
        }

        if (survey.sessionLength && parseInt(survey.sessionLength.split("-")[0]) >= 45) {
          generalStrengths.push({ name: "Focus Duration", score: 85, rank: 0 });
        }

        if (survey.productiveTime) {
          generalStrengths.push({ name: "Time Awareness", score: 82, rank: 0 });
        }

        // Combine and limit to top 3
        const allStrengths = [...strengthSubjects, ...generalStrengths]
          .sort((a, b) => b.score - a.score)
          .slice(0, 3)
          .map((s, idx) => ({ ...s, rank: idx + 1 }));
        
        setStrengths(allStrengths.length > 0 ? allStrengths : [
          { name: "Problem Solving", score: 92, rank: 1 },
          { name: "Technical Skills", score: 88, rank: 2 },
          { name: "Critical Thinking", score: 85, rank: 3 },
        ]);

        // Calculate growth areas from subjects with Hard/Very Hard difficulty
        const growthSubjects = validSubjects
          .filter((s) => s.difficulty === "Hard" || s.difficulty === "Very Hard")
          .map((subject) => ({
            name: capitalizeWords(subject.name),
            score: getProgressFromDifficulty(subject.difficulty),
            gap: 100 - getProgressFromDifficulty(subject.difficulty)
          }))
          .sort((a, b) => b.gap - a.gap)
          .slice(0, 2);

        // Add growth areas based on profile data
        const generalGrowth: Array<{ name: string; score: number; gap: number }> = [];

        if (userStressLevel && userStressLevel >= 7) {
          generalGrowth.push({ name: "Stress Management", score: Math.max(20, 100 - userStressLevel * 10), gap: Math.min(100 - userStressLevel * 10, 50) });
        }

        if (survey.delayReason) {
          if (survey.delayReason.toLowerCase().includes("procrastination") || survey.delayReason === "Overwhelm" || survey.delayReason === "Fear") {
            generalGrowth.push({ name: "Task Initiation", score: 55, gap: 45 });
          }
          if (survey.delayReason === "Fear") {
            generalGrowth.push({ name: "Confidence & Fear Management", score: 50, gap: 50 });
          }
        }

        if (survey.marksCostFactors && survey.marksCostFactors.length > 0) {
          if (survey.marksCostFactors.includes("I run out of time.")) {
            generalGrowth.push({ name: "Time Management in Exams", score: 60, gap: 40 });
          }
          if (survey.marksCostFactors.includes("I make silly calculation/reading errors.")) {
            generalGrowth.push({ name: "Attention to Detail", score: 65, gap: 35 });
          }
          if (survey.marksCostFactors.includes("I go blank/forget things I studied.")) {
            generalGrowth.push({ name: "Memory Recall & Retention", score: 58, gap: 42 });
          }
        }

        if (survey.physicalFreq === "rarely" || survey.physicalFreq === "never") {
          generalGrowth.push({ name: "Physical Activity & Energy", score: 55, gap: 45 });
        }

        if (survey.sleepHours === "<5" || survey.sleepHours === "5-6" || survey.feelRested === "no") {
          generalGrowth.push({ name: "Sleep Quality & Recovery", score: 50, gap: 50 });
        }

        // Combine and limit to top 2
        const allGrowth = [...growthSubjects, ...generalGrowth]
          .sort((a, b) => b.gap - a.gap)
          .slice(0, 2);
        
        setAreasForGrowth(allGrowth.length > 0 ? allGrowth : [
          { name: "Time Management", score: 65, gap: 35 },
          { name: "Public Speaking", score: 58, gap: 42 },
        ]);

        // Create peer groups based on user's performance
        // Group 1: High performers (above user's score)
        // Group 2: Similar performers (close to user's score)
        // Group 3: Struggling performers (below user's score)
        // Group 4: Critical support needed (much below user's score)
        
        const userGroupScore = avgScore;
        const userGroupStress = userStressLevel;
        
        // Determine which group the user belongs to
        let userGroupIndex = 2; // Default to middle group
        if (userGroupScore >= 85 && userGroupStress <= 4) {
          userGroupIndex = 1; // High performer
        } else if (userGroupScore >= 70 && userGroupStress <= 6) {
          userGroupIndex = 2; // Similar performer
        } else if (userGroupScore >= 50 && userGroupStress <= 8) {
          userGroupIndex = 3; // Struggling
        } else {
          userGroupIndex = 4; // Critical support
        }

        // Create peer groups with user's data in the appropriate group
        const groups = [
          { 
            cluster: 1, 
            icon: "🚀", 
            avgScore: userGroupIndex === 1 ? userGroupScore : Math.max(92, userGroupScore + 5), 
            avgStress: userGroupIndex === 1 ? userGroupStress : Math.max(2.5, userGroupStress - 1), 
            avgAttendance: 98, 
            color: "border-blue-500" 
          },
          { 
            cluster: 2, 
            icon: "📈", 
            avgScore: userGroupIndex === 2 ? userGroupScore : (userGroupIndex < 2 ? userGroupScore - 10 : userGroupScore + 5), 
            avgStress: userGroupIndex === 2 ? userGroupStress : (userGroupIndex < 2 ? userGroupStress + 1 : userGroupStress - 1), 
            avgAttendance: 85, 
            color: "border-green-500" 
          },
          { 
            cluster: 3, 
            icon: "🧘", 
            avgScore: userGroupIndex === 3 ? userGroupScore : Math.min(65, userGroupScore - 5), 
            avgStress: userGroupIndex === 3 ? userGroupStress : Math.min(7.8, userGroupStress + 1), 
            avgAttendance: 72, 
            color: "border-yellow-500" 
          },
          { 
            cluster: 4, 
            icon: "⚠️", 
            avgScore: userGroupIndex === 4 ? userGroupScore : Math.min(45, userGroupScore - 10), 
            avgStress: userGroupIndex === 4 ? userGroupStress : Math.min(8.5, userGroupStress + 1.5), 
            avgAttendance: 60, 
            color: "border-red-500" 
          },
        ];

        setClusterSummary(groups);
        setUserGroupIndex(userGroupIndex);
      }
    } catch (err) {
      console.error("Failed to load student profile", err);
    }

    // Add storage event listener for live updates when admin edits profile
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "studentProfiles" || event.key === "studentProfile" || event.key === "stressCheckupData") {
        // Reload the component when these keys change
        window.location.reload();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Load custom habits from localStorage
  useEffect(() => {
    const savedHabits = localStorage.getItem("customHabits");
    if (savedHabits) {
      try {
        const habits = JSON.parse(savedHabits);
        setCustomHabits(habits);
        const habitStats: HabitProgress = {};
        habits.forEach((habit: any) => {
          habitStats[habit.title] = habit.completed ? 100 : 50;
        });
        if (Object.keys(habitStats).length > 0) {
          setHabitProgressData(habitStats);
        }
      } catch (e) {
        console.error("Failed to parse customHabits", e);
      }
    }

    // Also load from roleSchedules if no custom habits
    if (!localStorage.getItem("customHabits")) {
      try {
        const raw = localStorage.getItem('roleSchedules') || '{}';
        const roleSchedules = JSON.parse(raw);
        const subjectMap: Record<string, { total: number; completed: number }> = {};
        
        Object.values(roleSchedules).forEach((sched: any) => {
          if (!Array.isArray(sched)) return;
          sched.forEach((d: any) => {
            (d.sessions || []).forEach((s: any) => {
              const subj = s.subject || 'Other';
              subjectMap[subj] = subjectMap[subj] || { total: 0, completed: 0 };
              subjectMap[subj].total += 1;
              if (s.completed) subjectMap[subj].completed += 1;
            });
          });
        });

        const derivedHabitData: HabitProgress = {};
        Object.entries(subjectMap).forEach(([k, v]) => {
          derivedHabitData[k] = Math.round((v.completed / Math.max(1, v.total)) * 100);
        });
        if (Object.keys(derivedHabitData).length > 0) {
          setHabitProgressData(derivedHabitData);
        }
      } catch (e) {
        console.error("Failed to parse roleSchedules", e);
      }
    }
  }, []);

  // Derive metrics from saved schedules (ScheduleHabits writes `roleSchedules`)
  useEffect(() => {
    try {
      const raw = localStorage.getItem('roleSchedules') || '{}';
      const roleSchedules = JSON.parse(raw);
      let total = 0;
      let completed = 0;
      const perDayMap: Record<string, { total: number; completed: number }> = {};

      Object.values(roleSchedules).forEach((sched: any) => {
        if (!Array.isArray(sched)) return;
        sched.forEach((d: any) => {
          const day = d.day || 'Unknown';
          perDayMap[day] = perDayMap[day] || { total: 0, completed: 0 };
          (d.sessions || []).forEach((s: any) => {
            total += 1;
            const done = !!s.completed;
            if (done) completed += 1;
            perDayMap[day].total += 1;
            if (done) perDayMap[day].completed += 1;
          });
        });
      });

      const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
      const stressArray = days.map((short) => {
        const full = Object.keys(perDayMap).find((k) => k.toLowerCase().startsWith(short.toLowerCase())) || short;
        const stats = perDayMap[full] || { total: 0, completed: 0 };
        const ratio = stats.total === 0 ? 0.5 : stats.completed / stats.total;
        const stress = Math.round((1 - ratio) * 9 + 1);
        return { day: short, stress };
      });

      (window as any).__derivedStress = stressArray;
      localStorage.setItem('analysis_metrics', JSON.stringify({ totalSessions: total, completedSessions: completed }));
    } catch (err) {
      console.error('Error deriving schedule metrics', err);
    }
  }, []);

  // Static Data (some values will be influenced by derived metrics above)
  // Get stress checkup data to reflect actual reported stress levels
  const getActualStressLevel = (): number => {
    const stressCheckupData = localStorage.getItem("stressCheckupData");
    if (stressCheckupData) {
      try {
        const checkupData = JSON.parse(stressCheckupData);
        return checkupData.stressLevel || 5;
      } catch (e) {
        return 5;
      }
    }
    return 5;
  };

  const actualStressLevel = getActualStressLevel();
  
  const progressData: ProgressData[] = [
    { week: 1, academicScore: 65, stressLevel: ((window as any).__derivedStress && (window as any).__derivedStress[0]?.stress) || (actualStressLevel > 7 ? 8 : 6), habitCompletion: 45 },
    { week: 2, academicScore: 72, stressLevel: ((window as any).__derivedStress && (window as any).__derivedStress[1]?.stress) || (actualStressLevel > 7 ? 7 : 5), habitCompletion: 58 },
    { week: 3, academicScore: 78, stressLevel: ((window as any).__derivedStress && (window as any).__derivedStress[2]?.stress) || (actualStressLevel > 5 ? 6 : 4), habitCompletion: 72 },
    { week: 4, academicScore: 82, stressLevel: ((window as any).__derivedStress && (window as any).__derivedStress[3]?.stress) || (actualStressLevel > 5 ? 5 : 3), habitCompletion: 85 },
    { week: 5, academicScore: 85, stressLevel: ((window as any).__derivedStress && (window as any).__derivedStress[4]?.stress) || (actualStressLevel > 3 ? 4 : 2), habitCompletion: 88 },
    { week: 6, academicScore: 88, stressLevel: ((window as any).__derivedStress && (window as any).__derivedStress[5]?.stress) || actualStressLevel * 0.4, habitCompletion: 92 },
  ];

  const skillVsInterest = [
    { skill: "Programming", proficiency: 85, interest: 90 },
    { skill: "Mathematics", proficiency: 78, interest: 75 },
    { skill: "Communication", proficiency: 72, interest: 65 },
    { skill: "Problem Solving", proficiency: 88, interest: 92 },
  ];

  const performanceMetrics = [
    // Try to reflect derived schedule metrics if available
    { category: "Academic Score", value: 82 },
    { category: "Engagement Level", value: 88 },
    { category: "Assignment Completion", value: 95 },
    { category: "Attendance", value: 92 },
  ];

  const stressLevelData = [
    ...( (window as any).__derivedStress || [
      { day: "Mon", stress: 7.5 }, { day: "Tue", stress: 6.8 }, { day: "Wed", stress: 5.2 },
      { day: "Thu", stress: 4.9 }, { day: "Fri", stress: 3.5 }, { day: "Sat", stress: 2.1 }, { day: "Sun", stress: 2.8 },
    ] ),
  ];

  const habitCompletionData = Object.entries(habitProgressData).length > 0
    ? Object.entries(habitProgressData).map(([habit, completion]) => ({ name: habit, completion }))
    : [{ name: "Morning Routine", completion: 85 }, { name: "Deep Work", completion: 78 }];

  const COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b"];

  return (
    <div className="min-h-screen bg-background">
      <StudentNav />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-3">Your Analytics & Insights</h1>
          <p className="text-lg text-muted-foreground">Comprehensive analysis of your performance and wellbeing.</p>
        </header>

        {/* Stats Grid */}
        <div className="bg-gradient-to-r from-primary to-secondary rounded-xl text-white p-8 mb-12 shadow-lg">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
            <div><div className="text-5xl font-bold mb-2">{Math.round((Object.values(habitProgressData).reduce((s, v) => s + v, 0) || 88) / Math.max(1, Object.keys(habitProgressData).length))}%</div><div className="text-white/80">Performance</div></div>
            <div><div className="text-5xl font-bold mb-2">{actualStressLevel}/10</div><div className="text-white/80">Current Stress Level</div></div>
            <div><div className="text-5xl font-bold mb-2">{Math.round(Object.values(habitProgressData).length ? Object.values(habitProgressData).reduce((s,v)=>s+v,0)/Object.values(habitProgressData).length : 92)}%</div><div className="text-white/80">Habit Completion</div></div>
          </div>
        </div>

        {/* Subject Performance Breakdown */}
        {subjectPerformance.length > 0 && (
          <div className="bg-white rounded-xl border border-border p-8 mb-12 shadow-sm">
            <h2 className="text-2xl font-bold mb-6">Subject-by-Subject Performance</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subjectPerformance.map((subject, idx) => {
                const difficultyColor = {
                  "Easy": "bg-green-100 text-green-700",
                  "Manageable": "bg-blue-100 text-blue-700",
                  "Hard": "bg-orange-100 text-orange-700",
                  "Very Hard": "bg-red-100 text-red-700",
                }[subject.difficulty] || "bg-gray-100 text-gray-700";
                
                return (
                  <div key={idx} className="border border-border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-semibold text-foreground">{subject.name}</h3>
                      <span className={`text-xs font-bold px-2 py-1 rounded ${difficultyColor}`}>
                        {subject.difficulty}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden mb-2">
                      <div 
                        className={`h-full ${
                          subject.proficiency >= 80 ? "bg-green-500" :
                          subject.proficiency >= 60 ? "bg-blue-500" :
                          subject.proficiency >= 40 ? "bg-orange-500" :
                          "bg-red-500"
                        }`}
                        style={{ width: `${subject.proficiency}%` }}
                      />
                    </div>
                    <div className="text-sm text-muted-foreground">{subject.proficiency}% Proficiency</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Study Habits Insights */}
        {(studentProfile.productiveTime || studentProfile.sessionLength || studentProfile.delayReason) && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {studentProfile.productiveTime && (
              <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
                <div className="text-2xl mb-2">🕐</div>
                <h3 className="font-bold text-foreground mb-2">Most Productive Time</h3>
                <p className="text-lg text-primary font-semibold">{studentProfile.productiveTime}</p>
                <p className="text-sm text-muted-foreground mt-2">Schedule challenging tasks during this time for best results</p>
              </div>
            )}
            {studentProfile.sessionLength && (
              <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
                <div className="text-2xl mb-2">⏱️</div>
                <h3 className="font-bold text-foreground mb-2">Typical Study Session</h3>
                <p className="text-lg text-primary font-semibold">{studentProfile.sessionLength}</p>
                <p className="text-sm text-muted-foreground mt-2">Focus on quality over quantity with regular breaks</p>
              </div>
            )}
            {studentProfile.delayReason && (
              <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
                <div className="text-2xl mb-2">⚡</div>
                <h3 className="font-bold text-foreground mb-2">Your Procrastination Trigger</h3>
                <p className="text-lg text-primary font-semibold">{studentProfile.delayReason}</p>
                <p className="text-sm text-muted-foreground mt-2">Address this root cause to improve consistency</p>
              </div>
            )}
          </div>
        )}

        {/* Exam Performance Factors */}
        {studentProfile.marksCostFactors && studentProfile.marksCostFactors.length > 0 && (
          <div className="bg-amber-50 rounded-xl border border-amber-200 p-8 mb-12">
            <h2 className="text-2xl font-bold text-amber-900 mb-4">💡 What Usually Costs You Marks</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {studentProfile.marksCostFactors.map((factor, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <span className="text-lg">⚠️</span>
                  <div>
                    <p className="font-medium text-amber-900">{factor}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm text-amber-800 mt-4">Focus on these areas in your practice sessions for significant improvement</p>
          </div>
        )}

        {/* Physical Wellness Insights */}
        {(studentProfile.sleepHours || studentProfile.physicalFreq) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {studentProfile.sleepHours && (
              <div className="bg-indigo-50 rounded-xl border border-indigo-200 p-6">
                <div className="text-3xl mb-2">😴</div>
                <h3 className="font-bold text-indigo-900 mb-2">Sleep Pattern</h3>
                <p className="text-lg text-indigo-700 font-semibold">{studentProfile.sleepHours} hours/night</p>
                {(studentProfile.sleepHours === "<5" || studentProfile.sleepHours === "5-6") && (
                  <p className="text-sm text-indigo-700 mt-2">⚠️ Consider increasing sleep—it impacts memory and performance significantly</p>
                )}
              </div>
            )}
            {studentProfile.physicalFreq && (
              <div className="bg-green-50 rounded-xl border border-green-200 p-6">
                <div className="text-3xl mb-2">🏃</div>
                <h3 className="font-bold text-green-900 mb-2">Physical Activity</h3>
                <p className="text-lg text-green-700 font-semibold">{studentProfile.physicalFreq}</p>
                {(studentProfile.physicalFreq === "rarely" || studentProfile.physicalFreq === "never") && (
                  <p className="text-sm text-green-700 mt-2">💡 Even 20 mins of daily activity can boost focus and reduce stress</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* 6-Week Line Chart */}
        <div className="bg-white rounded-xl border border-border p-8 mb-12 shadow-sm">
          <h2 className="text-2xl font-bold mb-6">6-Week Progress Overview</h2>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={progressData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="academicScore" stroke="#3b82f6" strokeWidth={3} name="Academic" />
              <Line type="monotone" dataKey="stressLevel" stroke="#ef4444" strokeWidth={3} name="Stress" />
              <Line type="monotone" dataKey="habitCompletion" stroke="#10b981" strokeWidth={3} name="Habits %" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Stress Area & Habit Pie */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-xl border border-border p-6">
            <h3 className="text-xl font-bold mb-4">Weekly Stress Pattern</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={stressLevelData}>
                <XAxis dataKey="day" />
                <Tooltip />
                <Area type="monotone" dataKey="stress" stroke="#ef4444" fill="#fee2e2" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border border-border p-6">
            <h3 className="text-xl font-bold mb-4">Habit Breakdown</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={habitCompletionData} dataKey="completion" outerRadius={80} fill="#8884d8" label>
                  {habitCompletionData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Peer Comparison (Clusters) */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Clusters</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {clusterSummary.map((cluster, idx) => {
              const isUserGroup = userGroupIndex !== null && idx === userGroupIndex - 1;
              return (
                <div 
                  key={idx} 
                  className={`bg-white rounded-xl border-t-4 ${cluster.color} p-6 shadow-sm relative ${isUserGroup ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                >
                  {isUserGroup && (
                    <div className="absolute top-2 right-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded-full">
                      You
                    </div>
                  )}
                  <div className="text-3xl mb-2">{cluster.icon}</div>
                  <h3 className="font-bold mb-4 text-sm uppercase text-muted-foreground">Group {cluster.cluster}</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1"><span>Score</span><span>{cluster.avgScore}%</span></div>
                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${cluster.avgScore}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1"><span>Stress</span><span>{cluster.avgStress}/10</span></div>
                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-red-400" style={{ width: `${cluster.avgStress * 10}%` }} />
                    </div>
                  </div>
                </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Growth & Strengths */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-xl border border-border p-8">
            <h2 className="text-xl font-bold mb-6">Top Strengths</h2>
            <div className="space-y-6">
              {strengths.map((s, i) => (
                <div key={i}>
                  <div className="flex justify-between mb-2"><span className="font-medium">{s.name}</span><span className="text-primary font-bold">{s.score}%</span></div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${s.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-border p-8">
            <h2 className="text-xl font-bold mb-6">Areas for Growth</h2>
            <div className="space-y-6">
              {areasForGrowth.map((a, i) => (
                <div key={i} className="border-l-4 border-orange-400 pl-4">
                  <div className="font-medium">{a.name}</div>
                  <p className="text-sm text-muted-foreground">Growth potential: +{a.gap}%</p>
                  <div className="mt-2 w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-orange-400" style={{ width: `${a.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="flex gap-4 flex-col sm:flex-row border-t border-border pt-8">
          <Link to="/schedule-habits" className="flex-1 py-4 bg-primary text-white font-bold rounded-xl text-center hover:opacity-90 transition-all">
            View Schedule & Goals
          </Link>
          <Link to="/student-dashboard" className="flex-1 py-4 border border-border font-bold rounded-xl text-center hover:bg-muted transition-all">
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}