export type Profile = any;

export const roleMetadata: Record<string, any> = {
  "Frontend Dev": {
    title: "Frontend Developer",
    skills: ["HTML", "CSS", "JavaScript", "React", "Accessibility"],
    duration: "1-3 Years",
    jobOutlook: "Excellent",
    salaryRange: "$60k - $120k",
    description: "Build web interfaces and user experiences.",
  },
  "Mobile App Dev": {
    title: "Mobile App Developer",
    skills: ["Kotlin/Swift", "React Native", "Mobile UI", "APIs"],
    duration: "1-3 Years",
    jobOutlook: "Strong",
    salaryRange: "$60k - $130k",
    description: "Build native and cross-platform mobile applications.",
  },
  "Product Manager": {
    title: "Product Manager",
    skills: ["Roadmapping", "User Research", "Prioritization"],
    duration: "2-4 Years",
    jobOutlook: "Strong",
    salaryRange: "$70k - $140k",
    description: "Define product vision and coordinate teams.",
  },
  "Full Stack Dev": {
    title: "Full Stack Developer",
    skills: ["Frontend", "Backend", "Databases", "APIs"],
    duration: "2-4 Years",
    jobOutlook: "Excellent",
    salaryRange: "$70k - $150k",
    description: "Work across front-end and back-end systems.",
  },
  "QA Automation": {
    title: "QA Automation Engineer",
    skills: ["Testing", "Scripting", "CI/CD"],
    duration: "1-3 Years",
    jobOutlook: "Good",
    salaryRange: "$50k - $100k",
    description: "Automate quality checks and regressions.",
  },
  "Backend Dev": {
    title: "Backend Developer",
    skills: ["Node.js", "Databases", "APIs", "System Design"],
    duration: "2-4 Years",
    jobOutlook: "Excellent",
    salaryRange: "$70k - $140k",
    description: "Design and implement server-side logic.",
  },
  "Software Engineer": {
    title: "Software Engineer",
    skills: ["Algorithms", "Data Structures", "System Design"],
    duration: "2-4 Years",
    jobOutlook: "Excellent",
    salaryRange: "$80k - $150k",
    description: "Generalist engineering roles across domains.",
  },
  "Blockchain Dev": {
    title: "Blockchain Developer",
    skills: ["Smart Contracts", "Distributed Systems", "Cryptography"],
    duration: "2-4 Years",
    jobOutlook: "Niche - Good",
    salaryRange: "$80k - $160k",
    description: "Build decentralized applications and protocols.",
  },
  "Data Engineer": {
    title: "Data Engineer",
    skills: ["ETL", "Pipelines", "Cloud Data", "SQL"],
    duration: "2-4 Years",
    jobOutlook: "Excellent",
    salaryRange: "$80k - $140k",
    description: "Build and maintain data infrastructure.",
  },
  "Data Scientist": {
    title: "Data Scientist",
    skills: ["Python", "Statistics", "ML", "Modeling"],
    duration: "2-4 Years",
    jobOutlook: "Excellent",
    salaryRange: "$80k - $150k",
    description: "Build predictive models and analyses.",
  },
  "Data Analyst": {
    title: "Data Analyst",
    skills: ["SQL", "BI Tools", "Visualization"],
    duration: "1-3 Years",
    jobOutlook: "Strong",
    salaryRange: "$50k - $110k",
    description: "Analyze data and produce reports/insights.",
  },
  "SRE": {
    title: "Site Reliability Engineer (SRE)",
    skills: ["Systems", "Monitoring", "Incident Response"],
    duration: "2-4 Years",
    jobOutlook: "Strong",
    salaryRange: "$90k - $160k",
    description: "Ensure uptime, reliability and scalability.",
  },
  "Tech Consultant": {
    title: "Technical Consultant",
    skills: ["Architecture", "Advisory", "Communication"],
    duration: "2-5 Years",
    jobOutlook: "Good",
    salaryRange: "$70k - $140k",
    description: "Advise companies on technical solutions.",
  },
  "DevOps": {
    title: "DevOps Engineer",
    skills: ["CI/CD", "Automation", "Cloud"],
    duration: "1-3 Years",
    jobOutlook: "Strong",
    salaryRange: "$80k - $140k",
    description: "Improve deployment speed and reliability.",
  },
  "Sales Engineer": {
    title: "Sales Engineer (Pre-Sales)",
    skills: ["Communication", "Demo", "Product Knowledge"],
    duration: "1-3 Years",
    jobOutlook: "Good",
    salaryRange: "$60k - $130k",
    description: "Bridge sales and technical teams.",
  },
  "Developer Advocate": {
    title: "Developer Advocate (DevRel)",
    skills: ["Speaking", "Content", "Community"],
    duration: "1-3 Years",
    jobOutlook: "Good",
    salaryRange: "$60k - $130k",
    description: "Represent products to developer communities.",
  },
};

