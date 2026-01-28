import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import { buildRecommendations } from "@/lib/recommendation";

// Helper function to calculate real-time student progress and analysis
function analyzeStudentProgress(profile: any, loginData: any) {
  if (!profile || !profile.survey) return null;
  
  const survey = profile.survey;
  let progressScore = 0;
  let wellnessScore = 100;
  let academicScore = 0;
  let dataCompleteness = 0;
  
  // Check data completeness
  const dataFields = ['sleepHours', 'stressLevel', 'studyLocation', 'prepMethods', 'subjects', 'sessionLength', 'physicalFreq'];
  const completedFields = dataFields.filter(field => survey[field] !== undefined && survey[field] !== null && survey[field] !== '').length;
  dataCompleteness = Math.round((completedFields / dataFields.length) * 100);
  
  // Calculate progress from subjects
  if (survey.subjects && Array.isArray(survey.subjects) && survey.subjects.length > 0) {
    const scores = survey.subjects
      .filter((s: any) => s.score && !isNaN(s.score))
      .map((s: any) => Number(s.score));
    if (scores.length > 0) {
      progressScore = Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length);
      academicScore = progressScore;
    }
  }
  
  // Calculate wellness from stress and sleep
  const stressLevel = Number(survey.stressLevel || 0);
  const sleepImpact = survey.sleepHours === '7-8' || survey.sleepHours === '>8' ? 0 : (survey.sleepHours === '<5' ? -25 : -15);
  const stressImpact = stressLevel > 7 ? -25 : stressLevel > 5 ? -15 : 0;
  wellnessScore = Math.max(0, 100 + sleepImpact + stressImpact);
  
  return {
    progressScore: progressScore || 0,
    wellnessScore: Math.round(wellnessScore),
    academicScore,
    dataCompleteness,
    stressLevel,
    sleepHours: survey.sleepHours || 'Not set',
    studyLocation: survey.studyLocation || 'Not set',
    prepMethods: survey.prepMethods || [],
    subjects: survey.subjects || [],
    sessionLength: survey.sessionLength || 'Not set',
  };
}

