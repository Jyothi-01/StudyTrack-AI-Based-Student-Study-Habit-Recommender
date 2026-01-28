import React, { useEffect, useState } from "react";
import StudentNav from "@/components/StudentNav";
import { Link } from "react-router-dom";
import { generateSchedulesForTopRoles } from "@/lib/recommendation";

export default function ScheduleHabits() {
  const initialWeekly = [
    { day: "Monday", sessions: [] },
    { day: "Tuesday", sessions: [] },
    { day: "Wednesday", sessions: [] },
    { day: "Thursday", sessions: [] },
    { day: "Friday", sessions: [] },
    { day: "Saturday", sessions: [] },
    { day: "Sunday", sessions: [] },
  ];

  const defaultHabits = [
    { title: "Focused Skill Blocks", duration: "90 minutes", tasks: ["Deep study", "Active recall"], benefit: "Increase mastery" },
    { title: "Project Work", duration: "2 hours", tasks: ["Build a feature", "Integrate"], benefit: "Apply skills" },
    { title: "Wellness Break", duration: "20 minutes", tasks: ["Walk", "Stretch"], benefit: "Stay healthy" },
  ];

  const [generatedSchedules, setGeneratedSchedules] = useState<Record<string, any[]>>({});
  const [generatedHabits, setGeneratedHabits] = useState<Record<string, any[]>>({});
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [schedule, setSchedule] = useState<any[]>(initialWeekly);
  const [habits, setHabits] = useState<any[]>(defaultHabits);
  const [newSession, setNewSession] = useState<{ day: string; time: string; subject: string; type?: string }>(
    { day: "Monday", time: "", subject: "", type: "learning" }
  );
  const [currentDay, setCurrentDay] = useState<string>(initialWeekly[0].day);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [visibleMonth, setVisibleMonth] = useState<Date>(
    new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );
  const [hasProfile, setHasProfile] = useState<boolean>(false);
  const [editingSession, setEditingSession] = useState<{ day: string; idx: number; draft: any } | null>(null);
  const [studentId, setStudentId] = useState<string | number | null>(null);
  const [slotCount, setSlotCount] = useState<number>(4);
  const [slotTimes, setSlotTimes] = useState<string[]>(['09:00','12:00','15:00','18:00']);
  const [rotationStrategy, setRotationStrategy] = useState<'sequential'|'random'|'preferred'>('sequential');
  const [settingsVersion, setSettingsVersion] = useState<number>(0);

  // helper: parse time to minutes (used by sortSessions)
  const parseTimeToMinutes = (time: string | undefined) => {
    if (!time) return Infinity;
    const first = String(time).split("-")[0].trim();
    const m = first.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (m) {
      let hh = parseInt(m[1], 10);
      const mm = parseInt(m[2], 10);
      const ampm = m[3];
      if (ampm) {
        const up = ampm.toUpperCase();
        if (up === 'PM' && hh !== 12) hh += 12;
        if (up === 'AM' && hh === 12) hh = 0;
      }
      return hh * 60 + mm;
    }
    const m2 = first.match(/^(\d{1,2}):(\d{2})$/);
    if (m2) return parseInt(m2[1], 10) * 60 + parseInt(m2[2], 10);
    return Infinity;
  };

  const sortSessions = (sessions: any[]) => {
    return (sessions || []).slice().sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time));
  };

  const normalizeSchedule = (sched: any[]) => {
    if (!Array.isArray(sched)) return initialWeekly;
    return sched.map((d) => ({
      ...d,
      sessions: sortSessions((d.sessions || []).map((s: any) => ({ ...(s || {}), completed: s?.completed || false }))),
    }));
  };

  useEffect(() => {
    try {
      const rawProfile = localStorage.getItem("studentProfile");
      const savedSchedules = localStorage.getItem("roleSchedules");
      const savedHabits = localStorage.getItem("roleHabits");

      // If there's no saved student profile, treat the app as empty and show CTA
      if (!rawProfile) {
        setHasProfile(false);
        setGeneratedSchedules({});
        setGeneratedHabits({});
        setSelectedRole(null);
        setSchedule(initialWeekly);
        setHabits(defaultHabits);
        return;
      }

      setHasProfile(true);
      const profile = JSON.parse(rawProfile);

      // determine student id (persist if missing)
      let sid = profile?.id ?? profile?.studentId ?? null;
      if (!sid) {
        sid = Date.now();
        profile.id = sid;
        try { localStorage.setItem('studentProfile', JSON.stringify(profile)); } catch (e) {}
      }
      setStudentId(sid);

      // load per-student roleSchedules/habits if present, otherwise fall back to old keys
      try {
        const rawByStudent = JSON.parse(localStorage.getItem('roleSchedulesByStudent') || 'null');
        if (rawByStudent && rawByStudent[sid]) setGeneratedSchedules(rawByStudent[sid]);
        else if (savedSchedules) setGeneratedSchedules(JSON.parse(savedSchedules));
      } catch { if (savedSchedules) setGeneratedSchedules(JSON.parse(savedSchedules)); }
      try {
        const rawByStudentH = JSON.parse(localStorage.getItem('roleHabitsByStudent') || 'null');
        if (rawByStudentH && rawByStudentH[sid]) setGeneratedHabits(rawByStudentH[sid]);
        else if (savedHabits) setGeneratedHabits(JSON.parse(savedHabits));
      } catch { if (savedHabits) setGeneratedHabits(JSON.parse(savedHabits)); }

      const { schedulesMap, habitsMap, topRoles } = generateSchedulesForTopRoles(profile, initialWeekly, 3);

      // Build a 'My Subjects' role from the user's entered subjects (if any)
      let schedulesMapComputed = schedulesMap || {};
      let habitsMapComputed = habitsMap || {};

      const subjectObjs = profile?.survey?.subjects || [];
      const subjectNames = subjectObjs.map((s: any) => s.name?.trim()).filter(Boolean);
      if (subjectNames.length > 0) {
        // Build a responsive, rotating schedule from student subjects.
        // Approach:
        // - Use up to 4 time slots per day (or fewer if fewer subjects).
        // - Prioritize subjects based on score (lower score -> higher priority for focused study).
        // - Rotate assignment across days/weeks so subjects don't repeat in the same order each day.
        const mySched = initialWeekly.map((d) => ({ ...d, sessions: [] }));
        // load per-student settings if available
        try {
          const settings = JSON.parse(localStorage.getItem('studentScheduleSettings') || 'null') || {};
          const ssettings = settings[sid] || {};
          if (ssettings?.slotCount) setSlotCount(ssettings.slotCount);
          if (Array.isArray(ssettings?.slotTimes) && ssettings.slotTimes.length > 0) setSlotTimes(ssettings.slotTimes);
          if (ssettings?.rotationStrategy) setRotationStrategy(ssettings.rotationStrategy);
        } catch (e) {}

        const alternatingTimes = slotTimes && slotTimes.length > 0 ? slotTimes : ['09:00', '12:00', '15:00', '18:00'];
        const slotsPerDay = Math.min(alternatingTimes.length, Math.max(1, slotCount));

        // parse score helper
        const parseScore = (s: any) => {
          if (s == null) return 0;
          const str = String(s).trim().replace('%', '');
          const n = Number(str);
          return isNaN(n) ? 0 : Math.max(0, Math.min(100, n));
        };

        // attach score and original object
        const subjWithScore = subjectObjs.map((s: any) => ({ name: (s.name || '').trim(), score: parseScore(s.score), raw: s }));
        // sort by need: lower score -> higher need
        subjWithScore.sort((a: any, b: any) => a.score - b.score);

        // build sequence depending on rotation strategy
        const seq: any[] = [];
        if (rotationStrategy === 'random') {
          // create a shuffled sequence; repeat to fill week
          const base = subjWithScore.slice();
          const shuffle = (arr: any[]) => {
            for (let i = arr.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
          };
          while (seq.length < slotsPerDay * 7) {
            const sh = shuffle(base.slice());
            seq.push(...sh);
            if (base.length <= 1) break;
          }
        } else if (rotationStrategy === 'preferred') {
          // use student's preferred times to map subjects to slots if provided
          const preferred = (profile?.survey?.preferredTimes || []) as string[];
          // if preferredTimes present, try mapping by index
          for (let i = 0; i < slotsPerDay * 7; i++) {
            seq.push(subjWithScore[i % subjWithScore.length]);
          }
        } else {
          // sequential: repeat sorted subjects
          while (seq.length < slotsPerDay * 7) {
            for (const s of subjWithScore) seq.push(s);
            if (subjWithScore.length <= 1) break;
          }
        }

        // rotation offset based on week number so schedule changes over time
        const now = new Date();
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        const weekNum = Math.floor(((now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24) + startOfYear.getDay()) / 7);
        const offset = weekNum % Math.max(1, subjWithScore.length);

        mySched.forEach((dayObj, dayIdx) => {
          for (let slot = 0; slot < slotsPerDay; slot++) {
            const seqIdx = (dayIdx * slotsPerDay + slot + offset) % Math.max(1, seq.length);
            const subj = seq[seqIdx] || subjWithScore[seqIdx % subjWithScore.length];
            if (!subj) continue;
            // determine tag by score thresholds
            const tag = subj.raw?.difficulty === 'Very Hard' || subj.raw?.difficulty === 'Hard' || subj.score <= 40 ? 'deep-work'
              : (subj.raw?.difficulty === 'Manageable' || (subj.score > 40 && subj.score <= 75) ? 'practice' : 'review');
            dayObj.sessions.push({
              time: alternatingTimes[slot] || alternatingTimes[alternatingTimes.length - 1],
              subject: subj.name || 'Subject',
              type: 'learning',
              tag,
              completed: false
            });
          }
        });

        schedulesMapComputed = { ...(schedulesMapComputed || {}), ['My Subjects']: normalizeSchedule(mySched) };

        const prepArr = profile?.survey?.prepMethods || [];
        const mappedHabits = prepArr.length > 0 ? prepArr.map((p: any) => ({ title: p, duration: '45 minutes', tasks: [p], benefit: 'Preferred method' })) : defaultHabits;
        habitsMapComputed = { ...(habitsMapComputed || {}), ['My Subjects']: mappedHabits };
      }

      const mergedSchedules = { ...(schedulesMapComputed || {}), ...(JSON.parse(savedSchedules || "{}") || {}) };
      const mergedHabits = { ...(habitsMapComputed || {}), ...(JSON.parse(savedHabits || "{}") || {}) };

      setGeneratedSchedules(mergedSchedules);
      setGeneratedHabits(mergedHabits);

      // Prefer "My Subjects" if available, otherwise use first role
      const roleCandidates = (topRoles && topRoles.length > 0) ? [...topRoles] : Object.keys(mergedSchedules);
      if (subjectNames.length > 0 && !roleCandidates.includes('My Subjects')) roleCandidates.unshift('My Subjects');

      const preferredRole = roleCandidates?.includes("My Subjects")
        ? "My Subjects"
        : (roleCandidates?.[0] || Object.keys(mergedSchedules)[0]);

      if (preferredRole) {
        setSelectedRole(preferredRole);
        setSchedule(normalizeSchedule(mergedSchedules[preferredRole] || initialWeekly));
        setHabits(mergedHabits[preferredRole] || defaultHabits);
      }
    } catch (err) {
      console.error("ScheduleHabits load error", err);
    }
  }, [settingsVersion]);

  useEffect(() => {
    try {
      // persist per-student schedules if we have a studentId
      if (studentId != null) {
        const byStudentRaw = JSON.parse(localStorage.getItem('roleSchedulesByStudent') || 'null') || {};
        byStudentRaw[studentId] = generatedSchedules || {};
        localStorage.setItem('roleSchedulesByStudent', JSON.stringify(byStudentRaw));
        // also write legacy key for backwards compatibility
        try { localStorage.setItem('roleSchedules', JSON.stringify(generatedSchedules)); } catch (e) {}
      } else {
        localStorage.setItem("roleSchedules", JSON.stringify(generatedSchedules));
      }
    } catch {}
  }, [generatedSchedules]);

  useEffect(() => {
    try {
      if (studentId != null) {
        const byStudentRaw = JSON.parse(localStorage.getItem('roleHabitsByStudent') || 'null') || {};
        byStudentRaw[studentId] = generatedHabits || {};
        localStorage.setItem('roleHabitsByStudent', JSON.stringify(byStudentRaw));
        try { localStorage.setItem('roleHabits', JSON.stringify(generatedHabits)); } catch (e) {}
      } else {
        localStorage.setItem("roleHabits", JSON.stringify(generatedHabits));
      }
    } catch {}
  }, [generatedHabits]);

  const selectRole = (role: string | null) => {
    setSelectedRole(role);
    if (!role) {
      setSchedule(initialWeekly);
      setHabits(defaultHabits);
      return;
    }
    setSchedule(generatedSchedules[role] || initialWeekly);
    setHabits(generatedHabits[role] || defaultHabits);
  };

  useEffect(() => {
    // keep currentDay in-sync with schedule when schedule changes
    if (!schedule || schedule.length === 0) return;
    const exists = schedule.find((d) => d.day === currentDay);
    if (!exists) setCurrentDay(schedule[0].day);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schedule]);

  const weekdayNameFromDate = (d: Date) => {
    return ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()];
  };

  const sessionsForDay = (day: string) => schedule.find((d) => d.day === day)?.sessions || [];

  const getNextSessions = (count = 3) => {
    const flat: Array<{ day: string; time: string; subject: string; type?: string }> = [];
    const order = schedule.map((d) => d.day);
    for (const d of order) {
      const items = schedule.find((s) => s.day === d)?.sessions || [];
      for (const it of items) flat.push({ day: d, ...(it as any) });
    }
    // order by parsed start time
    return flat
      .slice()
      .sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time))
      .slice(0, count);
  };



  const saveScheduleForRole = (role: string, nextSchedule: any[]) => {
    setGeneratedSchedules((prev) => ({ ...(prev || {}), [role]: normalizeSchedule(nextSchedule) }));
  };

  const saveHabitsForRole = (role: string, nextHabits: any[]) => {
    setGeneratedHabits((prev) => ({ ...(prev || {}), [role]: nextHabits }));
  };

  const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
  const daysInMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const prevMonth = () => setVisibleMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  const nextMonth = () => setVisibleMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));

  useEffect(() => {
    // when user picks a date, set current day to that weekday
    setCurrentDay(weekdayNameFromDate(selectedDate));
  }, [selectedDate]);

  const handleAddSession = (day: string, session: { time: string; subject: string; type?: string }) => {
    const withCompleted = { ...session, completed: false };
    const next = schedule.map((d) => (d.day === day ? { ...d, sessions: sortSessions([...(d.sessions || []), withCompleted]) } : d));
    setSchedule(next);
    if (selectedRole) saveScheduleForRole(selectedRole, next);
  };

  const handleDeleteSession = (day: string, idx: number) => {
    const next = schedule.map((d) => (d.day === day ? { ...d, sessions: d.sessions.filter((_: any, i: number) => i !== idx) } : d));
    setSchedule(next);
    if (selectedRole) saveScheduleForRole(selectedRole, next);
  };

  const toggleComplete = (day: string, idx: number) => {
    const next = schedule.map((d) => {
      if (d.day !== day) return d;
      const sessions = (d.sessions || []).map((s: any, i: number) => (i === idx ? { ...s, completed: !s.completed } : s));
      return { ...d, sessions: sortSessions(sessions) };
    });
    setSchedule(next);
    if (selectedRole) saveScheduleForRole(selectedRole, next);
  };

  const handleUpdateSession = (day: string, idx: number, updated: any) => {
    const next = schedule.map((d) => (d.day === day ? { ...d, sessions: sortSessions(d.sessions.map((s: any, i: number) => (i === idx ? updated : s))) } : d));
    setSchedule(next);
    if (selectedRole) saveScheduleForRole(selectedRole, next);
  };

  const startEditSession = (day: string, idx: number) => {
    const sess = schedule.find((d) => d.day === day)?.sessions?.[idx];
    if (!sess) return;
    const draft = { ...(sess || {}) };
    // prepare date (YYYY-MM-DD) if not present default to selectedDate
    const defaultDate = draft.date ? new Date(draft.date).toISOString().slice(0,10) : selectedDate.toISOString().slice(0,10);
    draft._editDate = defaultDate;
    // ensure time is in HH:MM format
    draft._editTime = draft.time && draft.time.includes(':') ? draft.time : draft.time || '';
    setEditingSession({ day, idx, draft });
  };

  const saveEditSession = (day: string, idx: number) => {
    if (!editingSession || editingSession.day !== day || editingSession.idx !== idx) return;
    const d = editingSession.draft;
    const updated = { ...d };
    // write date as ISO if provided
    if (d._editDate) {
      const dt = new Date(d._editDate + 'T' + (d._editTime || '00:00'));
      if (!isNaN(dt.getTime())) updated.date = dt.toISOString();
    }
    if (d._editTime) updated.time = d._editTime;
    // remove internal edit fields
    delete updated._editDate;
    delete updated._editTime;
    handleUpdateSession(day, idx, updated);
    setEditingSession(null);
  };

  const cancelEditSession = () => setEditingSession(null);

  const handleAddHabit = (habit: any) => {
    const next = [...habits, habit];
    setHabits(next);
    if (selectedRole) saveHabitsForRole(selectedRole, next);
  };

  const handleDeleteHabit = (idx: number) => {
    const next = habits.filter((_: any, i: number) => i !== idx);
    setHabits(next);
    if (selectedRole) saveHabitsForRole(selectedRole, next);
  };

  return (
    <div className="min-h-screen bg-background">
      <StudentNav />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold">Personalized schedules & habits</h1>
          <p className="text-muted-foreground">
            Your schedule is automatically generated based on your subjects, energy levels, and study preferences.
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-lg">🔥</span>
              <span className="text-muted-foreground">Golden Zone: Hardest subjects & new concepts (Peak Energy)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">⚖️</span>
              <span className="text-muted-foreground">Silver Zone: Practice & exercises (Medium Energy)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">🍃</span>
              <span className="text-muted-foreground">Bronze Zone: Review & flashcards (Low Energy)</span>
            </div>
          </div>
        </div>


        { !hasProfile ? (
          <div className="grid place-items-center py-16">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 max-w-xl text-center">
              <h2 className="text-lg font-semibold mb-2">No student data yet</h2>
              <p className="text-sm text-muted-foreground mb-4">Please complete the Study Snapshot so we can create personalized schedules and habits for you.</p>
              <div className="flex justify-center gap-3">
                <Link to="/student-details" className="px-4 py-2 bg-primary text-white rounded-md">Start survey</Link>
                <Link to="/" className="px-4 py-2 border rounded-md">Back</Link>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-4">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">Schedule Settings</div>
                    <div className="text-xs text-muted-foreground">Customize slots and rotation strategy for your generated schedule</div>
                  </div>
                  <div className="text-xs text-muted-foreground">Student ID: {studentId ?? '—'}</div>
                </div>

                <div className="flex gap-3 flex-wrap">
                  <label className="flex items-center gap-2 text-xs">
                    <span>Slots</span>
                    <input type="number" min={1} max={6} value={slotCount} onChange={(e) => setSlotCount(Math.max(1, Math.min(6, Number(e.target.value || 1))))} className="w-20 px-2 py-1 border rounded text-sm" />
                  </label>

                  <label className="text-xs flex items-center gap-2">
                    <span>Strategy</span>
                    <select value={rotationStrategy} onChange={(e) => setRotationStrategy(e.target.value as any)} className="px-2 py-1 border rounded text-sm">
                      <option value="sequential">Sequential</option>
                      <option value="random">Random Shuffle</option>
                      <option value="preferred">Student Preferred</option>
                    </select>
                  </label>

                  <div className="flex-1">
                    <div className="text-xs mb-1">Slot Times</div>
                    <div className="flex gap-2 flex-wrap">
                      {Array.from({ length: Math.max(1, slotCount) }).map((_, i) => (
                        <input key={i} type="time" value={slotTimes[i] || ''} onChange={(e) => setSlotTimes((prev) => {
                          const copy = prev.slice();
                          copy[i] = e.target.value;
                          return copy;
                        })} className="px-2 py-1 border rounded text-sm" />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-end">
                    <button className="px-3 py-1 bg-primary text-white rounded-md text-sm" onClick={() => {
                      if (!studentId) return;
                      try {
                        const settingsRaw = JSON.parse(localStorage.getItem('studentScheduleSettings') || 'null') || {};
                        settingsRaw[studentId] = { slotCount, slotTimes, rotationStrategy };
                        localStorage.setItem('studentScheduleSettings', JSON.stringify(settingsRaw));
                        // bump to cause regeneration
                        setSettingsVersion(s => s + 1);
                      } catch (e) { console.warn('save settings failed', e); }
                    }}>Save Settings</button>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-sm text-muted-foreground">07 April, 2023</div>
                <div className="text-xl font-semibold">{currentDay}</div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {initialWeekly.map((d) => (
                  <button
                    key={d.day}
                    onClick={() => setCurrentDay(d.day)}
                    className={`px-3 py-1 rounded-md text-sm ${currentDay === d.day ? 'bg-primary text-white' : 'bg-white border border-gray-200'}`}
                  >
                    {d.day.slice(0,3)}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-2 text-xs text-muted-foreground">
                  {/* time column */}
                  <div className="space-y-4">
                    {Array.from({ length: 13 }).map((_, i) => {
                      const hour = 8 + i;
                      const label = `${hour.toString().padStart(2,'0')}:00`;
                      return (
                        <div key={i} className="h-12 flex items-start">{label}</div>
                      );
                    })}
                  </div>
                </div>

                <div className="col-span-10">
                  <div className="space-y-4">
                    {(sessionsForDay(currentDay) || []).map((s: any, i: number) => {
                      const getZoneColor = (tag: string) => {
                        if (tag === "deep-work") return "bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200";
                        if (tag === "practice") return "bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200";
                        if (tag === "review") return "bg-gradient-to-r from-green-50 to-emerald-50 border-green-200";
                        if (tag === "break") return "bg-gray-50 border-gray-200";
                        return "bg-gray-50 border-gray-100";
                      };
                      
                      const getZoneIcon = (tag: string) => {
                        if (tag === "deep-work") return "🔥";
                        if (tag === "practice") return "⚖️";
                        if (tag === "review") return "🍃";
                        return "";
                      };
                      
                      // if this session is being edited, show inline editor
                      if (editingSession && editingSession.day === currentDay && editingSession.idx === i) {
                        const d = editingSession.draft;
                        return (
                          <div key={i} className={`p-4 rounded-lg border ${getZoneColor(s.tag || "")} bg-white`}>
                            <div className="flex gap-2 items-center">
                              <input className="flex-1 px-2 py-1 border rounded" value={d.subject || ''} onChange={(e)=> setEditingSession((st)=> st? { ...st, draft: { ...st.draft, subject: e.target.value } } : st)} />
                              <input type="time" className="px-2 py-1 border rounded" value={d._editTime || ''} onChange={(e)=> setEditingSession((st)=> st? { ...st, draft: { ...st.draft, _editTime: e.target.value } } : st)} />
                              <input type="date" className="px-2 py-1 border rounded" value={d._editDate || ''} onChange={(e)=> setEditingSession((st)=> st? { ...st, draft: { ...st.draft, _editDate: e.target.value } } : st)} />
                            </div>
                            <div className="mt-3 flex gap-2">
                              <button className="px-3 py-1 bg-primary text-white rounded" onClick={() => saveEditSession(currentDay, i)}>Save</button>
                              <button className="px-3 py-1 border rounded" onClick={() => cancelEditSession()}>Cancel</button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div key={i} className={`p-4 rounded-lg border ${getZoneColor(s.tag || "")} flex items-center justify-between ${s.completed ? 'opacity-70' : ''}`}>
                          <div className="flex items-center gap-3">
                            {s.tag && s.tag !== "break" && (
                              <span className="text-lg">{getZoneIcon(s.tag)}</span>
                            )}
                            <div>
                              <div className="text-sm font-medium text-foreground">{s.subject}</div>
                              <div className="text-xs text-muted-foreground">{s.time}{s.date ? ` • ${new Date(s.date).toLocaleDateString()}` : ''} • {s.type || 'learning'}</div>
                            </div>
                          </div>
                          {s.tag !== "break" && (
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => toggleComplete(currentDay, i)}
                                className={`text-sm px-2 py-1 rounded ${s.completed ? 'bg-green-100 text-green-700' : 'bg-white border'}`}
                              >
                                {s.completed ? 'Completed' : 'Mark'}
                              </button>
                              <button className="text-sm text-slate-600 hover:underline" onClick={() => startEditSession(currentDay, i)}>Edit</button>
                              <button className="text-sm text-red-600 hover:underline" onClick={() => handleDeleteSession(currentDay, i)}>Remove</button>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {sessionsForDay(currentDay).length === 0 && (
                      <div className="text-sm text-muted-foreground">No sessions scheduled for this day.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-semibold mb-2">Add session</h3>
              <div className="flex gap-2 items-center">
                <input
                  className="px-3 py-2 border border-gray-200 rounded-md flex-1 text-sm"
                  placeholder="Subject"
                  value={newSession.subject}
                  onChange={(e) => setNewSession((s) => ({ ...s, subject: e.target.value }))}
                />
                <input
                  type="time"
                  className="px-3 py-2 border border-gray-200 rounded-md text-sm"
                  value={newSession.time}
                  onChange={(e) => setNewSession((s) => ({ ...s, time: e.target.value }))}
                />
                <button
                  className="px-4 py-2 bg-primary text-white rounded-md text-sm"
                  onClick={() => {
                    if (!newSession.subject || !newSession.time) return;
                    handleAddSession(currentDay, { time: newSession.time, subject: newSession.subject, type: newSession.type });
                    setNewSession({ day: currentDay, time: "", subject: "", type: "learning" });
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <aside>
            <div className="space-y-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm font-semibold">{visibleMonth.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</div>
                    <div className="flex items-center gap-2">
                      <button onClick={prevMonth} className="px-2 py-1 bg-white border rounded-md">◀</button>
                      <button onClick={nextMonth} className="px-2 py-1 bg-white border rounded-md">▶</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-xs text-center text-muted-foreground mb-2">
                    {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((wd) => (
                      <div key={wd} className="py-1">{wd}</div>
                    ))}
                  </div>

                  <div className="h-40">
                    <div className="grid grid-cols-7 gap-1">
                      {(() => {
                        const start = startOfMonth(visibleMonth);
                        const leading = start.getDay();
                        const total = daysInMonth(visibleMonth);
                        const cells: Array<JSX.Element> = [];
                        for (let i = 0; i < leading; i++) cells.push(<div key={`pre-${i}`} className="h-10" />);
                        for (let d = 1; d <= total; d++) {
                          const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), d);
                          const isSelected = selectedDate.toDateString() === date.toDateString();
                          cells.push(
                            <button
                              key={d}
                              onClick={() => setSelectedDate(date)}
                              className={`h-10 flex items-center justify-center rounded-md text-sm ${isSelected ? 'bg-primary text-white' : 'hover:bg-gray-50'}`}
                            >
                              {d}
                            </button>
                          );
                        }
                        return cells;
                      })()}
                    </div>
                  </div>

                  <div className="mt-3 text-right">
                    <button
                      className="text-sm px-3 py-1 bg-primary text-white rounded-md"
                      onClick={() => setCurrentDay(weekdayNameFromDate(selectedDate))}
                    >
                      Create New
                    </button>
                  </div>
                </div>

              {/* Performance / metrics panel */}
              <PerformancePanel
                schedule={schedule}
                currentDay={currentDay}
                sessionsForDay={sessionsForDay}
                getNextSessions={getNextSessions}
              />
            </div>
          </aside>
          </div>
          </>
        )}

        <div className="mt-8 flex gap-4">
          <Link to="/ai-recommendations" className="px-4 py-2 border border-gray-200 rounded-md text-foreground bg-white">Back to recommendations</Link>
          <Link to="/student-dashboard" className="px-4 py-2 bg-primary text-white rounded-md">Dashboard</Link>
        </div>
      </div>
    </div>
  );
}

function PerformancePanel({ schedule, currentDay, sessionsForDay, getNextSessions }: any) {
  const totalSessions = schedule.reduce((sum: number, d: any) => sum + ((d.sessions || []).length || 0), 0);
  const completed = schedule.reduce((sum: number, d: any) => sum + ((d.sessions || []).filter((s: any) => s.completed).length || 0), 0);
  const efficiency = Math.round((completed / Math.max(1, totalSessions)) * 100);

  // completed per weekday for small bars
  const perDay = schedule.map((d: any) => {
    const daySessions = d.sessions || [];
    const dayCompleted = daySessions.filter((s: any) => s.completed).length;
    const dayTotal = daySessions.length;
    return { 
      day: d.day, 
      completed: dayCompleted,
      total: dayTotal,
      percentage: dayTotal > 0 ? Math.round((dayCompleted / dayTotal) * 100) : 0
    };
  });
  
  // Find max completed count for scaling (but ensure minimum height for visibility)
  const maxCompleted = Math.max(1, ...perDay.map((p: any) => p.completed));
  const maxTotal = Math.max(1, ...perDay.map((p: any) => p.total));

  return (
    <>
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="text-sm font-semibold mb-3">Completed tasks</div>
        <div className="flex items-end gap-2 h-40 mb-2 overflow-x-auto">
          {perDay.map((p: any) => {
            // Bar height is based on completion percentage: 100% completion = full height (fully tall)
            // Each task completed increases the bar proportionally
            // When all tasks are marked done, barHeight = 100% (bar grows fully tall)
            const barHeight = p.total > 0 ? p.percentage : 0;
            
            // Determine bar color based on completion status
            const getBarColor = () => {
              if (p.percentage === 100) return 'bg-green-500'; // All done - green (fully tall)
              if (p.percentage >= 50) return 'bg-blue-500'; // Good progress - blue
              if (p.percentage > 0) return 'bg-yellow-500'; // Started - yellow
              return 'bg-gray-200'; // No tasks completed - gray
            };
            
            return (
              <div key={p.day} className="flex-1 flex flex-col items-center">
                <div className="relative w-full h-full flex items-end justify-center">
                  {/* Container for bars */}
                  <div className="relative w-10 h-full flex items-end justify-center">
                    {/* Background bar showing total capacity (always full height, light gray) */}
                    {p.total > 0 && (
                      <div 
                        className="absolute w-full bg-gray-100 rounded-t"
                        style={{ 
                          height: '100%',
                          bottom: 0
                        }}
                      />
                    )}
                    {/* Foreground bar showing completed tasks - grows from bottom to top */}
                    {/* Height is percentage-based: 100% completion = 100% height (fully tall) */}
                    {/* Each task marked done increases the bar height proportionally */}
                    {p.total > 0 && (
                      <div 
                        className={`absolute w-full rounded-t transition-all duration-500 ease-out ${getBarColor()}`}
                        style={{ 
                          height: `${barHeight}%`,
                          bottom: 0,
                          minHeight: p.completed > 0 ? '4px' : '0px' // Minimum visible height if any completed
                        }}
                        title={`${p.completed}/${p.total} tasks completed (${p.percentage}%)`}
                      />
                    )}
                    {/* Show count on top of bar */}
                    {p.total > 0 && (
                      <div 
                        className="absolute -top-7 text-xs font-bold text-foreground whitespace-nowrap"
                      >
                        {p.completed}/{p.total}
                      </div>
                    )}
                  </div>
                </div>
                {/* Day label */}
                <div className="text-xs text-muted-foreground mt-2 font-medium">{p.day.slice(0,3)}</div>
                {/* Show percentage below day */}
                {p.total > 0 && (
                  <div className="text-xs font-semibold text-foreground mt-1">
                    {p.percentage}%
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-4 text-sm text-muted-foreground text-center">
          <span className="font-semibold text-foreground">{completed}</span> completed • <span className="font-semibold text-foreground">{totalSessions}</span> total
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="text-sm font-semibold mb-3">Efficiency</div>
        <div className="flex items-center gap-4">
          <svg width="60" height="60" viewBox="0 0 36 36">
            <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#eee" strokeWidth="4" />
            <path
              d={`M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831`}
              fill="none"
              stroke="#2563eb"
              strokeWidth="4"
              strokeDasharray={`${efficiency} ${100 - efficiency}`}
              strokeDashoffset="25"
            />
            <text x="18" y="20" textAnchor="middle" fontSize="6" fill="#111">{efficiency}%</text>
          </svg>
          <div>
            <div className="text-sm font-medium">Task completion</div>
            <div className="text-xs text-muted-foreground">Based on completed vs scheduled tasks</div>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="text-sm font-semibold mb-3">Plan</div>
        <div className="space-y-2">
          {(sessionsForDay(currentDay) || []).map((s: any, i: number) => {
            const getBorderColor = () => {
              if (s.tag === "deep-work") return '#f59e0b'; // Amber
              if (s.tag === "practice") return '#3b82f6'; // Blue
              if (s.tag === "review") return '#10b981'; // Green
              if (s.type === 'project') return '#7c3aed'; // Purple
              return '#6b7280'; // Gray
            };
            
            return (
              <div key={i} className="p-2 rounded-md border-l-4" style={{ borderColor: getBorderColor() }}>
                <div className="text-sm font-medium">{s.subject}</div>
                <div className="text-xs text-muted-foreground">{s.time}</div>
              </div>
            );
          })}
          {(sessionsForDay(currentDay) || []).length === 0 && <div className="text-xs text-muted-foreground">No items for today</div>}
        </div>
      </div>
    </>
  );
}