export const technicalImpactMap: Record<string, { high: string[]; medium: string[] }> = {
  "User Interface (UI) Design": { high: ["Frontend Dev", "Mobile App Dev", "Product Manager"], medium: ["Full Stack Dev", "QA Automation"] },
  "Algorithmic Logic": { high: ["Backend Dev", "Software Engineer", "Blockchain Dev"], medium: ["Full Stack Dev", "Data Engineer"] },
  "Statistical Analysis & Math": { high: ["Data Scientist", "Data Analyst"], medium: ["Data Engineer", "Business Analyst"] },
  "System Architecture": { high: ["Backend Dev", "Data Engineer", "Blockchain Dev"], medium: ["Full Stack Dev", "SRE", "Tech Consultant"] },
  "Infrastructure & Cloud": { high: ["DevOps", "SRE"], medium: ["Data Engineer", "Backend Dev"] },
  "Automation": { high: ["QA Automation", "DevOps"], medium: ["SRE", "Software Engineer"] },
  "Communication & Storytelling": { high: ["Sales Engineer", "Developer Advocate", "Business Analyst"], medium: ["Product Manager", "Tech Consultant"] },
  "Strategic Planning": { high: ["Product Manager", "Tech Consultant"], medium: ["Business Analyst", "Sales Engineer"] },
};

export const interestImpactMap: Record<string, { high: string[]; medium: string[] }> = {
  "Visual Building": { high: ["Frontend Dev", "Mobile App Dev"], medium: ["Full Stack Dev", "Product Manager"] },
  "Under-the-Hood Logic": { high: ["Backend Dev", "Blockchain Dev", "Software Engineer"], medium: ["Data Engineer", "SRE"] },
  "Data Discovery": { high: ["Data Scientist", "Data Analyst"], medium: ["Data Engineer", "Business Analyst"] },
  "System Health": { high: ["SRE", "DevOps"], medium: ["Backend Dev", "QA Automation"] },
  "Breaking Things": { high: ["QA Automation"], medium: ["SRE", "DevOps"] },
  "Bridging Gaps": { high: ["Business Analyst", "Product Manager", "Tech Consultant"], medium: ["Sales Engineer"] },
  "Teaching & Evangelism": { high: ["Developer Advocate"], medium: ["Tech Consultant", "Sales Engineer"] },
  "Selling Solutions": { high: ["Sales Engineer"], medium: ["Tech Consultant", "Developer Advocate"] },
};