export default function AdminDashboard() {
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<any | null>(null);
  const [selectedAnalysis, setSelectedAnalysis] = useState<any | null>(null);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [studentProfiles, setStudentProfiles] = useState<Map<string, any>>(new Map());
  const [recDistribution, setRecDistribution] = useState<any[]>([]);
  const [computedStressDistribution, setComputedStressDistribution] = useState<any[]>([]);
  const [computedMetrics, setComputedMetrics] = useState<any[]>([]);
  const [activeNavSection, setActiveNavSection] = useState<string>('dashboard');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Real-time student logins tracking
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('studentLogins') || '[]');
      const studentLogins = Array.isArray(raw) ? raw : [];
      
      // Normalize IDs
      const normalized = studentLogins.map((s: any, i: number) => {
        if (!s.id) {
          s.id = Date.now() + i;
        }
        return s;
      });
      
      // Save normalized data
      if (normalized.length > 0) {
        try { 
          localStorage.setItem('studentLogins', JSON.stringify(normalized)); 
        } catch (e) {}
        setStudents(normalized);
      }
    } catch (e) {
      console.error("Error loading student logins", e);
    }
  }, [refreshTrigger]);

  // Load student profiles and match with login data
  useEffect(() => {
    const profilesMap = new Map<string, any>();
    
    // Try loading from studentProfiles array
    try {
      const arr = JSON.parse(localStorage.getItem('studentProfiles') || 'null');
      if (Array.isArray(arr) && arr.length > 0) {
        arr.forEach((profile: any) => {
          const email = profile?.email || profile?.survey?.email;
          const name = profile?.name || profile?.survey?.name;
          if (email) profilesMap.set(email.toLowerCase(), profile);
          if (name) profilesMap.set(name.toLowerCase(), profile);
        });
        setProfiles(arr);
      }
    } catch (e) {
      console.error("Error loading studentProfiles", e);
    }
    
    // Try loading single studentProfile
    try {
      const single = JSON.parse(localStorage.getItem('studentProfile') || 'null');
      if (single) {
        const email = single?.email || single?.survey?.email;
        const name = single?.name || single?.survey?.name;
        if (email) profilesMap.set(email.toLowerCase(), single);
        if (name) profilesMap.set(name.toLowerCase(), single);
        if (!profiles.length) setProfiles([single]);
      }
    } catch (e) {
      console.error("Error loading studentProfile", e);
    }
    
    setStudentProfiles(profilesMap);
  }, []);

  // Compute metrics from real student data
  useEffect(() => {
    if (!students || students.length === 0) {
      setComputedMetrics([
        { label: 'Total Students', value: 0, change: 'No active logins' },
        { label: 'Avg Progress', value: '0%', change: 'Waiting for data' },
        { label: 'Avg Stress Level', value: 0, change: '' },
        { label: 'Wellness Score', value: '0%', change: '' },
      ]);
      return;
    }

    let totalProgress = 0;
    let totalStress = 0;
    let totalWellness = 0;
    let dataPoints = 0;
    const stressRanges = [
      { range: 'Low (0-3)', count: 0 },
      { range: 'Mild (4-5)', count: 0 },
      { range: 'Moderate (6-7)', count: 0 },
      { range: 'High (8-10)', count: 0 }
    ];

    students.forEach((student: any) => {
      // Find matching profile
      const profile = findProfileFor(student);
      if (profile) {
        const analysis = analyzeStudentProgress(profile, student);
        if (analysis) {
          totalProgress += analysis.progressScore;
          totalStress += analysis.stressLevel;
          totalWellness += analysis.wellnessScore;
          dataPoints++;

          // Categorize stress level
          const stress = analysis.stressLevel;
          if (stress <= 3) stressRanges[0].count++;
          else if (stress <= 5) stressRanges[1].count++;
          else if (stress <= 7) stressRanges[2].count++;
          else stressRanges[3].count++;
        }
      }
    });

    const avgProgress = dataPoints > 0 ? Math.round(totalProgress / dataPoints) : 0;
    const avgStress = dataPoints > 0 ? Number((totalStress / dataPoints).toFixed(1)) : 0;
    const avgWellness = dataPoints > 0 ? Math.round(totalWellness / dataPoints) : 0;

    setComputedMetrics([
      { label: 'Active Students', value: students.length, change: `+${students.length} logged in` },
      { label: 'Avg Progress', value: `${avgProgress}%`, change: 'Current semester' },
      { label: 'Avg Stress Level', value: avgStress, change: `/10 (${avgStress > 7 ? 'High' : avgStress > 5 ? 'Moderate' : 'Low'})` },
      { label: 'Wellness Score', value: `${avgWellness}%`, change: `${avgWellness > 70 ? '✓ Good' : '⚠ Needs attention'}` },
    ]);

    const rangesWithPct = stressRanges.map(r => ({
      ...r,
      percentage: students.length > 0 ? Math.round((r.count / students.length) * 100) : 0
    }));
    setComputedStressDistribution(rangesWithPct);
  }, [students, profiles, refreshTrigger]);

  const findProfileFor = (student: any) => {
    if (!student) return null;

    // Try matching by email (case-insensitive)
    if (student.email) {
      const profile = studentProfiles.get(student.email.toLowerCase());
      if (profile) return profile;
    }

    // Try matching by name (case-insensitive)
    if (student.name) {
      const profile = studentProfiles.get(student.name.toLowerCase());
      if (profile) return profile;
    }

    // Fallback: search through profiles array
    try {
      if (profiles && Array.isArray(profiles) && profiles.length > 0) {
        return profiles.find((p: any) => {
          if (!p) return false;
          if (p.email && student.email && p.email.toLowerCase() === student.email.toLowerCase()) return true;
          if (p.survey?.email && student.email && p.survey.email.toLowerCase() === student.email.toLowerCase()) return true;
          if (p.name && student.name && p.name.toLowerCase() === student.name.toLowerCase()) return true;
          if (p.survey?.name && student.name && p.survey.name.toLowerCase() === student.name.toLowerCase()) return true;
          return false;
        });
      }
    } catch (e) {
      console.error("Error finding profile", e);
    }
    
    return null;
  };

    // helpers for score input handling
    function parseScoreInput(val: any) {
      if (val == null) return '';
      const s = String(val).trim();
      if (s.endsWith('%')) return s.replace('%','');
      return s;
    }

    function handleScoreChange(value: string, idx: number) {
      // accept optional trailing %, clamp 0-100
      let raw = value.replace('%','').trim();
      if (raw === '') raw = '';
      let num: string | number = raw === '' ? '' : Number(raw);
      if (num !== '' && !isNaN(Number(num))) {
        const numVal = Number(num);
        if (numVal < 0) num = 0;
        else if (numVal > 100) num = 100;
        else num = numVal;
      }
      setProfileDraft((d:any) => {
        const copy = JSON.parse(JSON.stringify(d || {}));
        copy.survey = copy.survey || {};
        copy.survey.subjects = copy.survey.subjects || [];
        copy.survey.subjects[idx] = { ...(copy.survey.subjects[idx] || {}), score: num === '' ? '' : String(num) };
        return copy;
      });
    }

  const openStudent = (s: any) => {
    let student = s;
    
    // Ensure persistent id exists
    if (!student?.id) {
      const newId = Date.now();
      student = { ...student, id: newId };
    }
    
    setSelectedStudent(student);
    const profile = findProfileFor(student);
    setSelectedProfile(profile);
    
    // Calculate real-time analysis
    if (profile) {
      const analysis = analyzeStudentProgress(profile, student);
      setSelectedAnalysis(analysis);
    }
  };

  const recommendations = [
    { title: "Software Development", count: 24, percentage: 32 },
    { title: "Data Science", count: 18, percentage: 24 },
    { title: "Cloud Computing", count: 15, percentage: 20 },
    { title: "Business Analytics", count: 18, percentage: 24 },
  ];

  // Sample monthly activity data (Lesson = blue, Task = red)
  const activityData = [
    { month: 'Jan', lesson: 40, task: 20 },
    { month: 'Feb', lesson: 55, task: 15 },
    { month: 'Mar', lesson: 70, task: 20 },
    { month: 'Apr', lesson: 60, task: 10 },
    { month: 'May', lesson: 50, task: 18 },
    { month: 'Jun', lesson: 65, task: 10 },
    { month: 'Jul', lesson: 60, task: 12 },
    { month: 'Aug', lesson: 68, task: 8 },
    { month: 'Sep', lesson: 62, task: 12 },
    { month: 'Oct', lesson: 55, task: 18 },
    { month: 'Nov', lesson: 48, task: 12 },
    { month: 'Dec', lesson: 95, task: 30 },
  ];

  const [activityDataState, setActivityDataState] = useState<any[]>(activityData);

  // student profile editing state
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [profileDraft, setProfileDraft] = useState<any | null>(null);
  const [syncToBackend, setSyncToBackend] = useState<boolean>(false);
  const [profileErrors, setProfileErrors] = useState<string[]>([]);

  // compute activity data from roleSchedules or profiles
  useEffect(() => {
    try {
      const rawSchedules = localStorage.getItem('roleSchedules');
      const rawHabits = localStorage.getItem('roleHabits');

      // prepare last 12 months labels (most recent first)
      const months: { key: string; label: string; year: number; monthIdx: number }[] = [];
      const now = new Date();
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString(undefined, { month: 'short' }), year: d.getFullYear(), monthIdx: d.getMonth() });
      }

      const byMonth: Record<string, { lesson: number; task: number }> = {};
      months.forEach((m) => (byMonth[m.key] = { lesson: 0, task: 0 }));

      // helper: increment month bucket
      const inc = (date: Date, isTask = false) => {
        const k = `${date.getFullYear()}-${date.getMonth()}`;
        if (byMonth[k]) {
          if (isTask) byMonth[k].task += 1;
          else byMonth[k].lesson += 1;
        }
      };

      let foundDated = false;
      const weekdaySessions: Record<number, number> = {}; // 0-6 -> count sessions per week day

      if (rawSchedules) {
        const schedules = JSON.parse(rawSchedules || '{}');
        Object.values(schedules).forEach((weekArr: any) => {
          if (!Array.isArray(weekArr)) return;
          weekArr.forEach((day: any) => {
            const dayName = day.day;
            (day.sessions || []).forEach((s: any) => {
              // if session has a date, use it
              if (s?.date) {
                const d = new Date(s.date);
                if (!isNaN(d.getTime())) {
                  foundDated = true;
                  const isTask = s.type === 'task' || s.tag === 'break';
                  inc(d, isTask);
                }
              } else {
                // accumulate weekly pattern counts
                const idx = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].indexOf(dayName);
                if (idx >= 0) weekdaySessions[idx] = (weekdaySessions[idx] || 0) + 1;
              }
            });
          });
        });
      }

      // habits -> treat as tasks, dated or weekly
      let habitCount = 0;
      if (rawHabits) {
        const habits = JSON.parse(rawHabits || '{}');
        Object.values(habits).forEach((hArr: any) => {
          if (!Array.isArray(hArr)) return;
          hArr.forEach((h: any) => {
            if (h?.date) {
              const d = new Date(h.date);
              if (!isNaN(d.getTime())) {
                foundDated = true;
                inc(d, true);
              }
            } else {
              habitCount += 1;
            }
          });
        });
      }

      // If we found dated sessions/habits, use those counts. Otherwise estimate per-month from weekly patterns.
      if (!foundDated) {
        // count occurrences of weekdays in each month and multiply
        months.forEach((m) => {
          const first = new Date(m.year, m.monthIdx, 1);
          const last = new Date(m.year, m.monthIdx + 1, 0);
          const daysInMonth = last.getDate();
          Object.keys(weekdaySessions).forEach((k) => {
            const wkIdx = Number(k);
            // count how many times this weekday occurs in month
            let count = 0;
            for (let d = 1; d <= daysInMonth; d++) {
              const date = new Date(m.year, m.monthIdx, d);
              if (date.getDay() === wkIdx) count++;
            }
            byMonth[m.key].lesson += (weekdaySessions[wkIdx] || 0) * count;
          });

          // distribute habits evenly across month
          byMonth[m.key].task += Math.round(habitCount / 12);
        });
      }

      const computed = months.map((m) => ({ month: m.label, lesson: byMonth[m.key].lesson, task: byMonth[m.key].task }));
      setActivityDataState(computed);
    } catch (e) {
      // fallback nothing
    }
  }, [profiles]);

  const stressDistribution = [
    { range: "Low (0-3)", count: 15, percentage: 20 },
    { range: "Mild (4-5)", count: 30, percentage: 40 },
    { range: "Moderate (6-7)", count: 18, percentage: 24 },
    { range: "High (8-10)", count: 12, percentage: 16 },
  ];

  const feedbackStats = {
    averageRating: 4.2,
    totalResponses: 65,
    positive: 48,
    neutral: 12,
    negative: 5,
  };

  const analyticsMetrics = [
    { label: "Total Students", value: 75, change: "+5 this month" },
    { label: "Avg Match Score", value: "87%", change: "+3% improvement" },
    { label: "Avg Stress Level", value: 5.2, change: "-0.8 last month" },
    { label: "Wellness Score", value: "78%", change: "+4% improvement" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-64 bg-slate-800 text-white min-h-screen p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold">AI</div>
            <div>
              <div className="font-bold">EduAI Admin</div>
              <div className="text-xs text-slate-300">Admin Panel</div>
            </div>
          </div>
          <nav className="flex-1">
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => setActiveNavSection('dashboard')} className={`w-full text-left px-3 py-2 rounded-md transition ${activeNavSection === 'dashboard' ? 'bg-slate-700' : 'hover:bg-slate-700'}`}>Dashboard</button>
              </li>
              <li>
                <button onClick={() => setActiveNavSection('students')} className={`w-full text-left px-3 py-2 rounded-md transition ${activeNavSection === 'students' ? 'bg-slate-700' : 'hover:bg-slate-700'}`}>Students</button>
              </li>
              <li>
                <button onClick={() => setActiveNavSection('teachers')} className={`w-full text-left px-3 py-2 rounded-md transition ${activeNavSection === 'teachers' ? 'bg-slate-700' : 'hover:bg-slate-700'}`}>Teachers</button>
              </li>
              <li>
                <button onClick={() => setActiveNavSection('attendance')} className={`w-full text-left px-3 py-2 rounded-md transition ${activeNavSection === 'attendance' ? 'bg-slate-700' : 'hover:bg-slate-700'}`}>Attendance</button>
              </li>
              <li>
                <button onClick={() => setActiveNavSection('courses')} className={`w-full text-left px-3 py-2 rounded-md transition ${activeNavSection === 'courses' ? 'bg-slate-700' : 'hover:bg-slate-700'}`}>Courses</button>
              </li>
            </ul>
          </nav>
          <div className="mt-auto">
            <Link to="/admin-login" className="block px-3 py-2 rounded-md bg-red-600 text-white text-sm text-center">Logout</Link>
          </div>
        </aside>

        {/* Main area */}
        <main className="flex-1 p-6">
          <div className="max-w-full mx-auto">
            {/* Header / Hero card */}
            <div className="bg-white rounded-2xl p-6 shadow flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
                <p className="text-sm text-slate-500">Overview of student data, AI recommendations, wellness metrics, and feedback insights</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm text-slate-600">Today</div>
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">A</div>
              </div>
            </div>

            {/* Top metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {computedMetrics && computedMetrics.length > 0 ? (
                computedMetrics.map((m: any, i: number) => (
                  <div key={i} className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 cursor-pointer hover:shadow-md transition">
                    <div className="text-xs text-slate-500">{m.label}</div>
                    <div className="text-2xl font-bold text-slate-800">{m.value}</div>
                    <div className="text-xs text-slate-400">{m.change}</div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center text-slate-500 py-4">
                  Loading metrics from student data...
                </div>
              )}
            </div>

            {/* Conditional content based on active nav section */}
            {activeNavSection === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* Activity Statistics (replaces Recommendations) */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Activity Statistics</h2>
                    <div className="flex items-center gap-2">
                      <div className="text-xs text-slate-500">Monthly</div>
                      <button className="px-2 py-1 text-xs border rounded-md">Monthly ▾</button>
                    </div>
                  </div>
                  <div style={{ height: 220 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={activityDataState} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                        <YAxis />
                        <Tooltip />
                        <Legend verticalAlign="top" align="right" height={24} />
                        <Bar dataKey="lesson" stackId="a" fill="#3b82f6" radius={[6,6,0,0]} />
                        <Bar dataKey="task" stackId="a" fill="#ef4444" radius={[6,6,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Student Overview - Real-time progress */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Real-Time Student Progress ({students.length})</h3>
                    <button 
                      onClick={() => setRefreshTrigger(t => t + 1)}
                      className="px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200 rounded transition"
                    >
                      🔄 Refresh
                    </button>
                  </div>
                  <div className="grid gap-3 max-h-96 overflow-y-auto">
                    {students.length === 0 ? (
                      <div className="text-center text-slate-500 py-8">No students logged in yet</div>
                    ) : (
                      students.map((s) => {
                        const profile = findProfileFor(s);
                        const analysis = profile ? analyzeStudentProgress(profile, s) : null;
                        return (
                          <button 
                            key={s.id} 
                            onClick={() => openStudent(s)} 
                            className={`w-full text-left flex items-center justify-between p-4 rounded-lg border-2 transition ${selectedStudent?.id===s.id? 'border-primary bg-blue-50' : 'border-slate-100 hover:border-slate-200 hover:shadow'}`}
                          >
                            <div className="flex items-center gap-3 flex-1">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-white">
                                {s.name.split(' ').map((n:any)=>n[0]).slice(0,2).join('')}
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-slate-800">{s.name}</div>
                                <div className="text-xs text-slate-500">{s.email}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 text-right">
                              {analysis ? (
                                <div className="flex flex-col gap-1">
                                  <div className="text-sm font-semibold text-slate-800">Progress: {analysis.progressScore}%</div>
                                  <div className="text-xs text-slate-600">Stress: {analysis.stressLevel}/10 | Wellness: {analysis.wellnessScore}%</div>
                                  <div className="flex gap-1 mt-1">
                                    <div className="w-6 h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500" style={{ width: `${analysis.progressScore}%` }} /></div>
                                    <div className="w-6 h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full" style={{ width: `${analysis.wellnessScore}%`, backgroundColor: analysis.wellnessScore > 70 ? '#22c55e' : '#ef4444' }} /></div>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-xs text-slate-500">No profile yet</div>
                              )}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              <aside className="space-y-6">
                {/* Stress Distribution */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h4 className="font-semibold mb-3">Stress Level Distribution</h4>
                  <div className="space-y-3">
                    {(computedStressDistribution || stressDistribution).map((sd: any, i: number) => (
                      <div key={i}>
                        <div className="flex justify-between text-sm text-slate-600 mb-1"><span>{sd.range}</span><span>{sd.count}</span></div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-accent" style={{ width: `${sd.percentage}%` }} /></div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Feedback */}
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h4 className="font-semibold mb-3">Feedback Insights</h4>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary">{feedbackStats.averageRating}</div>
                    <div className="text-xs text-slate-500">Average Rating</div>
                    <div className="mt-3 text-sm text-slate-600">{feedbackStats.totalResponses} responses</div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-sm text-center">
                    <div className="p-2 bg-slate-50 rounded">Positive<br/><span className="font-bold text-success">{feedbackStats.positive}</span></div>
                    <div className="p-2 bg-slate-50 rounded">Neutral<br/><span className="font-bold text-yellow-600">{feedbackStats.neutral}</span></div>
                    <div className="p-2 bg-slate-50 rounded">Negative<br/><span className="font-bold text-destructive">{feedbackStats.negative}</span></div>
                  </div>
                </div>
              </aside>
            </div>
            )}

            {/* Students Section */}
            {activeNavSection === 'students' && (
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">All Students ({students.length})</h2>
              <div className="grid gap-3">
                {students.map((s) => (
                  <button key={s.id} onClick={() => { setActiveNavSection('dashboard'); openStudent(s); }} className={`w-full text-left flex items-center justify-between p-4 rounded-md border border-slate-100 hover:shadow-md transition ${selectedStudent?.id===s.id? 'ring-2 ring-primary':''}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-white">{s.name.split(' ').map((n:any)=>n[0]).slice(0,2).join('')}</div>
                      <div>
                        <div className="font-medium text-slate-800">{s.name}</div>
                        <div className="text-xs text-slate-500">{s.email}</div>
                        <div className="text-xs text-slate-400">ID: {s.id}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <div className="text-sm font-medium text-slate-800">Stress: {s.stressLevel}/10</div>
                        <div className="text-sm text-slate-600">Match: {s.recommendationMatch}%</div>
                      </div>
                      <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-success" style={{ width: `${s.progress}%` }} /></div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            )}

            {/* Teachers Section */}
            {activeNavSection === 'teachers' && (
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Teachers Management</h2>
              <div className="text-center py-8 text-slate-500">
                <p>Teachers module coming soon...</p>
                <p className="text-sm mt-2">Manage teacher profiles, schedules, and course assignments</p>
              </div>
            </div>
            )}

            {/* Attendance Section */}
            {activeNavSection === 'attendance' && (
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Attendance Tracking</h2>
              <div className="text-center py-8 text-slate-500">
                <p>Attendance module coming soon...</p>
                <p className="text-sm mt-2">Track and manage student attendance records</p>
              </div>
            </div>
            )}

            {/* Courses Section */}
            {activeNavSection === 'courses' && (
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Course Management</h2>
              <div className="text-center py-8 text-slate-500">
                <p>Courses module coming soon...</p>
                <p className="text-sm mt-2">Create and manage course offerings and enrollment</p>
              </div>
            </div>
            )}

            {/* Student info panel (right-side) with Real-time Analysis */}
            {selectedStudent && (
              <div className="fixed right-4 left-4 top-16 md:right-6 md:left-auto md:top-20 w-[calc(100%-2rem)] md:w-96 max-w-full bg-white rounded-2xl shadow-lg border border-slate-100 overflow-auto z-50 max-h-[80vh]">
                {/* Header */}
                <div className="p-4 border-b sticky top-0 bg-white">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-white">
                      {selectedStudent.name.split(' ').map((n:any)=>n[0]).slice(0,2).join('')}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-slate-800">{selectedStudent.name}</div>
                      <div className="text-xs text-slate-500">{selectedStudent.email}</div>
                    </div>
                    <button 
                      onClick={() => setSelectedStudent(null)}
                      className="ml-auto text-slate-400 hover:text-slate-600 font-bold"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Real-time Analysis */}
                {selectedAnalysis ? (
                  <div className="p-4 space-y-4">
                    {/* Progress Scores */}
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
                      <h4 className="font-semibold text-slate-800 mb-3">📊 Real-Time Metrics</h4>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm text-slate-700">Academic Progress</span>
                            <span className="font-bold text-lg text-blue-600">{selectedAnalysis.progressScore}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500" style={{ width: `${selectedAnalysis.progressScore}%` }} />
                          </div>
                        </div>
                        
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm text-slate-700">Wellness Score</span>
                            <span className="font-bold text-lg" style={{ color: selectedAnalysis.wellnessScore > 70 ? '#22c55e' : selectedAnalysis.wellnessScore > 40 ? '#f59e0b' : '#ef4444' }}>
                              {selectedAnalysis.wellnessScore}%
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div className="h-full" style={{ 
                              width: `${selectedAnalysis.wellnessScore}%`,
                              backgroundColor: selectedAnalysis.wellnessScore > 70 ? '#22c55e' : selectedAnalysis.wellnessScore > 40 ? '#f59e0b' : '#ef4444'
                            }} />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm text-slate-700">Data Completeness</span>
                            <span className="font-bold text-lg text-purple-600">{selectedAnalysis.dataCompleteness}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div className="h-full bg-purple-500" style={{ width: `${selectedAnalysis.dataCompleteness}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Key Indicators */}
                    <div className="bg-slate-50 rounded-lg p-4">
                      <h4 className="font-semibold text-slate-800 mb-3">📋 Student Profile</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-600">Stress Level:</span>
                          <span className="font-medium">{selectedAnalysis.stressLevel}/10 {selectedAnalysis.stressLevel > 7 ? '🔴' : selectedAnalysis.stressLevel > 5 ? '🟡' : '🟢'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Sleep Hours:</span>
                          <span className="font-medium">{selectedAnalysis.sleepHours}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Study Location:</span>
                          <span className="font-medium">{selectedAnalysis.studyLocation}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Session Length:</span>
                          <span className="font-medium">{selectedAnalysis.sessionLength}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Exercise Freq:</span>
                          <span className="font-medium">{selectedAnalysis.prepMethods?.length > 0 ? 'Active' : 'Checking...'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Subjects Progress */}
                    {selectedAnalysis.subjects && selectedAnalysis.subjects.length > 0 && (
                      <div className="bg-green-50 rounded-lg p-4">
                        <h4 className="font-semibold text-slate-800 mb-3">📚 Subjects Performance</h4>
                        <div className="space-y-2">
                          {selectedAnalysis.subjects.map((subject: any, idx: number) => (
                            <div key={idx} className="text-sm">
                              <div className="flex justify-between mb-1">
                                <span className="text-slate-700">{subject.name || `Subject ${idx + 1}`}</span>
                                <span className="font-medium">{subject.score || subject.difficulty || '—'}</span>
                              </div>
                              {subject.score && !isNaN(subject.score) && (
                                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                  <div className="h-full bg-green-500" style={{ width: `${Math.min(100, subject.score)}%` }} />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Recommendations */}
                    {selectedProfile && (
                      <div className="bg-yellow-50 rounded-lg p-4">
                        <h4 className="font-semibold text-slate-800 mb-2">💡 Recommendations</h4>
                        <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                          {selectedAnalysis.wellnessScore < 50 && <li>Prioritize health and wellness</li>}
                          {selectedAnalysis.stressLevel > 7 && <li>Take stress management seriously</li>}
                          {selectedAnalysis.progressScore < 50 && <li>Focus on academic improvement</li>}
                          {selectedAnalysis.dataCompleteness < 80 && <li>Complete more profile information</li>}
                          {selectedAnalysis.sleepHours !== '7-8' && selectedAnalysis.sleepHours !== '>8' && <li>Improve sleep habits</li>}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 text-center text-slate-500">
                    <p>No profile data available for this student yet.</p>
                    <p className="text-xs mt-2">Student should complete their profile in the system.</p>
                  </div>
                )}
              </div>
            )}

            {/* Footer actions */}
            <div className="mt-6 flex gap-4">
              <Link to="/login" className="px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-lg">View as Student</Link>
              <Link to="/admin-login" className="px-6 py-3 border rounded-lg">Logout</Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
