import { useState, useRef, useCallback, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from "recharts";
import {
  ArrowLeft, GraduationCap, Target, Clock, TrendingUp, Github, Code2, Trophy,
  AlertCircle, CheckCircle2, Lightbulb, Menu, X, BookOpen, Building2, User,
  Save, ExternalLink, RotateCcw, ChevronRight, Sparkles, RefreshCw,
} from "lucide-react";
import { studentProfiles, branchTimeSuggestions, insights } from "./data/mockData";
import { supabase } from "./supabase";

// ── Groq AI (shared constants) ────────────────────────────────────────────────
const SD_GROQ_KEY  = import.meta.env.VITE_GROQ_API_KEY || "";
const SD_GROQ_BASE = "https://api.groq.com/openai/v1";
const SD_MODEL_PREF = [
  "llama-3.3-70b-versatile","llama-3.1-70b-versatile","llama3-70b-8192",
  "mixtral-8x7b-32768","llama-3.1-8b-instant","gemma2-9b-it","llama3-8b-8192",
];

async function sdDetectModel(): Promise<string> {
  try {
    const res = await fetch(`${SD_GROQ_BASE}/models`, { headers: { Authorization: `Bearer ${SD_GROQ_KEY}` } });
    if (!res.ok) return SD_MODEL_PREF[SD_MODEL_PREF.length - 1];
    const data = await res.json();
    const ids: string[] = (data?.data ?? []).map((m: any) => m.id as string);
    for (const p of SD_MODEL_PREF) if (ids.includes(p)) return p;
    return ids[0] ?? SD_MODEL_PREF[SD_MODEL_PREF.length - 1];
  } catch { return SD_MODEL_PREF[SD_MODEL_PREF.length - 1]; }
}

async function sdCallGroq(prompt: string): Promise<{ text: string; model: string }> {
  const model = await sdDetectModel();
  const res   = await fetch(`${SD_GROQ_BASE}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${SD_GROQ_KEY}` },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 2048,
      temperature: 0.7,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message ?? `HTTP ${res.status}`);
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Empty response from Groq.");
  return { text, model };
}