export const roleSkillMap: Record<string, string[]> = {
  "Frontend Dev": ["HTML & CSS", "JavaScript", "React", "Accessibility", "UI/UX Patterns"],
  "Mobile App Dev": ["Kotlin/Swift", "React Native", "Mobile UI Patterns", "Device APIs", "Testing on Devices"],
  "Product Manager": ["Roadmapping", "User Research", "Prioritization", "Metrics & OKRs"],
  "Full Stack Dev": ["Frontend Frameworks", "Node.js/Backend APIs", "Databases", "Deployment"],
  "QA Automation": ["Test Automation", "Scripting", "CI/CD", "Test Design"],
  "Backend Dev": ["APIs & Microservices", "Databases", "System Design", "Performance"],
  "Software Engineer": ["Algorithms", "Data Structures", "System Design", "Coding Best Practices"],
  "Blockchain Dev": ["Smart Contracts", "Distributed Systems", "Cryptography", "Security Audits"],
  "Data Engineer": ["ETL & Pipelines", "Cloud Data", "SQL & NoSQL", "Data Modeling"],
  "Data Scientist": ["Statistics", "Machine Learning", "Python", "Modeling"],
  "Data Analyst": ["SQL", "BI Tools", "Dashboards", "Storytelling with Data"],
  "SRE": ["Monitoring", "Incident Response", "Capacity Planning", "Reliability Engineering"],
  "Tech Consultant": ["Architecture Patterns", "Communication", "Solution Design"],
  "DevOps": ["CI/CD", "Infrastructure as Code", "Containerization", "Observability"],
  "Sales Engineer": ["Demos", "Solution Design", "Communication"],
  "Developer Advocate": ["Content Creation", "Community Building", "Demos & Talks"],
};

export function computeScores(profile: Profile) {
  const roles = Object.keys(roleSkillMap);
  const scores: Record<string, number> = {};
  roles.forEach((r) => (scores[r] = 0));

  const techs: string[] = profile?.technicalStrengths || [];
  const interests: string[] = profile?.professionalInterests || [];

  techs.forEach((t) => {
    const mapping = technicalImpactMap[t];
    if (!mapping) return;
    mapping.high.forEach((r) => (scores[r] = (scores[r] || 0) + 2));
    mapping.medium.forEach((r) => (scores[r] = (scores[r] || 0) + 1));
  });

  interests.forEach((i) => {
    const mapping = interestImpactMap[i];
    if (!mapping) return;
    mapping.high.forEach((r) => (scores[r] = (scores[r] || 0) + 2));
    mapping.medium.forEach((r) => (scores[r] = (scores[r] || 0) + 1));
  });

  // Tie-breakers heuristics
  const prefs: string[] = profile?.preferences || [];
  const workStyles: string[] = profile?.workStyles || [];
  const idealDay: string = (profile?.idealDay || "").toLowerCase();
  const projectHighlights: string = (profile?.projectHighlights || "").toLowerCase();

  // Full Stack bias: if both UI and Algorithmic selected
  if (techs.includes("User Interface (UI) Design") && techs.includes("Algorithmic Logic")) {
    scores["Full Stack Dev"] = (scores["Full Stack Dev"] || 0) + 2;
  }

  // Frontend vs Mobile: keyword check
  if ((projectHighlights + " " + idealDay).match(/mobile|ios|android|camera|gps|sensors/)) {
    scores["Mobile App Dev"] += 1;
  }
  if ((projectHighlights + " " + idealDay).match(/web|browser|chrome|safari|dom|html|css/)) {
    scores["Frontend Dev"] += 1;
  }

  // Data roles disambiguation
  if (prefs.includes("Building New Features (Creation)") || (idealDay.includes("pipeline") || idealDay.includes("architecture"))) {
    scores["Data Engineer"] += 1;
  }
  if (prefs.includes("Analyzing Data (Data Science/Analytics)") || idealDay.includes("machine learning") || idealDay.includes("model")) {
    scores["Data Scientist"] += 1;
  }
  if (prefs.includes("Writing Code (Software Engineering)") && idealDay.includes("dash")) {
    scores["Data Analyst"] += 1;
  }

  // DevOps vs SRE
  if (workStyles.includes("Structured & Precise") || interests.includes("System Health")) {
    scores["SRE"] += 1;
  }
  if (interests.includes("Automation") || (interests.includes("System Health") && workStyles.includes("Dynamic & Social"))) {
    scores["DevOps"] += 1;
  }

  // Preferences boost
  if (prefs.includes("Frontend (Visuals/Interaction)")) scores["Frontend Dev"] += 1;
  if (prefs.includes("Backend (Data processing/Server logic)")) scores["Backend Dev"] += 1;

  return scores;
}

