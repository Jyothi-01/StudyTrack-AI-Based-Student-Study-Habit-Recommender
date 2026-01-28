import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StudentNav from "@/components/StudentNav";

type SubjectRow = { name: string; score: string; difficulty: "Easy" | "Manageable" | "Hard" | "Very Hard" };

export default function StudentDetails() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<SubjectRow[]>([
    { name: "", score: "", difficulty: "Manageable" },
    { name: "", score: "", difficulty: "Manageable" },
    { name: "", score: "", difficulty: "Manageable" },
    { name: "", score: "", difficulty: "Manageable" },
    { name: "", score: "", difficulty: "Manageable" },
  ]);

  const [overwhelmingTopic, setOverwhelmingTopic] = useState("");
  const [hardSubjectChoice, setHardSubjectChoice] = useState("");
  const [hardSubjectDetails, setHardSubjectDetails] = useState("");
  const [hardSubjectIssues, setHardSubjectIssues] = useState<string[]>([]);
  const [prepMethods, setPrepMethods] = useState<string[]>([]);
  const [sessionLength, setSessionLength] = useState("25-45");
  const [breakActivities, setBreakActivities] = useState<string[]>([]);
  const [distraction, setDistraction] = useState("");
  const [sleepHours, setSleepHours] = useState("7-8");
  const [feelRested, setFeelRested] = useState("yes");
  const [sleepTime, setSleepTime] = useState("10-12");
  const [physicalFreq, setPhysicalFreq] = useState("rarely");
  const [physicalRareReason, setPhysicalRareReason] = useState("");
  const [marksCostFactors, setMarksCostFactors] = useState<string[]>([]);
  const [studyLocation, setStudyLocation] = useState("");
  const [delayReason, setDelayReason] = useState("");
  const [stressLevel, setStressLevel] = useState(5);
  const [productiveTime, setProductiveTime] = useState("Morning");
  const [submitted, setSubmitted] = useState(false);

  const toggleArray = (arr: string[], setter: (s: string[]) => void, value: string) => {
    if (arr.includes(value)) setter(arr.filter((a) => a !== value));
    else setter([...arr, value]);
  };

  const handleSubjectChange = (idx: number, key: keyof SubjectRow, value: any) => {
    const copy = [...subjects];
    (copy[idx] as any)[key] = value;
    setSubjects(copy);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const profile = {
      survey: {
        subjects,
        overwhelmingTopic,
        hardSubjectChoice,
        hardSubjectDetails,
        hardSubjectIssues,
        prepMethods,
        sessionLength,
        breakActivities,
        distraction,
        marksCostFactors,
        studyLocation,
        delayReason,
        sleepHours,
        feelRested,
        sleepTime,
        physicalFreq,
        physicalRareReason,
        stressLevel,
        productiveTime,
      },
    };
    try {
      localStorage.setItem("studentProfile", JSON.stringify(profile));
    } catch (err) {
      console.error("Failed saving profile", err);
    }
    setSubmitted(true);
    setTimeout(() => navigate("/ai-recommendations"), 600);
  };

  return (
    <div className="min-h-screen bg-background">
      <StudentNav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Study Snapshot</h1>
              <p className="text-muted-foreground">Answer honestly — this helps us design a plan that fits you.</p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4">Academic Pulse</h2>
              <div className="space-y-3">
                {subjects.map((s, i) => (
                  <div key={i} className="grid grid-cols-12 gap-3 items-center">
                    <input
                      className="col-span-5 px-3 py-2 border border-border rounded"
                      placeholder={`Subject ${i + 1}`}
                      value={s.name}
                      onChange={(e) => handleSubjectChange(i, "name", e.target.value)}
                    />
                    <input
                      className="col-span-2 px-3 py-2 border border-border rounded"
                      placeholder="Score %"
                      value={s.score}
                      onChange={(e) => handleSubjectChange(i, "score", e.target.value)}
                    />
                    <select
                      className="col-span-4 px-3 py-2 border border-border rounded"
                      value={s.difficulty}
                      onChange={(e) => handleSubjectChange(i, "difficulty", e.target.value as any)}
                    >
                      <option>Easy</option>
                      <option>Manageable</option>
                      <option>Hard</option>
                      <option>Very Hard</option>
                    </select>
                    <button type="button" onClick={() => { if (subjects.length>1) { const c=[...subjects]; c.splice(i,1); setSubjects(c);} }} className="col-span-1 text-sm text-red-500">Remove</button>
                  </div>
                ))}
                <div>
                  <button type="button" onClick={() => setSubjects([...subjects, { name: "", score: "", difficulty: "Manageable" }])} className="text-sm px-3 py-2 bg-muted rounded">+ Add subject</button>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-foreground mb-2">Describe your hardest subject</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-2">
                  <select value={hardSubjectChoice} onChange={(e)=>setHardSubjectChoice(e.target.value)} className="col-span-1 px-3 py-2 border border-border rounded">
                    <option value="">Select subject (optional)</option>
                    {subjects.map((s, idx)=> <option key={idx} value={s.name||`Subject ${idx+1}`}>{s.name || `Subject ${idx+1}`}</option>)}
                    <option value="Other">Other</option>
                  </select>
                  <input className="col-span-2 px-3 py-2 border border-border rounded" placeholder="If 'Other', name it here" value={overwhelmingTopic} onChange={(e)=>setOverwhelmingTopic(e.target.value)} />
                </div>
                <textarea rows={4} className="w-full px-3 py-2 border border-border rounded" placeholder="Describe what makes this subject hard, which topics, what you've tried, and how you'd like help" value={hardSubjectDetails} onChange={(e)=>setHardSubjectDetails(e.target.value)} />
                <div className="mt-3 text-sm">
                  <div className="font-medium mb-1">Common reasons this subject is hard (check all that apply)</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      'Too much theory/memorization.',
                      'Complex math/formulas.',
                      'Teacher/Material is confusing.',
                    ].map((opt)=> (
                      <label key={opt} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={hardSubjectIssues.includes(opt)} onChange={()=> toggleArray(hardSubjectIssues, setHardSubjectIssues, opt)} /> <span>{opt}</span></label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-foreground mb-2">How do you currently prepare for exams? (check all that apply)</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    "Re-reading textbook chapters",
                    "Highlighting notes",
                    "Solving practice problems / past papers",
                    "Teaching the concept to someone else",
                    "Flashcards / Spaced Repetition",
                    "Watching video tutorials",
                  ].map((opt) => (
                    <label key={opt} className="flex items-center gap-2">
                      <input type="checkbox" checked={prepMethods.includes(opt)} onChange={() => toggleArray(prepMethods, setPrepMethods, opt)} />
                      <span className="text-sm">{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4">Exam Performance</h2>
              <div className="text-sm mb-3">What usually costs you the most marks in exams? (select one or more)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  "I run out of time.",
                  "I make silly calculation/reading errors.",
                  "I go blank/forget things I studied.",
                  "I didn't study the right topics.",
                ].map((opt)=> (
                  <label key={opt} className="flex items-center gap-2"><input type="checkbox" checked={marksCostFactors.includes(opt)} onChange={()=> toggleArray(marksCostFactors, setMarksCostFactors, opt)} /> <span className="text-sm">{opt}</span></label>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4">Study Context</h2>
              <div className="mb-4">
                <div className="text-sm mb-2">Where do you primarily study?</div>
                <div className="space-y-2 text-sm">
                  {[
                    'At a dedicated desk/table',
                    'On my bed',
                    'In the living room / Shared space',
                    'Library / School',
                  ].map((opt)=> (
                    <label key={opt} className="flex items-center gap-2"><input type="radio" name="studyLocation" checked={studyLocation===opt} onChange={()=>setStudyLocation(opt)} /> <span>{opt}</span></label>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-sm mb-2">When you delay starting a study session, what is the main reason?</div>
                <div className="space-y-2 text-sm">
                  {[
                    {v: 'Fear', t: 'The subject is too hard/scary (Fear)'},
                    {v: 'Boredom', t: 'The subject is boring (Lack of interest)'},
                    {v: 'Overwhelm', t: "I don't know where to start (Overwhelm)"},
                    {v: 'Fatigue', t: "I'm just tired (Fatigue)"},
                  ].map((opt)=> (
                    <label key={opt.v} className="flex items-center gap-2"><input type="radio" name="delayReason" checked={delayReason===opt.v} onChange={()=>setDelayReason(opt.v)} /> <span>{opt.t}</span></label>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4">Study Mechanics</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm mb-2">Typical study session length</label>
                  <select value={sessionLength} onChange={(e) => setSessionLength(e.target.value)} className="w-full px-3 py-2 border border-border rounded">
                    <option value="<20">Less than 20 mins</option>
                    <option value="25-45">25–45 mins</option>
                    <option value="1-2">1–2 hours</option>
                    <option value=">3">3+ hours</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm mb-2">Break activities</label>
                  <div className="space-y-2">
                    {['Scroll social media / Phone','Walk / Stretch / Exercise','Eat / Snack','Nap','I don\'t usually take breaks'].map((b)=> (
                      <label key={b} className="flex items-center gap-2"><input type="checkbox" checked={breakActivities.includes(b)} onChange={()=>toggleArray(breakActivities,setBreakActivities,b)} /> <span className="text-sm">{b}</span></label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">Biggest distraction</label>
                  <select value={distraction} onChange={(e)=>setDistraction(e.target.value)} className="w-full px-3 py-2 border border-border rounded">
                    <option value="">Select...</option>
                    <option value="Phone notifications">Phone notifications</option>
                    <option value="Noise">Noise in the environment</option>
                    <option value="Daydreaming">Daydreaming / Lack of focus</option>
                    <option value="Interruptions">Family / Friends interruptions</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4">Physical Engine</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-2">Hours of sleep per night</label>
                  <select value={sleepHours} onChange={(e)=>setSleepHours(e.target.value)} className="w-full px-3 py-2 border border-border rounded">
                    <option value="<5">Less than 5 hours</option>
                    <option value="5-6">5–6 hours</option>
                    <option value="7-8">7–8 hours</option>
                    <option value=">=9">9+ hours</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-2">Do you feel rested?</label>
                  <select value={feelRested} onChange={(e)=>setFeelRested(e.target.value)} className="w-full px-3 py-2 border border-border rounded">
                    <option value="yes">Yes, usually energetic.</option>
                    <option value="no">No, I usually feel groggy or tired.</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-2">Typical sleep time</label>
                  <select value={sleepTime} onChange={(e)=>setSleepTime(e.target.value)} className="w-full px-3 py-2 border border-border rounded">
                    <option value="<10">Before 10 PM</option>
                    <option value="10-12">10 PM – 12 AM</option>
                    <option value=">12">After 12 AM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-2">Physical activity frequency</label>
                  <select value={physicalFreq} onChange={(e)=>setPhysicalFreq(e.target.value)} className="w-full px-3 py-2 border border-border rounded">
                    <option value="daily">Daily</option>
                    <option value="3-4">3-4 times a week</option>
                    <option value="weekly">Once a week</option>
                    <option value="rarely">Rarely / Never</option>
                  </select>
                </div>
              </div>
              {physicalFreq === 'rarely' && (
                <div className="mt-3">
                  <label className="block text-sm mb-2">If rarely, why?</label>
                  <select value={physicalRareReason} onChange={(e)=>setPhysicalRareReason(e.target.value)} className="w-60 px-3 py-2 border border-border rounded text-sm">
                    <option value="">Select reason...</option>
                    <option value="No time">No time</option>
                    <option value="Too tired">Too tired</option>
                    <option value="Hate sports">Hate sports</option>
                  </select>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl p-6 border border-border">
              <h2 className="text-lg font-semibold mb-4">Mental State</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-2">Stress level (1 = relaxed, 10 = panic)</label>
                  <input type="range" min={1} max={10} value={stressLevel} onChange={(e)=>setStressLevel(Number(e.target.value))} />
                  <div className="text-sm text-muted-foreground">{stressLevel}</div>
                </div>
                <div>
                  <label className="block text-sm mb-2">Most productive time</label>
                  <select value={productiveTime} onChange={(e)=>setProductiveTime(e.target.value)} className="w-full px-3 py-2 border border-border rounded">
                    <option>Early Morning</option>
                    <option>Afternoon</option>
                    <option>Evening</option>
                    <option>Late Night</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button type="submit" className="flex-1 py-3 bg-gradient-to-r from-primary to-secondary text-white font-semibold rounded-lg">Submit</button>
              <button type="button" onClick={()=>navigate('/student-dashboard')} className="px-6 py-3 border border-border rounded">Skip</button>
            </div>
          </form>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✓</span>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Saved — preparing recommendations</h2>
          </div>
        )}
      </div>
    </div>
  );
}