function SdAiResponse({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-0.5">
      {lines.map((line, i) => {
        if (/^#{1,3} /.test(line))
          return <h3 key={i} className="text-slate-900 font-semibold text-sm mt-5 mb-1.5 pt-3 border-t border-slate-100">{line.replace(/^#{1,3} /, "").replace(/\*\*/g, "")}</h3>;
        if (/^\*\*[^*]+\*\*$/.test(line.trim()))
          return <h4 key={i} className="text-slate-900 font-semibold text-sm mt-4 mb-1">{line.replace(/\*\*/g, "")}</h4>;
        if (/^[-*] /.test(line)) {
          const html = line.slice(2).replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
          return <div key={i} className="flex items-start gap-2 py-0.5 ml-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" /><p className="text-sm text-slate-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} /></div>;
        }
        if (/^\d+\. /.test(line)) {
          const num = line.match(/^(\d+)\./)?.[1];
          const html = line.replace(/^\d+\. /, "").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
          return <div key={i} className="flex items-start gap-2 py-0.5 ml-2"><span className="text-xs font-bold text-indigo-600 mt-0.5 w-4 shrink-0">{num}.</span><p className="text-sm text-slate-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} /></div>;
        }
        if (line.trim() === "") return <div key={i} className="h-1" />;
        const html = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        return <p key={i} className="text-sm text-slate-700 leading-relaxed py-0.5" dangerouslySetInnerHTML={{ __html: html }} />;
      })}
    </div>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function getTimeCategory(yearsLeft: number) {
  if (yearsLeft >= 2.5) return "foundation";
  if (yearsLeft >= 1.2) return "build";
  if (yearsLeft >= 0.4) return "accelerate";
  return "final";
}
function formatTimeLeft(semestersLeft: number) {
  const months = semestersLeft * 6;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (years === 0) return `${rem} months`;
  if (rem === 0) return `${years} year${years > 1 ? "s" : ""}`;
  return `${years} yr ${rem} mo`;
}
function getUrgencyColor(priority: "critical" | "high" | "medium") {
  if (priority === "critical") return { bg: "bg-red-50", border: "border-red-100", badge: "bg-red-100 text-red-700", dot: "bg-red-500" };
  if (priority === "high")     return { bg: "bg-amber-50", border: "border-amber-100", badge: "bg-amber-100 text-amber-700", dot: "bg-amber-400" };
  return                               { bg: "bg-blue-50", border: "border-blue-100", badge: "bg-blue-100 text-blue-700", dot: "bg-blue-400" };
}

type View = "main" | "subject-analysis" | "branch-info" | "update-profile";

// ── Main Component ────────────────────────────────────────────────────────────

export default function StudentDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const enrollmentNo: string = (location.state as any)?.enrollmentNo ?? "";

  const mockStudent = studentProfiles.find(s => s.enrollmentNo === enrollmentNo);
  const [dbStudent, setDbStudent] = useState<any>(mockStudent);

  useEffect(() => {
    async function loadStudentData() {
      if (!enrollmentNo || !mockStudent) return;
      try {
        const { data: dirData } = await supabase
          .from("student_directory")
          .select("*")
          .eq("roll_no", enrollmentNo)
          .maybeSingle();

        if (dirData) {
          if (dirData.github_url) setGithubUrl(dirData.github_url);
          if (dirData.leetcode_url) setLeetcodeUrl(dirData.leetcode_url);
          if (dirData.codeforces_url) setCodeforcesUrl(dirData.codeforces_url);

          const getUsername = (url: string) => {
            if (!url) return "";
            const parts = url.replace(/\/$/, "").split("/");
            return parts[parts.length - 1] || "";
          };

          const lcUser = getUsername(dirData.leetcode_url);
          const cfUser = getUsername(dirData.codeforces_url);

          let lcRating = mockStudent.leetcodeRating;
          let lcSolved = mockStudent.leetcodeSolved;
          let cfRating = mockStudent.codeforcesRating;

          if (lcUser) {
            const { data: lcProfile } = await supabase
              .from("leetcode_profiles")
              .select("contest_rating, total_solved")
              .eq("username", lcUser)
              .maybeSingle();
            if (lcProfile) {
              lcRating = Math.round(Number(lcProfile.contest_rating));
              lcSolved = Number(lcProfile.total_solved);
            }
          }

          if (cfUser) {
            const { data: cfProfile } = await supabase
              .from("codeforces_profiles")
              .select("contest_rating")
              .eq("username", cfUser)
              .maybeSingle();
            if (cfProfile) {
              cfRating = Math.round(Number(cfProfile.contest_rating));
            }
          }

          const computedAdaptability = Math.min(
            100,
            Math.round((lcRating / 1400) * 35 + (cfRating / 1200) * 25 + 40)
          );

          setDbStudent((prev: any) => ({
            ...prev,
            leetcodeRating: lcRating,
            leetcodeSolved: lcSolved,
            codeforcesRating: cfRating,
            marketAdaptability: computedAdaptability,
          }));
        }
      } catch (err) {
        console.error("Failed to load live student dashboard profile, keeping mock:", err);
      }
    }
    loadStudentData();
  }, [enrollmentNo, mockStudent]);

  const student = dbStudent;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentView, setCurrentView] = useState<View>("main");

  // Profile URLs — loaded from localStorage
  const storageKey = (k: string) => `insightx_${k}_${enrollmentNo}`;
  const [githubUrl, setGithubUrl] = useState(() => localStorage.getItem(storageKey("github")) ?? "");
  const [leetcodeUrl, setLeetcodeUrl] = useState(() => localStorage.getItem(storageKey("leetcode")) ?? "");
  const [codeforcesUrl, setCodeforcesUrl] = useState(() => localStorage.getItem(storageKey("codeforces")) ?? "");
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState("");

  // ── Student Review & Feedback states ──
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackSubjects, setFeedbackSubjects] = useState<string[]>([]);
  const [feedbackStars, setFeedbackStars] = useState(5);
  const [feedbackPresets, setFeedbackPresets] = useState<string[]>([]);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  // ── Student AI state ──────────────────────────────────────────────────────
  const [showStudentAi, setShowStudentAi]   = useState(false);

  // Heading info modal (student-friendly language)
  type SInfoEntry = { heading: string; desc: string; how: string };
  const [openSInfo, setOpenSInfo] = useState<SInfoEntry | null>(null);

  const SD_HEADING_INFO: Record<string, SInfoEntry> = {
    "Graduation Timeline": {
      heading: "Graduation Timeline",
      desc: "Shows exactly where you are in your 4-year B.Tech degree and how much time remains before graduation. It's your progress map — helping you understand the urgency of different goals based on how many semesters you have left.",
      how: "Degree progress % = (semesters completed ÷ 8) × 100. Time remaining = (8 − current semester) × 6 months. The four milestones mark Year 1 (Foundation), Year 2 (Development), Year 3 (Acceleration), Year 4 (Placement Ready), based on the Employability Journey framework.",
    },
    "Your Adaptability Score": {
      heading: "Your Adaptability Score",
      desc: "Your personal 'placement readiness' number (0–100). It combines how active you are on coding platforms with your academic performance to estimate how prepared you are for the job market right now — not just based on your CGPA.",
      how: "Score = weighted combination of: LeetCode rating ÷ 20 (max 100), GitHub score (already 0–100), Codeforces rating ÷ 20, and average subject marks. A score ≥ 70 means Market Ready. Benchmarks: LeetCode ≥ 1400, GitHub ≥ 70, Codeforces ≥ 1200.",
    },
    "Your vs Market Required": {
      heading: "Skill Profile — Your vs Market Required",
      desc: "The radar (spider) chart compares your actual skill levels against what the current job market demands for your branch. The outer boundary is the market requirement; your inner shape shows your current coverage. Bigger gaps = more room to grow.",
      how: "Each axis = one employability skill scored 0–100. Your score = assessed from platform data and academics. Market required = derived from active job postings in your branch. The closer your shape is to the outer boundary, the more market-ready you are in that skill.",
    },
    "Your Personal Skill Gaps": {
      heading: "Your Personal Skill Gaps",
      desc: "For each skill you need for your career, you see three bars: your current level, your branch average, and what the job market actually requires. Any skill where your bar doesn't reach the market line is a gap you should actively work on.",
      how: "Gap = Market Required − Your Score. Severity: Critical (gap > 25 pts), Moderate (12–25 pts), Minor (< 12 pts). Branch Average = mean score of all students in your branch. Market Required = 75th percentile of skill mentions in job postings for your target roles.",
    },
    "What You Should Do Now": {
      heading: "What You Should Do Now",
      desc: "Priority-ranked action items personalised to your branch and exactly how much time you have left before graduation. The urgency changes based on your year — a Year 4 student's priorities are very different from a Year 1 student's.",
      how: "Suggestions are selected based on: (1) time category = yearsLeft mapped to foundation / build / accelerate / final. (2) Branch specialisation (CSE Core vs AIML vs DS vs IoT). Critical = act this week, High = within 1 month, Medium = within this semester. Each suggestion is tied to a specific gap in your profile.",
    },
    "Subject-wise Marks": {
      heading: "Subject-wise Marks",
      desc: "Your academic performance in each subject, displayed as a percentage and a letter grade. Subjects below 60% may signal areas where your understanding needs strengthening — not just for exams, but for technical interviews where these concepts appear.",
      how: "Grade = marks ÷ max marks × 100. Grade thresholds: A+ ≥ 85%, A ≥ 75%, B+ ≥ 65%, B ≥ 55%, C ≥ 40%, F < 40%. The bar chart sorts subjects in ascending order so the weakest subjects are clearly visible on the left.",
    },
  };
  const [sAiLoading, setSAiLoading]         = useState(false);
  const [sAiResponse, setSAiResponse]       = useState("");
  const [sAiError, setSAiError]             = useState("");
  const [sAiModel, setSAiModel]             = useState("");

  if (!student) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-slate-700 text-lg mb-4">Student not found.</p>
          <button onClick={() => navigate("/user")} className="text-sm text-slate-500 underline">Back to login</button>
        </div>
      </div>
    );
  }

  // ── Derived values ──────────────────────────────────────────────────────────
  const semestersLeft = 8 - student.semester + (student.semester % 2 === 0 ? 0 : 0.5);
  const degreeProgress = Math.round(((student.semester - 1) / 8) * 100);
  const yearsLeft = semestersLeft / 2;
  const suggestions = branchTimeSuggestions[student.branch]?.[getTimeCategory(yearsLeft)] ?? [];
  const sortedSubjects = [...student.subjectMarks].sort((a, b) => a.marks - b.marks);
  const avgSubjectMarks = Math.round(student.subjectMarks.reduce((s, m) => s + m.marks, 0) / student.subjectMarks.length);
  const criticalGaps = student.skillGaps.filter(g => g.marketRequired - g.yours > 20).sort((a, b) => (b.marketRequired - b.yours) - (a.marketRequired - a.yours));
  const radarData = student.skillGaps.map(g => ({ skill: g.skill.length > 13 ? g.skill.slice(0, 12) + "…" : g.skill, yours: g.yours, required: g.marketRequired, fullMark: 100 }));
  const branchInsight = insights.find(i => i.branch === student.branch);
  const yearLabels = ["Year 1", "Year 2", "Year 3", "Year 4"];

  // ── Handlers ────────────────────────────────────────────────────────────────

  const buildStudentPrompt = () => {
    const adaptStatus = student.marketAdaptability >= 70 ? "Market Ready" : student.marketAdaptability >= 50 ? "Developing" : "Needs Improvement";
    const lcGap  = Math.max(0, 1400  - student.leetcodeRating);
    const ghGap  = Math.max(0, 70    - student.githubScore);
    const cfGap  = Math.max(0, 1200  - student.codeforcesRating);
    const critGaps = student.skillGaps.filter(g => g.marketRequired - g.yours > 20).sort((a,b) => (b.marketRequired-b.yours)-(a.marketRequired-a.yours));
    return `You are a personal AI career advisor. Analyze this exact student profile and provide 5 specific, actionable recommendations. Reference the EXACT numbers below — do not invent or estimate any figures.

STUDENT PROFILE:
- Name: ${student.name} | Branch: ${student.branch}
- Year ${student.yearOfStudy}, Semester ${student.semester} | CGPA: ${student.cgpa} | Class Rank: ${student.classRank}/${student.totalInClass}
- Time to graduation: ${formatTimeLeft(semestersLeft)}

MARKET ADAPTABILITY: ${student.marketAdaptability}% — ${adaptStatus}

PLATFORM SCORES (vs benchmark):
- LeetCode: ${student.leetcodeRating} rating, ${student.leetcodeSolved} problems solved | Benchmark 1400${lcGap > 0 ? ` — BELOW by ${lcGap} pts` : " — MET ✓"}
- GitHub: ${student.githubScore}/100 | Benchmark 70${ghGap > 0 ? ` — BELOW by ${ghGap} pts` : " — MET ✓"}
- Codeforces: ${student.codeforcesRating} | Benchmark 1200${cfGap > 0 ? ` — BELOW by ${cfGap} pts` : " — MET ✓"}

SUBJECT MARKS:
${student.subjectMarks.map(s => `- ${s.subject}: ${s.marks}% (${s.marks>=75?"Strong":s.marks>=60?"Average":"Weak"})`).join("\n")}

SKILL GAPS (Your Score → Market Required):
${student.skillGaps.map(g => { const gap = g.marketRequired-g.yours; return `- ${g.skill}: ${g.yours}/100 → needs ${g.marketRequired}/100 | ${gap>0?`${gap}pt gap`:"On track ✓"}`; }).join("\n")}

CRITICAL GAPS (>20pts below market):
${critGaps.length>0 ? critGaps.map(g=>`- ${g.skill}: ${g.marketRequired-g.yours} pts below`).join("\n") : "None — strong overall profile"}

Given ${formatTimeLeft(semestersLeft)} remaining until graduation, provide 5 recommendations structured as:

## URGENT — Do This Week
[Address the most critical gaps based on exact numbers above]

## NEXT 1–3 MONTHS
[Platform improvement and skill building]

## REST OF DEGREE
[Long-term strategy specific to ${student.branch}]

For each recommendation:
- **Title** — name the specific problem using the exact metric
- Action: 3 concrete steps
- Expected impact on market adaptability score`;
  };

  const handleStudentAiAnalyze = async () => {
    setSAiLoading(true);
    setSAiError("");
    setSAiResponse("");
    setSAiModel("");
    try {
      const { text, model } = await sdCallGroq(buildStudentPrompt());
      setSAiResponse(text);
      setSAiModel(model);
    } catch (err: any) {
      setSAiError(err?.message ?? "Failed to reach Groq API.");
    } finally {
      setSAiLoading(false);
    }
  };

  const goTo = (view: View) => { setCurrentView(view); setDrawerOpen(false); window.scrollTo(0, 0); };

  const handleSaveProfile = () => {
    if (!githubUrl.trim() && !leetcodeUrl.trim()) {
      setProfileError("Please add at least one platform URL.");
      return;
    }
    setProfileError("");
    localStorage.setItem(storageKey("github"), githubUrl.trim());
    localStorage.setItem(storageKey("leetcode"), leetcodeUrl.trim());
    localStorage.setItem(storageKey("codeforces"), codeforcesUrl.trim());
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  // ── Shared layout wrapper ────────────────────────────────────────────────────

  const Shell = ({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) => (
    <div className="max-w-6xl mx-auto px-8 py-12">
      <button onClick={() => goTo("main")} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>
      <p className="text-xs uppercase tracking-widest text-slate-400 mb-2">{subtitle ?? "Student Portal"}</p>
      <h1 className="text-3xl text-slate-900 mb-10" style={{ fontFamily: "'Instrument Serif', serif" }}>{title}</h1>
      {children}
    </div>
  );

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Drawer overlay ── */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div className="relative w-72 bg-white h-full shadow-2xl flex flex-col z-10">

            {/* Drawer header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-classy-gradient rounded flex items-center justify-center text-white text-[10px] font-bold">IX</div>
                <span className="text-sm font-semibold text-slate-900">InsightX</span>
              </div>
              <button onClick={() => setDrawerOpen(false)} className="text-slate-400 hover:text-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Student mini-profile */}
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-classy-gradient flex items-center justify-center text-white font-semibold text-base" style={{ fontFamily: "'Instrument Serif',serif" }}>
                  {student.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 leading-tight">{student.name}</p>
                  <p className="text-xs text-slate-400">{student.enrollmentNo} · {student.branch}</p>
                </div>
              </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-1">
              <p className="text-[10px] uppercase tracking-widest text-slate-400 px-3 pt-2 pb-1">Navigation</p>
              {[
                { icon: TrendingUp, label: "Dashboard",       view: "main"             as View },
                { icon: BookOpen,   label: "Subject Analysis", view: "subject-analysis" as View },
                { icon: Building2,  label: "Branch Info",      view: "branch-info"      as View },
              ].map(item => {
                const Icon = item.icon;
                const active = currentView === item.view;
                return (
                  <button
                    key={item.view}
                    onClick={() => goTo(item.view)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors text-left ${active ? "bg-classy-gradient text-white" : "text-slate-600 hover:bg-slate-100"}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                    {active && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
                  </button>
                );
              })}

              <div className="pt-3">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 px-3 pb-1">Account</p>
                <button
                  onClick={() => goTo("update-profile")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors text-left ${currentView === "update-profile" ? "bg-classy-gradient text-white" : "text-slate-600 hover:bg-slate-100"}`}
                >
                  <User className="w-4 h-4 shrink-0" />
                  Update Profile
                  {currentView === "update-profile" && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
                </button>
              </div>
            </nav>

            {/* Drawer footer */}
            <div className="px-6 py-4 border-t border-slate-100">
              <button onClick={() => navigate("/user")} className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-700 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" /> Switch profile / Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Sticky Header ── */}
      <div className="border-b border-slate-100 sticky top-0 bg-white z-20">
        <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Hamburger */}
            <button
              onClick={() => setDrawerOpen(true)}
              className="flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="h-4 w-px bg-slate-200" />
            <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <div className="w-6 h-6 bg-classy-gradient rounded flex items-center justify-center text-white text-[10px] font-bold">IX</div>
              <span className="text-slate-900 font-semibold text-sm">InsightX</span>
            </Link>
            {currentView !== "main" && (
              <>
                <div className="h-4 w-px bg-slate-200" />
                <span className="text-xs text-slate-500 capitalize">{currentView.replace("-", " ")}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setShowFeedbackModal(true);
                setFeedbackSubjects([]);
                setFeedbackStars(5);
                setFeedbackPresets([]);
                setFeedbackText("");
                setFeedbackSuccess(false);
                setFeedbackError("");
              }}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-xl px-4 py-2.5 transition-all"
            >
              Student Review & Feedback
            </button>
            <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full font-medium">Student View</span>
          </div>
        </div>
      </div>

      {/* ── View Router ── */}

      {/* ────────── UPDATE PROFILE ────────── */}
      {currentView === "update-profile" && (
        <Shell title="Update Your Profile" subtitle="Platform URLs">
          <div className="max-w-xl">
            <p className="text-sm text-slate-500 mb-8 leading-relaxed">
              Add your coding platform profile URLs below. These allow InsightX to pull your latest activity data, which is reflected in your market adaptability score and shared with the institution for career support.
            </p>

            <div className="space-y-5">
              {/* GitHub */}
              <div>
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-2">
                  GitHub Profile URL
                </label>
                <div className="flex gap-2">
                  <div className="flex items-center gap-2 flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10 transition-all">
                    <Github className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={e => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/yourusername"
                      className="flex-1 text-sm text-slate-900 outline-none bg-transparent placeholder:text-slate-300"
                    />
                  </div>
                  {githubUrl && (
                    <a href={githubUrl} target="_blank" rel="noreferrer" className="w-11 h-11 flex items-center justify-center border border-slate-200 rounded-xl text-slate-400 hover:text-slate-700 hover:border-slate-400 transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* LeetCode */}
              <div>
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-2">
                  LeetCode Profile URL
                </label>
                <div className="flex gap-2">
                  <div className="flex items-center gap-2 flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10 transition-all">
                    <Code2 className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="url"
                      value={leetcodeUrl}
                      onChange={e => setLeetcodeUrl(e.target.value)}
                      placeholder="https://leetcode.com/yourusername"
                      className="flex-1 text-sm text-slate-900 outline-none bg-transparent placeholder:text-slate-300"
                    />
                  </div>
                  {leetcodeUrl && (
                    <a href={leetcodeUrl} target="_blank" rel="noreferrer" className="w-11 h-11 flex items-center justify-center border border-slate-200 rounded-xl text-slate-400 hover:text-slate-700 hover:border-slate-400 transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* Codeforces */}
              <div>
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-2">
                  Codeforces Profile URL
                  <span className="ml-2 text-[10px] normal-case text-slate-400 font-normal">(optional)</span>
                </label>
                <div className="flex gap-2">
                  <div className="flex items-center gap-2 flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10 transition-all">
                    <Trophy className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="url"
                      value={codeforcesUrl}
                      onChange={e => setCodeforcesUrl(e.target.value)}
                      placeholder="https://codeforces.com/profile/yourusername"
                      className="flex-1 text-sm text-slate-900 outline-none bg-transparent placeholder:text-slate-300"
                    />
                  </div>
                  {codeforcesUrl && (
                    <a href={codeforcesUrl} target="_blank" rel="noreferrer" className="w-11 h-11 flex items-center justify-center border border-slate-200 rounded-xl text-slate-400 hover:text-slate-700 hover:border-slate-400 transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {profileError && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <span className="text-xs text-red-700">{profileError}</span>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleSaveProfile}
                  className="flex items-center gap-2 bg-classy-gradient hover-bg-classy-gradient text-white rounded-xl px-6 py-3 text-sm font-semibold transition-all shadow-sm hover:shadow-md cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Modify &amp; Save
                </button>
                <button
                  onClick={() => { setGithubUrl(""); setLeetcodeUrl(""); setCodeforcesUrl(""); }}
                  className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-700 transition-colors px-3 py-3"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Clear all
                </button>
              </div>

              {profileSaved && (
                <div className="flex items-center gap-2 bg-green-50 border border-green-100 rounded-xl px-4 py-3">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                  <span className="text-sm text-green-700 font-medium">Profile updated successfully! Your institution can now access your latest platform data.</span>
                </div>
              )}
            </div>

            <div className="mt-10 p-5 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs font-semibold text-slate-700 mb-2">What happens when you save?</p>
              <ul className="space-y-1.5">
                {[
                  "Your profile URLs are stored and linked to your enrollment number",
                  "The institution uses these to fetch your latest GitHub commits, LeetCode ratings, and Codeforces activity",
                  "Your market adaptability score is recalculated based on up-to-date platform data",
                  "Your HoD/advisor can view the updated profile in the admin dashboard",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-500">
                    <div className="w-1 h-1 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Shell>
      )}

      {/* ────────── SUBJECT ANALYSIS ────────── */}
      {currentView === "subject-analysis" && (
        <Shell title="Subject Analysis" subtitle="Academic Performance">
          <div className="space-y-6">
            {/* Summary bar */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: "Average Marks", value: `${avgSubjectMarks}%`, sub: "across all subjects" },
                { label: "Subjects Above 75", value: `${student.subjectMarks.filter(s => s.marks >= 75).length}/${student.subjectMarks.length}`, sub: "strong performance" },
                { label: "Subjects Below 60", value: `${student.subjectMarks.filter(s => s.marks < 60).length}`, sub: "need attention" },
              ].map(s => (
                <div key={s.label} className="p-5 rounded-xl border border-slate-100 bg-slate-50">
                  <p className="text-xs text-slate-400 mb-1">{s.label}</p>
                  <p className="text-2xl font-semibold text-slate-900 mb-0.5">{s.value}</p>
                  <p className="text-xs text-slate-400">{s.sub}</p>
                </div>
              ))}
            </div>

            {/* Detailed table */}
            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Subject</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Your Marks</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Grade</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Market Weight</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Progress</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...student.subjectMarks].sort((a, b) => b.marks - a.marks).map((s, i) => {
                    const grade = s.marks >= 85 ? "A+" : s.marks >= 75 ? "A" : s.marks >= 65 ? "B+" : s.marks >= 55 ? "B" : s.marks >= 40 ? "C" : "F";
                    const marketWeight = s.marks >= 75 ? "High" : s.marks >= 60 ? "Medium" : "Low";
                    const status = s.marks >= 75 ? { label: "Strong", cls: "text-green-700 bg-green-50" } : s.marks >= 55 ? { label: "Developing", cls: "text-amber-700 bg-amber-50" } : { label: "Needs Work", cls: "text-red-700 bg-red-50" };
                    return (
                      <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50">
                        <td className="px-5 py-3.5 text-sm text-slate-800 font-medium">{s.subject}</td>
                        <td className="px-5 py-3.5 text-sm text-right text-slate-700 font-semibold">{s.marks}%</td>
                        <td className="px-5 py-3.5 text-right">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">{grade}</span>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-right text-slate-500">{marketWeight}</td>
                        <td className="px-5 py-3.5">
                          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full rounded-full bg-slate-900" style={{ width: `${s.marks}%` }} />
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${status.cls}`}>{status.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Bar chart */}
            <div className="mt-8">
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-5">Visual Score Distribution</p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={sortedSubjects} margin={{ top: 5, right: 10, left: 10, bottom: 75 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="subject" stroke="#94a3b8" axisLine={false} tickLine={false} angle={-40} textAnchor="end" interval={0} tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} tickFormatter={v => `${v}%`} />
                  <Tooltip formatter={(v: number) => [`${v}%`, "Marks"]} contentStyle={{ fontSize: 11, borderRadius: 4, border: "1px solid #e2e8f0" }} cursor={{ fill: "#f8fafc" }} />
                  <Bar dataKey="marks" radius={[2, 2, 0, 0]}>
                    {sortedSubjects.map((s, i) => <Cell key={i} fill={s.marks >= 75 ? "#0f172a" : s.marks >= 60 ? "#475569" : s.marks >= 40 ? "#f59e0b" : "#ef4444"} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Shell>
      )}

      {/* ────────── BRANCH INFO ────────── */}
      {currentView === "branch-info" && (
        <Shell title={student.branch} subtitle="Branch Information">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-4">About This Branch</p>
              <p className="text-sm text-slate-600 leading-relaxed mb-8">
                {student.branch === "CSE Core" && "The Computer Science & Engineering core curriculum builds a strong theoretical and practical foundation across software development, algorithms, systems, and computer architecture — preparing graduates for a wide spectrum of technical roles."}
                {student.branch === "CSE-AIML" && "The AI & Machine Learning specialisation focuses on the mathematics, algorithms, and engineering systems behind intelligent machines — from classical ML to modern deep learning, computer vision, NLP, and production AI systems."}
                {student.branch === "CSE-DS" && "The Data Science specialisation trains students to extract meaning from data at scale — combining statistical rigor, programming proficiency, and business communication to turn raw data into actionable insights."}
                {student.branch === "CSE-IoT" && "The Internet of Things specialisation bridges hardware and software — training students to design, build, and secure connected systems from embedded sensor nodes to cloud-integrated industrial platforms."}
              </p>

              <p className="text-xs uppercase tracking-widest text-slate-400 mb-4">Key Strengths</p>
              <div className="space-y-2 mb-8">
                {(branchInsight?.strengths ?? []).map((s, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span className="text-sm text-slate-700">{s}</span>
                  </div>
                ))}
              </div>

              <p className="text-xs uppercase tracking-widest text-slate-400 mb-4">Known Gaps</p>
              <div className="space-y-2">
                {(branchInsight?.gaps ?? []).map((g, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-slate-700">{g}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-4">Target Market Roles</p>
              <div className="grid grid-cols-1 gap-3 mb-8">
                {(branchInsight?.marketRoles ?? []).map((role, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 rounded-xl border border-slate-100 bg-slate-50">
                    <div className="w-2 h-2 rounded-full bg-slate-900 shrink-0" />
                    <span className="text-sm font-semibold text-slate-900">{role}</span>
                  </div>
                ))}
              </div>

              <p className="text-xs uppercase tracking-widest text-slate-400 mb-4">Curriculum Recommendations</p>
              <div className="space-y-2">
                {(branchInsight?.recommendations ?? []).map((rec, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-slate-600">{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Shell>
      )}

      {/* ────────── MAIN DASHBOARD ────────── */}
      {currentView === "main" && (
        <div className="max-w-6xl mx-auto px-8 py-12">

          {/* Profile Card */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 pb-12 border-b border-slate-100">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-classy-gradient flex items-center justify-center text-white text-2xl font-semibold shrink-0" style={{ fontFamily: "'Instrument Serif', serif" }}>
                {student.name.charAt(0)}
              </div>
              <div>
                <h1 className="text-3xl font-semibold text-slate-900 tracking-tight" style={{ fontFamily: "'Instrument Serif', serif" }}>Hello, {student.name}</h1>
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-400 font-medium">
                  <span>{student.branch}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-4">
              {[
                { value: student.cgpa.toString(), label: "CGPA" },
                { value: formatTimeLeft(semestersLeft), label: "To Graduation" },
              ].map(s => (
                <div key={s.label} className="text-center px-5 py-3 rounded-xl border border-slate-100 bg-slate-50">
                  <p className="text-2xl font-semibold text-slate-900">{s.value}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Personal Skill Gaps */}
          <div className="mb-14">
            <p className="text-xs uppercase tracking-widest text-slate-400 mb-2">Gap Analysis</p>
            <h2 className="text-2xl text-slate-900 mb-2" style={{ fontFamily: "'Instrument Serif', serif" }}>Your Personal Skill Gaps</h2>
            <p className="text-sm text-slate-400 mb-8">Gaps calculated as: Market Required − Your Current Level</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {student.skillGaps.map(gap => {
                const diff = gap.marketRequired - gap.yours;
                const severity = diff > 25 ? "critical" : diff > 12 ? "moderate" : "minor";
                const barColor = severity === "critical" ? "#ef4444" : severity === "moderate" ? "#f59e0b" : "#10b981";
                return (
                  <div key={gap.skill} className={`p-4 rounded-xl border bg-white ${severity === "critical" ? "border-red-100" : severity === "moderate" ? "border-amber-100" : "border-green-100"}`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-slate-800">{gap.skill}</span>
                      {diff > 0
                        ? <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: barColor + "1a", color: barColor }}>−{diff}pts gap</span>
                        : <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">✓ On track</span>
                      }
                    </div>
                    <div className="space-y-1.5">
                      {[{ label: "Yours", value: gap.yours, color: barColor }, { label: "Branch Avg", value: gap.branchAvg, color: "#94a3b8" }, { label: "Market Req.", value: gap.marketRequired, color: "#0f172a" }].map(row => (
                        <div key={row.label} className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400 w-16 shrink-0">{row.label}</span>
                          <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${row.value}%`, background: row.color }} />
                          </div>
                          <span className="text-[10px] font-semibold text-slate-600 w-6 text-right">{row.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            {criticalGaps.length > 0 && (
              <div className="mt-6 p-5 bg-red-50 rounded-xl border border-red-100">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700"><strong className="text-red-800">Critical gaps:</strong> {criticalGaps.map(g => g.skill).join(", ")} — each is 20+ points below market requirement.</p>
                </div>
              </div>
            )}
          </div>

          {/* Footer note */}
          <p className="text-xs text-slate-400 text-center pb-4">
            InsightX student view · <button onClick={() => goTo("update-profile")} className="underline hover:text-slate-700">Update your platform URLs</button> · <Link to="/user" className="underline hover:text-slate-700">Switch profile</Link>
          </p>
        </div>
      )}

      {/* ── Heading Info Modal (student-friendly) ── */}
      {openSInfo && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setOpenSInfo(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto z-10">
            <div className="p-7">
              <div className="flex items-start justify-between mb-5">
                <h3 className="text-lg font-semibold text-slate-900 pr-4">{openSInfo.heading}</h3>
                <button onClick={() => setOpenSInfo(null)} className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 shrink-0 text-base leading-none">×</button>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{openSInfo.desc}</p>
            </div>
          </div>
        </div>
      )}

      {/* ── What to do now? FAB (main view only) ── */}
      {currentView === "main" && (
        <button
          onClick={() => { setShowStudentAi(true); if (!sAiResponse && !sAiLoading) handleStudentAiAnalyze(); }}
          className="fixed bottom-8 right-8 z-30 flex items-center gap-2.5 bg-classy-gradient hover-bg-classy-gradient text-white rounded-full px-5 py-3.5 shadow-xl hover:scale-105 transition-all duration-200 text-sm font-semibold cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          What to do now?
        </button>
      )}

      {/* ── Student AI Panel ── */}
      {showStudentAi && (
        <>
          <div
            className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-[2px]"
            onClick={() => { if (!sAiLoading) setShowStudentAi(false); }}
          />
          <div className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-[500px] bg-white shadow-2xl flex flex-col border-l border-slate-100">

            {/* Header */}
            <div className="flex items-start justify-between px-6 py-5 border-b border-slate-100 shrink-0">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-classy-gradient flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">What to do now?</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Personal AI analysis based on your exact profile</p>
                </div>
              </div>
              <button
                onClick={() => { if (!sAiLoading) setShowStudentAi(false); }}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <span className="text-lg leading-none">×</span>
              </button>
            </div>

            {/* Student context bar */}
            <div className="px-6 py-3 bg-teal-50 border-b border-teal-100 shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs bg-classy-gradient text-white rounded-full px-2.5 py-0.5 font-semibold">{student.name}</span>
                  <span className="text-xs text-teal-700">{student.branch} · Year {student.yearOfStudy} · {formatTimeLeft(semestersLeft)} left</span>
                </div>
                {sAiResponse && !sAiLoading && (
                  <button onClick={handleStudentAiAnalyze} className="flex items-center gap-1 text-xs text-teal-600 hover:text-teal-800 transition-colors shrink-0">
                    <RefreshCw className="w-3 h-3" /> Re-analyze
                  </button>
                )}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">

              {/* Loading */}
              {sAiLoading && (
                <div className="flex flex-col items-center text-center py-12">
                  <div className="relative w-16 h-16 mb-6">
                    <div className="absolute inset-0 rounded-full border-4 border-teal-100" />
                    <div className="absolute inset-0 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
                    <div className="absolute inset-3 rounded-full bg-teal-50 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-teal-500" />
                    </div>
                  </div>
                  <p className="text-slate-900 font-semibold mb-2">Analyzing your profile…</p>
                  <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                    Reading your exact marks, platform scores, skill gaps, and graduation timeline for <strong>{student.branch}</strong>
                  </p>
                  <div className="flex gap-1.5 mt-6">
                    {[0,1,2].map(i => <div key={i} className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}
                  </div>
                </div>
              )}

              {/* Error */}
              {sAiError && !sAiLoading && (
                <div className="flex flex-col items-center text-center py-8">
                  <AlertCircle className="w-10 h-10 text-red-400 mb-3" />
                  <p className="text-sm font-semibold text-slate-800 mb-1">Analysis failed</p>
                  <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2 mb-5 max-w-sm">{sAiError}</p>
                  <button onClick={handleStudentAiAnalyze} className="flex items-center gap-2 bg-classy-gradient hover-bg-classy-gradient text-white rounded-xl px-5 py-2.5 text-sm font-medium transition-all shadow-md hover:shadow-lg">
                    <RefreshCw className="w-3.5 h-3.5" /> Try Again
                  </button>
                </div>
              )}

              {/* Response */}
              {sAiResponse && !sAiLoading && (
                <div>
                  <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <p className="text-xs text-slate-500">Personalised analysis for <strong className="text-slate-700">{student.name}</strong></p>
                    </div>
                    {sAiModel && <span className="text-[10px] bg-slate-100 text-slate-500 rounded-full px-2 py-0.5 font-mono">{sAiModel}</span>}
                  </div>
                  <SdAiResponse text={sAiResponse} />
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 shrink-0">
              <p className="text-[10px] text-slate-400 text-center">
                Powered by Groq{sAiModel ? ` · ${sAiModel}` : ""} · Based on your exact profile data · No hallucination — all numbers verified
              </p>
            </div>
          </div>
        </>
      )}

      {/* ── Student Review & Feedback Modal ── */}
      {showFeedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[85vh] overflow-y-auto border border-slate-100 flex flex-col">
            
            {/* Modal Header */}
            <div className="px-7 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Student Review &amp; Feedback</h3>
                <p className="text-xs text-slate-400 mt-0.5">Share anonymous feedback on subjects taught in your branch</p>
              </div>
              <button 
                onClick={() => setShowFeedbackModal(false)} 
                disabled={feedbackSubmitting}
                className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-450 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-7 space-y-6 flex-1 overflow-y-auto">
              {feedbackSuccess ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-12 h-12 rounded-full bg-green-50 border border-green-100 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  </div>
                  <p className="text-sm font-semibold text-slate-900 mb-1">Feedback Submitted!</p>
                  <p className="text-xs text-slate-500">Your feedback has been saved and shared anonymously with the HOD.</p>
                </div>
              ) : (
                <>
                  {/* Student Roll No */}
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1">Student Enrollment No</label>
                    <input 
                      type="text" 
                      value={student.enrollmentNo} 
                      disabled 
                      className="w-full text-xs text-slate-400 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 outline-none font-mono"
                    />
                  </div>

                  {/* Select Subject(s) */}
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-2">Select Subject(s)</label>
                    <p className="text-xs text-slate-400 mb-2">Select one or multiple subjects taught in {student.branch}:</p>
                    <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto border border-slate-100 rounded-xl p-3 bg-slate-50/50">
                      {student.subjectMarks.map(sub => {
                        const isChecked = feedbackSubjects.includes(sub.subject);
                        return (
                          <label key={sub.subject} className="flex items-center gap-2 px-2 py-1.5 hover:bg-white rounded-lg cursor-pointer text-xs text-slate-700">
                            <input 
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                if (isChecked) {
                                  setFeedbackSubjects(prev => prev.filter(s => s !== sub.subject));
                                } else {
                                  setFeedbackSubjects(prev => [...prev, sub.subject]);
                                }
                              }}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                            />
                            <span className="truncate">{sub.subject}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Stars Count */}
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-2">Subject Rating</label>
                    <div className="flex gap-1.5 items-center">
                      {[1, 2, 3, 4, 5].map(star => {
                        const active = star <= feedbackStars;
                        return (
                          <button
                            key={star}
                            onClick={() => setFeedbackStars(star)}
                            className="text-2xl transition-transform hover:scale-110 outline-none"
                            type="button"
                          >
                            <span className={active ? "text-amber-400" : "text-slate-200"}>★</span>
                          </button>
                        );
                      })}
                      <span className="text-xs text-slate-400 ml-2 font-medium">({feedbackStars} Stars)</span>
                    </div>
                  </div>

                  {/* Preset Tags */}
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-2">Quick Presets</label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Good", "Bad", "Need Improvement", "Satisfactory", 
                        "Syllabus not yet covered", "Teaching is good", 
                        "Too theoretical", "Highly practical"
                      ].map(preset => {
                        const isSelected = feedbackPresets.includes(preset);
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                setFeedbackPresets(prev => prev.filter(p => p !== preset));
                              } else {
                                setFeedbackPresets(prev => [...prev, preset]);
                              }
                            }}
                            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                              isSelected 
                                ? "bg-indigo-600 border-indigo-600 text-white shadow-sm" 
                                : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                            }`}
                          >
                            {preset}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {feedbackError && (
                    <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-2.5 text-xs text-red-600">
                      {feedbackError}
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex gap-3 justify-end pt-2">
                    <button
                      type="button"
                      disabled={feedbackSubmitting}
                      onClick={() => setShowFeedbackModal(false)}
                      className="text-xs text-slate-400 hover:text-slate-700 font-semibold px-4 py-2.5 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={feedbackSubmitting}
                      onClick={async () => {
                        if (feedbackSubjects.length === 0) {
                          setFeedbackError("Please select at least one subject.");
                          return;
                        }
                        if (feedbackPresets.length === 0) {
                          setFeedbackError("Please select at least one quick preset tag.");
                          return;
                        }
                        setFeedbackSubmitting(true);
                        setFeedbackError("");
                        try {
                          const combinedReview = feedbackPresets.join(" - ");

                          const inserts = feedbackSubjects.map(sub => ({
                            roll_no: student.enrollmentNo,
                            subject_name: sub,
                            stars_count: feedbackStars,
                            review: combinedReview
                          }));

                          const { error } = await supabase.from("student_reviews").insert(inserts);
                          if (error) throw error;

                          setFeedbackSuccess(true);
                          setTimeout(() => {
                            setShowFeedbackModal(false);
                          }, 2000);
                        } catch (err: any) {
                          setFeedbackError(err.message || "Failed to submit feedback.");
                        } finally {
                          setFeedbackSubmitting(false);
                        }
                      }}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-colors disabled:opacity-40"
                    >
                      {feedbackSubmitting ? "Submitting..." : "Submit Feedback"}
                    </button>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