export function buildRecommendations(profile: Profile) {
  const scores = computeScores(profile);
  const arr = Object.keys(scores)
    .map((role) => ({
      id: role,
      title: roleMetadata[role]?.title || role,
      score: scores[role],
      skills: roleSkillMap[role] || [],
      duration: roleMetadata[role]?.duration || "",
      jobOutlook: roleMetadata[role]?.jobOutlook || "",
      salaryRange: roleMetadata[role]?.salaryRange || "",
      description: roleMetadata[role]?.description || "",
    }))
    .sort((a, b) => b.score - a.score);

  const max = arr.length ? arr[0].score || 1 : 1;
  const normalized = arr.map((r) => ({
    ...r,
    matchScore: Math.round((r.score / (max || 1)) * 100),
  }));

  const topScore = normalized[0]?.matchScore || 0;
  return normalized.map((r) => ({ ...r, isBestFit: r.matchScore === topScore && topScore > 0 }));
}

// Helper: Map productive time string to actual hours
function getPeakHours(timeString: string): { start: number; end: number } {
  const lower = timeString.toLowerCase();
  if (lower.includes("early") || lower.includes("morning")) return { start: 8, end: 11 };
  if (lower.includes("afternoon")) return { start: 14, end: 17 }; // 2 PM - 5 PM
  if (lower.includes("night") || lower.includes("evening")) return { start: 19, end: 22 }; // 7 PM - 10 PM
  if (lower.includes("late night")) return { start: 20, end: 23 }; // 8 PM - 11 PM
  return { start: 10, end: 12 }; // Default: 10 AM - 12 PM
}

// Helper: Parse sleep time to get wake-up time
function getWakeUpTime(sleepTime: string, sleepHours: string): number {
  // Parse sleep time (e.g., "10-12" means sleep at 10 PM - 12 AM, convert to 24h)
  const sleepRange = sleepTime.split("-").map(s => {
    const num = parseInt(s.trim());
    // Assume PM if between 1-12, convert to 24h
    return num >= 1 && num <= 12 ? num + 12 : num;
  });
  const sleepStart = sleepRange[0] || 22; // Default 10 PM (22:00)
  
  // Parse sleep duration (e.g., "7-8" means 7-8 hours)
  const durationRange = sleepHours.split("-").map(s => parseInt(s.trim()));
  const avgDuration = durationRange.length > 1 
    ? (durationRange[0] + durationRange[1]) / 2 
    : (durationRange[0] || 7);
  
  // Calculate wake-up time (add 1 hour buffer)
  let wakeUp = sleepStart + avgDuration + 1;
  if (wakeUp >= 24) wakeUp -= 24;
  
  // Ensure reasonable wake-up time (between 7 AM and 10 AM)
  return Math.max(7, Math.min(wakeUp, 10));
}

// Helper: Format hour to time string
function formatTime(hour: number, duration: number): string {
  const startHour = Math.floor(hour);
  const startMin = Math.round((hour - startHour) * 60);
  const endHour = Math.floor(hour + duration);
  const endMin = Math.round((hour + duration - endHour) * 60);
  
  const formatHour = (h: number, m: number) => {
    const period = h >= 12 ? "PM" : "AM";
    const displayHour = h > 12 ? h - 12 : (h === 0 ? 12 : h);
    return `${displayHour}:${m.toString().padStart(2, '0')} ${period}`;
  };
  
  return `${formatHour(startHour, startMin)} - ${formatHour(endHour, endMin)}`;
}

// Helper: Determine task type based on user issues
function getTaskType(hardSubjectIssues: string[], marksCostFactors: string[], delayReason: string): string {
  const issues = [...hardSubjectIssues, ...marksCostFactors].join(" ").toLowerCase();
  const delay = delayReason.toLowerCase();
  
  if (issues.includes("complex") || issues.includes("math") || issues.includes("problem")) {
    return "🔥 Practice Problems (No Reading)";
  }
  if (issues.includes("theory") || issues.includes("memor") || issues.includes("remember")) {
    return "🔥 Active Recall / Flashcards";
  }
  if (delay.includes("time") || issues.includes("time") || marksCostFactors.some(f => f.toLowerCase().includes("time"))) {
    return "🔥 Timed Speed Drill";
  }
  if (issues.includes("understand") || issues.includes("concept")) {
    return "🔥 Deep Study & Concept Building";
  }
  return "🔥 Deep Study";
}

// Helper: Get easiest subjects (for Bronze zone)
function getEasySubjects(subjects: any[]): string[] {
  if (!subjects || subjects.length === 0) return [];
  
  return subjects
    .filter(s => s && s.name && s.name.trim() !== "")
    .filter(s => s.difficulty === "Easy" || s.difficulty === "Manageable")
    .map(s => s.name);
}

// Helper: Get hardest subject
function getHardestSubject(subjects: any[]): string {
  if (!subjects || subjects.length === 0) return "Study";
  
  const hardSubjects = subjects
    .filter(s => s && s.name && s.name.trim() !== "")
    .filter(s => s.difficulty === "Hard" || s.difficulty === "Very Hard")
    .sort((a, b) => {
      const order = { "Very Hard": 2, "Hard": 1, "Manageable": 0, "Easy": 0 };
      return order[b.difficulty as keyof typeof order] - order[a.difficulty as keyof typeof order];
    });
  
  return hardSubjects[0]?.name || subjects.find(s => s && s.name)?.name || "Study";
}

// Energy-mapping algorithm: Generate smart schedule based on user profile
function generateSmartSchedule(userProfile: any, dayName: string, isWeekend: boolean): any[] {
  const survey = userProfile?.survey || {};
  const subjects = survey.subjects || [];
  
  // Step 1: Configuration
  const productiveTime = survey.productiveTime || "Morning";
  const peakHours = getPeakHours(productiveTime);
  const wakeUpTime = getWakeUpTime(survey.sleepTime || "10-12", survey.sleepHours || "7-8");
  
  // Step 2: Set rhythm (block duration)
  const sessionLength = survey.sessionLength || "25-45";
  const isShortSession = sessionLength.includes("25") || sessionLength.includes("30");
  const blockDuration = isShortSession ? 0.75 : 1.5; // 45 mins or 90 mins
  const breakDuration = isShortSession ? 0.17 : 0.25; // 10 mins or 15 mins
  
  // Step 3: Get hardest subject and task type
  const hardestSubject = getHardestSubject(subjects);
  const taskType = getTaskType(
    survey.hardSubjectIssues || [],
    survey.marksCostFactors || [],
    survey.delayReason || ""
  );
  
  // Step 4: Get other subjects for filling
  const easySubjects = getEasySubjects(subjects);
  const allSubjects = subjects.filter(s => s && s.name && s.name.trim() !== "").map(s => s.name);
  
  // Fallback if no subjects
  if (allSubjects.length === 0) {
    allSubjects.push("Study", "Review", "Practice");
  }
  
  // Step 5: Stress level affects schedule density
  const stressLevel = survey.stressLevel || 5;
  const densityFactor = stressLevel > 7 ? 0.7 : stressLevel < 4 ? 1.0 : 0.85; // Leave 30% empty if high stress
  
  const sessions: any[] = [];
  let currentHour = Math.max(wakeUpTime, 9); // Start at wake-up time or 9 AM
  const endHour = isWeekend ? 18 : 20; // Earlier end on weekends
  
  let sessionCount = 0;
  const maxSessions = isWeekend ? 3 : Math.floor((endHour - currentHour) / (blockDuration + breakDuration) * densityFactor);
  
  while (currentHour < endHour && sessionCount < maxSessions) {
    // Check if we need lunch break
    if (!isWeekend && currentHour >= 12 && currentHour < 13) {
      sessions.push({
        time: formatTime(12, 1),
        subject: "Lunch Break",
        type: "break",
        tag: "break"
      });
      currentHour = 13;
      continue;
    }
    
    // Determine energy zone
    const isGoldenZone = currentHour >= peakHours.start && currentHour <= peakHours.end;
    const isSilverZone = currentHour >= peakHours.start - 2 && currentHour <= peakHours.end + 2 && !isGoldenZone;
    const isBronzeZone = !isGoldenZone && !isSilverZone;
    
    let subject: string;
    let type: string;
    let tag: string;
    
    if (isGoldenZone) {
      // 🔥 Golden Zone: Hardest Subject & New Concepts
      subject = `${hardestSubject} — ${taskType}`;
      type = "learning";
      tag = "deep-work";
    } else if (isSilverZone) {
      // ⚖️ Silver Zone: Practice Problems & Assignments
      // Rotate through subjects, prioritizing manageable/easy ones
      let practiceSubject: string;
      if (easySubjects.length > 0) {
        practiceSubject = easySubjects[sessionCount % easySubjects.length];
      } else if (allSubjects.length > 0) {
        // Use all subjects but skip the hardest one (already in golden zone)
        const otherSubjects = allSubjects.filter(s => s !== hardestSubject);
        practiceSubject = otherSubjects.length > 0 
          ? otherSubjects[sessionCount % otherSubjects.length]
          : allSubjects[sessionCount % allSubjects.length];
      } else {
        practiceSubject = "Study";
      }
      subject = `${practiceSubject} — Practice & Exercises`;
      type = "practice";
      tag = "practice";
    } else {
      // 🍃 Bronze Zone: Review, Flashcards, & Logistics
      // Rotate through subjects for review
      let reviewSubject: string;
      if (easySubjects.length > 0) {
        reviewSubject = easySubjects[sessionCount % easySubjects.length];
      } else if (allSubjects.length > 0) {
        // Use all subjects for review
        reviewSubject = allSubjects[sessionCount % allSubjects.length];
      } else {
        reviewSubject = "Study";
      }
      subject = `${reviewSubject} — Review & Flashcards`;
      type = "revision";
      tag = "review";
    }
    
    sessions.push({
      time: formatTime(currentHour, blockDuration),
      subject,
      type,
      tag
    });
    
    currentHour += blockDuration + breakDuration;
    sessionCount++;
    
    // Add short break between sessions (except last one)
    if (currentHour < endHour && sessionCount < maxSessions && !isWeekend) {
      const breakTime = isShortSession ? 0.08 : 0.17; // 5 mins or 10 mins
      currentHour += breakTime;
    }
  }
  
  return sessions;
}

export function generateSchedulesForTopRoles(profile: Profile, initialWeekly: any[], topN = 3) {
  const scores = computeScores(profile);
  const sortedRoles = Object.keys(scores).sort((a, b) => (scores[b] || 0) - (scores[a] || 0));
  const topRoles = sortedRoles.slice(0, topN);
  const schedulesMap: Record<string, any[]> = {};
  const habitsMap: Record<string, any[]> = {};

  // Get user profile from survey data
  const userProfile = profile?.survey ? { survey: profile.survey } : profile;
  const survey = userProfile?.survey || {};
  const userSubjects = survey.subjects || [];

  // First, create a "My Subjects" schedule using actual user subjects
  if (userSubjects.length > 0) {
    const mySubjectsSchedule = initialWeekly.map((dayObj, dayIdx) => {
      const isWeekend = dayIdx >= 5;
      const sessions = generateSmartSchedule(userProfile, dayObj.day, isWeekend);
      return { day: dayObj.day, sessions };
    });

    schedulesMap["My Subjects"] = mySubjectsSchedule;

    // Generate personalized habits based on user profile
    const sessionLength = survey.sessionLength || "25-45";
    const isShortSession = sessionLength.includes("25") || sessionLength.includes("30");
    const hardestSubject = getHardestSubject(userSubjects);
    
    habitsMap["My Subjects"] = [
      { 
        title: "🔥 Golden Zone Focus", 
        duration: isShortSession ? "45 minutes" : "90 minutes", 
        tasks: ["Deep study on hardest subject", "New concepts & problem solving"], 
        benefit: `Maximize peak energy for ${hardestSubject}`, 
        icon: "🔥" 
      },
      { 
        title: "⚖️ Silver Zone Practice", 
        duration: isShortSession ? "30 minutes" : "60 minutes", 
        tasks: ["Practice problems", "Assignments & exercises"], 
        benefit: "Build skills through active practice", 
        icon: "⚖️" 
      },
      { 
        title: "🍃 Bronze Zone Review", 
        duration: "20-30 minutes", 
        tasks: ["Review notes", "Flashcards", "Light reading"], 
        benefit: "Reinforce learning during low energy", 
        icon: "🍃" 
      },
      { 
        title: "Wellness Break", 
        duration: "15-20 minutes", 
        tasks: survey.breakActivities && survey.breakActivities.length > 0 
          ? survey.breakActivities.slice(0, 2)
          : ["Walk", "Stretch"], 
        benefit: "Sustain focus and health", 
        icon: "💪" 
      },
    ];
  }

  // Also generate role-based schedules for comparison (optional)
  topRoles.forEach((topRole) => {
    const skills = roleSkillMap[topRole] || [];
    
    // Generate schedule using energy-mapping algorithm (still uses user subjects)
    const generatedWeekly = initialWeekly.map((dayObj, dayIdx) => {
      const isWeekend = dayIdx >= 5;
      const sessions = generateSmartSchedule(userProfile, dayObj.day, isWeekend);
      return { day: dayObj.day, sessions };
    });

    schedulesMap[topRole] = generatedWeekly;
    
    // Generate personalized habits based on user profile
    const sessionLength = survey.sessionLength || "25-45";
    const isShortSession = sessionLength.includes("25") || sessionLength.includes("30");
    const hardestSubject = getHardestSubject(userSubjects);
    
    habitsMap[topRole] = [
      { 
        title: "🔥 Golden Zone Focus", 
        duration: isShortSession ? "45 minutes" : "90 minutes", 
        tasks: ["Deep study on hardest subject", "New concepts & problem solving"], 
        benefit: `Maximize peak energy for ${hardestSubject}`, 
        icon: "🔥" 
      },
      { 
        title: "⚖️ Silver Zone Practice", 
        duration: isShortSession ? "30 minutes" : "60 minutes", 
        tasks: ["Practice problems", "Assignments & exercises"], 
        benefit: "Build skills through active practice", 
        icon: "⚖️" 
      },
      { 
        title: "🍃 Bronze Zone Review", 
        duration: "20-30 minutes", 
        tasks: ["Review notes", "Flashcards", "Light reading"], 
        benefit: "Reinforce learning during low energy", 
        icon: "🍃" 
      },
      { 
        title: "Wellness Break", 
        duration: "15-20 minutes", 
        tasks: survey.breakActivities && survey.breakActivities.length > 0 
          ? survey.breakActivities.slice(0, 2)
          : ["Walk", "Stretch"], 
        benefit: "Sustain focus and health", 
        icon: "💪" 
      },
    ];
  });

  // Update topRoles to include "My Subjects" first if it exists
  const finalTopRoles = userSubjects.length > 0 
    ? ["My Subjects", ...topRoles]
    : topRoles;

  return { schedulesMap, habitsMap, topRoles: finalTopRoles };
}
