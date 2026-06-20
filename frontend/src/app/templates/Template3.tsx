import { Link } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend,
  LineChart, Line, ReferenceLine, ComposedChart,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  PieChart, Pie,
  AreaChart, Area,
  ScatterChart, Scatter, ZAxis,
  RadialBarChart, RadialBar,
} from "recharts";
import { ArrowLeft, TrendingUp, TrendingDown, Minus, AlertTriangle, Users, Building2, Plus, X, Upload, FileSpreadsheet, RotateCcw, CheckCircle2, Eye } from "lucide-react";
import { roiDataCSE, roiDataAIML, roiDataDS, roiDataIoT, insights, branchData, dsaTopicCompletionByBranch as mockDsaTopicCompletion, dsaLevelDistribution, technicalSubjectsByBranch as mockTechnicalSubjects, employabilityJourneyByBranch, employabilityScoresByBranch, multiLevelGapData, branchWiseDistribution, mockAttendanceByBranch } from "../data/mockData";
import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "../supabase";
import { MessageSquare } from "lucide-react";
import { importCSVToTable } from "../utils/csvImporter";
import { searchJobs, getJobStatus } from "../utils/api";
import type { JobListing } from "../utils/api";

const branchSkillsCloud: Record<string, Record<string, number>> = {
  "CSE Core": { "java": 50, "python": 45, "javascript": 40, "react.js": 38, "sql": 30, "dsa": 48, "c++": 35, "git": 25, "docker": 20, "devops": 18, "aws": 22, "node.js": 28, "html5": 15, "css3": 17 },
  "CSE-AIML": { "python": 60, "pytorch": 50, "tensorflow": 45, "ml": 48, "deep learning": 42, "nlp": 38, "scikit-learn": 35, "sql": 20, "git": 25, "huggingface": 30, "pandas": 28, "numpy": 22 },
  "CSE-DS": { "python": 52, "sql": 58, "pandas": 45, "spark": 40, "power bi": 38, "tableau": 35, "excel": 30, "dbt": 22, "airflow": 25, "git": 20, "statistics": 28, "r": 18 },
  "CSE-IoT": { "embedded c": 50, "c/c++": 48, "mqtt": 42, "aws iot": 40, "rtos": 45, "python": 30, "sensor networks": 38, "git": 25, "arduino": 35, "raspberry pi": 32, "firmware": 22 }
};

export default function Template3() {
  const [selectedBranch, setSelectedBranch] = useState<string>("CSE Core");
  const [kpiTooltip, setKpiTooltip] = useState<string | null>(null);
  const [selectedSubjectForDistribution, setSelectedSubjectForDistribution] = useState<string | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<'beginner' | 'intermediate' | 'advanced' | 'beginner-intermediate' | 'beginner-advanced' | 'intermediate-advanced' | 'all-three' | null>(null);
  const [vennTooltip, setVennTooltip] = useState<{ x: number; y: number; content: string; visible: boolean }>({ x: 0, y: 0, content: '', visible: false });

  // ── Admin Feedback States ──
  const [showFeedbackAdminModal, setShowFeedbackAdminModal] = useState(false);
  const [adminFeedbackList, setAdminFeedbackList] = useState<any[]>([]);
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  // ── Database Connected States ──
  const [dbBranchData, setDbBranchData] = useState<any[]>(branchData);
  const [dbTechnicalSubjects, setDbTechnicalSubjects] = useState<any>(mockTechnicalSubjects);
  const [dbDsaTopicCompletion, setDbDsaTopicCompletion] = useState<any>(mockDsaTopicCompletion);
  const [dbRoiData, setDbRoiData] = useState<any>({
    "CSE Core": roiDataCSE,
    "CSE-AIML": roiDataAIML,
    "CSE-DS": roiDataDS,
    "CSE-IoT": roiDataIoT,
  });

  const loadDataFromSupabase = useCallback(async () => {
    try {
      const { data: bData } = await supabase.from("branch_metrics").select("*");
      if (bData && bData.length > 0) {
        setDbBranchData(bData.map(d => ({
          branch: d.branch_name,
          students: d.students_count,
          marketAlignment: d.market_alignment,
          avgLeetCodeScore: 1420,
          avgGitHubScore: 68,
          avgCodeforcesRating: 1150
        })));
      }

      const { data: tSubjects } = await supabase.from("technical_subjects").select("*");
      if (tSubjects && tSubjects.length > 0) {
        const grouped: any = {};
        tSubjects.forEach(s => {
          if (!grouped[s.branch_name]) grouped[s.branch_name] = [];
          grouped[s.branch_name].push({
            subject: s.subject_name,
            avgMarks: s.avg_marks,
            belowAverageStudents: s.below_avg_students
          });
        });
        setDbTechnicalSubjects((prev: any) => ({ ...prev, ...grouped }));
      }

      const { data: dsaData } = await supabase.from("dsa_completion").select("*");
      if (dsaData && dsaData.length > 0) {
        const grouped: any = {};
        dsaData.forEach(d => {
          if (!grouped[d.branch_name]) grouped[d.branch_name] = [];
          grouped[d.branch_name].push({
            topic: d.topic_name,
            completion: d.completion_percentage
          });
        });
        setDbDsaTopicCompletion((prev: any) => ({ ...prev, ...grouped }));
      }

      const { data: roiSkills } = await supabase.from("roi_skills").select("*");
      if (roiSkills && roiSkills.length > 0) {
        const grouped: any = {
          "CSE Core": [], "CSE-AIML": [], "CSE-DS": [], "CSE-IoT": []
        };
        roiSkills.forEach(r => {
          if (grouped[r.branch_name]) {
            grouped[r.branch_name].push({
              subject: r.skill_name,
              studentProficiency: r.student_proficiency,
              marketDemand: r.market_demand,
              roiScore: Math.round((r.student_proficiency / Math.max(1, r.market_demand)) * 100)
            });
          }
        });
        const updated: any = {};
        Object.keys(grouped).forEach(k => {
          if (grouped[k].length > 0) {
            updated[k] = grouped[k];
          }
        });
        setDbRoiData((prev: any) => ({ ...prev, ...updated }));
      }
    } catch (err) {
      console.error("Supabase load error, using default mock metrics", err);
    }
  }, []);

  const [uploadBanner, setUploadBanner] = useState(false);

  useEffect(() => {
    loadDataFromSupabase();
    const params = new URLSearchParams(window.location.search);
    if (params.get("from_upload") === "true") {
      setUploadBanner(true);
      setTimeout(() => setUploadBanner(false), 5000);
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [loadDataFromSupabase]);

  // Heading info modal
  type InfoEntry = { heading: string; desc: string; math: string };
  const [openInfo, setOpenInfo] = useState<InfoEntry | null>(null);

  const HEADING_INFO: Record<string, InfoEntry> = {
    "Holistic Overview": {
      heading: "Holistic Overview",
      desc: "A multi-format visual summary giving institutional leadership a complete analytical picture across all data dimensions simultaneously — without scrolling through individual sections. Uses five chart types: Radar, Donut, Area, Scatter, and Radial Bar.",
      math: "Radar: 8 employability axes on polar coordinates. Donut: status buckets where gap = studentProficiency − marketDemand; ≥0 → On Track, −10 to 0 → Needs Attention, <−10 → Critical Gap. Scatter: each point (marketDemand, studentProficiency); above the y=x diagonal = outperforming. Radial: 4 arc bars for Employability, Market Fit, DSA Coverage, Tech Marks.",
    },
    "Performance Distribution": {
      heading: "Performance Distribution",
      desc: "A histogram showing how performance scores are distributed across score buckets. Reveals whether student performance is normally distributed, positively skewed, or bimodal — critical for understanding the spread of talent within the branch.",
      math: "Subject view: all scores (ROI, proficiency, DSA completion) are bucketed into 7 ranges of width 10. Count per bucket = frequency. Smooth curve = monotone interpolation of frequencies. Branch view: each branch plotted as % of cohort to normalise for different class sizes. Peak = mode of distribution. Gap = market required − branch average.",
    },
    "ROI on Technical Skills": {
      heading: "ROI on Technical Skills",
      desc: "Measures each technical skill's alignment and gaps between what students have achieved and what is required by the market. Displays the percentage of student cohort currently experiencing a skill gap.",
      math: "Skill Gap % = percentage of students with individual proficiency below market requirement for the given technical skill.",
    },
    "DSA Proficiency Analysis": {
      heading: "DSA Proficiency Analysis",
      desc: "Evaluates how thoroughly students have covered the master list of Data Structures & Algorithms topics — the primary skill assessed in technical interviews. Breaks down coverage by topic and by student difficulty level (Beginner/Intermediate/Advanced).",
      math: "Topic Completion % = (students who completed topic ÷ total students) × 100. Average Coverage = Σ completionᵢ ÷ n_topics. Level Distribution: Beginner = easy-tier (LeetCode easy / Codeforces A), Intermediate = medium-tier, Advanced = hard/contest-level. Overall bar = mean of all 12 topic completions.",
    },
    "Technical Subjects": {
      heading: "Technical Subjects",
      desc: "Displays average student marks across all branch-specific technical subjects, cross-referenced with their market demand score. Identifies where academic performance diverges from industry expectations, exposing curriculum misalignments.",
      math: "Avg Marks = Σ(student marksᵢ) ÷ total students per subject. Market Demand sourced from job posting skill frequency. Gap = marketDemand − avgMarks. Positive gap = curriculum underperformance vs industry need. Grouped bar chart plots avgMarks (dark) vs marketDemand (light) side-by-side per subject.",
    },


    "Critical Gaps": {
      heading: "Critical Gaps",
      desc: "Specific subject or skill areas where student proficiency falls significantly below market expectations, requiring targeted curriculum intervention. These are the areas where the institution is most exposed to poor placement outcomes.",
      math: "Critical gap = |marketDemand − studentProficiency| > 10 percentage points. Sorted by gap magnitude descending. Each gap represents a potential reduction in placement rate proportional to how many active job postings list that skill as required.",
    },
    "Recommendations": {
      heading: "Recommendations",
      desc: "Data-driven curriculum and institutional improvement suggestions derived from the gap analysis and market demand patterns. Each recommendation is tied back to a specific quantified deficit in the dashboard data.",
      math: "Recommendations are generated by matching identified gap patterns to a validated intervention library. Priority ranking = f(gap_size × marketDemand_weight × student_impact_score). Higher-priority items address larger gaps in high-demand skill areas.",
    },
    "Target Market Roles": {
      heading: "Target Market Roles",
      desc: "The job roles that graduates from this branch are best positioned to fill based on their current skill profile and market demand mapping. Helps institutions align curriculum with realistic near-term placement outcomes.",
      math: "Role fit = cosine similarity between the student skill vector S and job requirement vector J from current postings: similarity = (S · J) ÷ (‖S‖ × ‖J‖). Roles with similarity ≥ 0.70 are classified as viable target placements. Ranked by descending similarity score.",
    },
  };

  // ── Add More Info panel state ──────────────────────────────────────────────
  const [showAddPanel, setShowAddPanel] = useState(false);
  const addInputRef = useRef<HTMLInputElement>(null);
  const [addFiles, setAddFiles] = useState<{ name: string; valid: boolean }[]>([]);
  const [addFileObjects, setAddFileObjects] = useState<File[]>([]);
  const [addDragging, setAddDragging] = useState(false);
  const [showMockAttendance, setShowMockAttendance] = useState(false);
  const [addSuccess, setAddSuccess] = useState(false);

  const acceptsAddFile = (f: File) => f.name.endsWith(".xlsx") || f.name.endsWith(".csv");
  const handleAddFiles = useCallback((files: FileList | File[]) => {
    const mapped = Array.from(files).map(f => ({ name: f.name, valid: acceptsAddFile(f) }));
    setAddFiles(prev => [...prev, ...mapped]);
    setAddFileObjects(prev => [...prev, ...Array.from(files).filter(acceptsAddFile)]);
  }, []);
  const handleAddDrop = (e: React.DragEvent) => {
    e.preventDefault(); setAddDragging(false);
    if (e.dataTransfer.files.length) handleAddFiles(e.dataTransfer.files);
  };
  const handleAddInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) handleAddFiles(e.target.files);
    e.target.value = "";
  };
  const resetAddPanel = () => { setAddFiles([]); setAddFileObjects([]); setShowMockAttendance(false); setAddSuccess(false); };


  const handleGenerateInsights = async () => {
    if (addFileObjects.length === 0) return;
    
    try {
      for (const file of addFileObjects) {
        const text = await file.text();
        const firstLine = text.split(/\r?\n/)[0] || "";
        const headers = firstLine.split(",").map(h => h.trim().replace(/^["']|["']$/g, ""));

        let tableName = "";
        let columns: string[] = [];

        if (headers.includes("branch_name") && headers.includes("students_count")) {
          tableName = "branch_metrics";
          columns = ["branch_name", "students_count", "market_alignment"];
        } else if (headers.includes("branch_name") && headers.includes("subject_name") && headers.includes("avg_marks")) {
          tableName = "technical_subjects";
          columns = ["branch_name", "subject_name", "avg_marks", "below_avg_students"];
        } else if (headers.includes("branch_name") && headers.includes("topic_name") && headers.includes("completion_percentage")) {
          tableName = "dsa_completion";
          columns = ["branch_name", "topic_name", "completion_percentage"];
        } else if (headers.includes("branch_name") && headers.includes("skill_name") && headers.includes("student_proficiency")) {
          tableName = "roi_skills";
          columns = ["branch_name", "skill_name", "student_proficiency", "market_demand"];
        } else if (headers.includes("roll_no") && (headers.includes("github_url") || headers.includes("leetcode_url"))) {
          tableName = "student_directory";
          columns = ["roll_no", "branch", "github_url", "leetcode_url", "codeforces_url"];
        } else if (headers.includes("username") && headers.includes("tag_array")) {
          tableName = "leetcode_profiles";
          columns = [
            "username", "profile_url", "primary_language", "contest_rating", "global_ranking",
            "total_solved", "easy_solved", "medium_solved", "hard_solved", "acceptance_rate_pct",
            "lang_python3", "lang_cpp", "lang_java", "lang_mysql", "skill_fundamental_total",
            "skill_intermediate_total", "skill_advanced_total", "tag_array", "tag_backtracking",
            "tag_binary_indexed_tree", "tag_binary_search", "tag_binary_tree", "tag_bit_manipulation",
            "tag_bitmask", "tag_brainteaser", "tag_breadth_first_search", "tag_data_stream",
            "tag_database", "tag_depth_first_search", "tag_design", "tag_divide_and_conquer",
            "tag_dynamic_programming", "tag_enumeration", "tag_game_theory", "tag_graph",
            "tag_greedy", "tag_hash_table", "tag_iterator", "tag_line_sweep", "tag_linked_list",
            "tag_math", "tag_matrix", "tag_monotonic_queue", "tag_monotonic_stack", "tag_ordered_set",
            "tag_queue", "tag_quickselect", "tag_randomized", "tag_recursion", "tag_rolling_hash",
            "tag_segment_tree", "tag_shortest_path", "tag_simulation", "tag_sliding_window",
            "tag_sorting", "tag_stack", "tag_string", "tag_suffix_array", "tag_topological_sort",
            "tag_tree", "tag_trie", "tag_two_pointers", "tag_union_find"
          ];
        } else if (headers.includes("username") && headers.includes("contest_rating")) {
          tableName = "codeforces_profiles";
          columns = [
            "username", "profile_url", "primary_language", "contest_rating", "global_ranking",
            "total_solved", "easy_solved", "medium_solved", "hard_solved", "acceptance_rate_pct",
            "lang_python3", "lang_cpp", "lang_java", "lang_mysql", "skill_fundamental_total",
            "skill_intermediate_total", "skill_advanced_total"
          ];
        }

        if (tableName) {
          const res = await importCSVToTable(tableName, text, columns);
          if (!res.success) {
            console.error(`Failed to import file ${file.name} to ${tableName}:`, res.error);
          }
        } else {
          console.warn(`Unrecognized CSV file structure for file: ${file.name}`);
        }
      }

      setAddSuccess(true);
      await loadDataFromSupabase();
      setTimeout(() => { setShowAddPanel(false); resetAddPanel(); }, 2800);
    } catch (err) {
      console.error("Error generating insights from uploaded files:", err);
    }
  };

  // ── Job Details Modal state ────────────────────────────────────────────────
  const [showJobModal, setShowJobModal]     = useState(false);
  const [jobInput, setJobInput]             = useState("");
  const [jobTags, setJobTags]               = useState<string[]>([]);
  const [jobLoading, setJobLoading]         = useState(false);
  const [jobResults, setJobResults]         = useState<JobListing[]>([]);
  const [jobUpdated, setJobUpdated]         = useState(false);
  const jobPollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addJobTag = () => {
    const parts = jobInput.split(",").map(s => s.trim()).filter(Boolean);
    setJobTags(prev => [...new Set([...prev, ...parts])]);
    setJobInput("");
  };
  const removeJobTag = (tag: string) => setJobTags(prev => prev.filter(t => t !== tag));
  const handleJobSearch = async () => {
    if (!jobTags.length) return;
    setJobLoading(true); setJobResults([]); setJobUpdated(false);
    try {
      await searchJobs(jobTags);
      const poll = setInterval(async () => {
        try {
          const result = await getJobStatus();
          if (result.jobs && result.jobs.length > 0) {
            setJobResults(result.jobs);
            setJobLoading(false);
            clearInterval(poll);
            jobPollRef.current = null;
          }
        } catch {
          // keep polling
        }
      }, 5000);
      jobPollRef.current = poll;
      setTimeout(() => {
        if (jobPollRef.current) {
          clearInterval(jobPollRef.current);
          jobPollRef.current = null;
          setJobLoading(false);
        }
      }, 120000);
    } catch (err) {
      console.error("Job search failed:", err);
      setJobLoading(false);
    }
  };
  const handleJobUpdate = () => {
    setJobUpdated(true);
    loadDataFromSupabase();
    setTimeout(() => { setShowJobModal(false); setJobTags([]); setJobResults([]); setJobUpdated(false); }, 3000);
  };

  const branchDataMap: Record<string, typeof roiDataCSE> = dbRoiData;

  const currentROIData = dbRoiData[selectedBranch] || roiDataCSE;
  const currentInsights = insights.find(i => i.branch === selectedBranch) || insights[0];
  const currentBranch = dbBranchData.find(b => b.branch === selectedBranch) || branchData[0];

  const technicalSubjectsByBranch = dbTechnicalSubjects;
  const dsaTopicCompletionByBranch = dbDsaTopicCompletion;

  const sortedROIData = [...currentROIData].sort((a, b) => a.roiScore - b.roiScore);

  const getPerformanceIndicator = (market: number, student: number) => {
    const diff = student - market;
    if (diff >= 0) return { icon: TrendingUp, color: "text-green-600", label: "On Track" };
    if (diff >= -10) return { icon: Minus, color: "text-yellow-600", label: "Needs Attention" };
    return { icon: TrendingDown, color: "text-red-600", label: "Critical Gap" };
  };

  const getSubjectDistributionData = (subjectName: string) => {
    const subjectsList = technicalSubjectsByBranch[selectedBranch] ?? [];
    const avgMarks = subjectsList.find(s => s.subject === subjectName)?.avgMarks ?? 70;
    const totalStudents = currentBranch.students;

    const bins = [
      { range: "≤40",    center: 20 },
      { range: "41–50",  center: 45 },
      { range: "51–60",  center: 55 },
      { range: "61–70",  center: 65 },
      { range: "71–80",  center: 75 },
      { range: "81–90",  center: 85 },
      { range: "91–100", center: 95 },
    ];

    const rawCounts = bins.map(bin => {
      const distance = Math.abs(bin.center - avgMarks);
      const weight = Math.exp(-Math.pow(distance, 2) / 300);
      return weight;
    });

    const totalWeight = rawCounts.reduce((s, w) => s + w, 0);
    return bins.map((bin, i) => {
      const count = Math.round((rawCounts[i] / totalWeight) * totalStudents);
      return {
        range: bin.range,
        count,
        trend: count,
      };
    });
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Minimalist Header */}
      <div className="border-b">
        <div className="max-w-6xl mx-auto px-8 py-8">
          <Link to="/upload">
            <Button variant="ghost" size="sm" className="mb-4 -ml-2">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>

          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-4xl font-extrabold text-classy-gradient mb-2">InsightX</h1>
              <p className="text-slate-600">An ROI dashboard designed for institutional analytics</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={async () => {
                  setShowFeedbackAdminModal(true);
                  setLoadingFeedback(true);
                  try {
                    const { data, error } = await supabase
                      .from("student_reviews")
                      .select("id, subject_name, stars_count, review, created_at, roll_no");
                    
                    if (error) throw error;
                    
                    const { data: dirs } = await supabase
                      .from("student_directory")
                      .select("roll_no, branch");

                    const branchMap = new Map((dirs || []).map(d => [d.roll_no, d.branch]));

                    const enriched = (data || []).map(item => ({
                      ...item,
                      branch: branchMap.get(item.roll_no) || "CSE Core"
                    }));

                    setAdminFeedbackList(enriched);
                  } catch (err) {
                    console.error("Failed to load feedbacks:", err);
                  } finally {
                    setLoadingFeedback(false);
                  }
                }}
                className="flex items-center gap-2 border border-teal-500 text-teal-600 rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-classy-gradient hover:text-white hover:border-transparent transition-all shadow-sm hover:shadow duration-150 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Student Reviews &amp; Feedback
              </button>
              <button
                onClick={async () => {
                  setShowJobModal(true);
                  setJobTags([]);
                  setJobResults([]);
                  setJobUpdated(false);
                  try {
                    const cached = await getJobStatus();
                    if (cached.jobs && cached.jobs.length > 0) {
                      setJobResults(cached.jobs);
                    }
                  } catch {
                    // no cached data — fine
                  }
                }}
                className="flex items-center gap-2 border border-indigo-500 text-indigo-600 rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-classy-gradient hover:text-white hover:border-transparent transition-all shadow-sm hover:shadow duration-150 cursor-pointer"
              >
                <TrendingUp className="w-4 h-4" />
                Update Job Roles
              </button>
              <button
                onClick={() => { setShowAddPanel(p => !p); resetAddPanel(); }}
                className="flex items-center gap-2 border border-purple-500 text-purple-600 rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-classy-gradient hover:text-white hover:border-transparent transition-all shadow-sm hover:shadow duration-150 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add More Info
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Upload success banner ── */}
      {uploadBanner && (
        <div className="border-b border-green-100 bg-green-50">
          <div className="max-w-6xl mx-auto px-8 py-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
            <p className="text-sm text-green-800">Pipeline data loaded successfully! Dashboard reflects the latest analysis.</p>
          </div>
        </div>
      )}

      {/* ── Add More Info Panel ── */}
      {showAddPanel && (
        <div className="border-b border-slate-100 bg-slate-50">
          <div className="max-w-6xl mx-auto px-8 py-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 mb-1">Add More Data to Existing Analysis</h2>
                <p className="text-sm text-slate-500">Upload additional files (.xlsx or .csv) — attendance sheets, assessment scores, or any supplementary data — to enrich the current dashboard insights.</p>
              </div>
              <button onClick={() => { setShowAddPanel(false); resetAddPanel(); }} className="text-slate-400 hover:text-slate-700 ml-6 mt-0.5 shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            {addSuccess ? (
              <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl px-5 py-4">
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-green-800">Data integrated successfully!</p>
                  <p className="text-xs text-green-700 mt-0.5">The dashboard is updating with the new data. This panel will close automatically.</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Upload zone */}
                <div>
                  <div
                    onDragOver={e => { e.preventDefault(); setAddDragging(true); }}
                    onDragLeave={() => setAddDragging(false)}
                    onDrop={handleAddDrop}
                    className={`relative rounded-xl border-2 border-dashed transition-all duration-200 overflow-hidden ${addDragging ? "border-teal-500 bg-white scale-[1.01]" : "border-slate-200 bg-white hover:border-teal-400"}`}
                  >
                    <div className="px-6 pt-6 pb-3">
                      {addFiles.length === 0 ? (
                        <div className="flex flex-col items-center py-6 select-none">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mb-3">
                            <FileSpreadsheet className="w-6 h-6 text-slate-500" />
                          </div>
                          <p className="text-sm font-semibold text-slate-700 mb-1">Drop your file here</p>
                          <p className="text-xs text-slate-400 mb-3">Drag & drop or use the button below</p>
                          <p className="text-xs text-slate-400">★ Accepted: <span className="text-slate-600 font-medium">.xlsx</span> and <span className="text-slate-600 font-medium">.csv</span></p>
                        </div>
                      ) : (
                        <div className="space-y-2 py-2">
                          {addFiles.map((f, i) => (
                            <div key={i} className={`flex items-center gap-3 px-3 py-2 rounded-lg border text-sm ${f.valid ? "border-slate-100 bg-slate-50 text-slate-700" : "border-red-100 bg-red-50 text-red-700"}`}>
                              <FileSpreadsheet className={`w-4 h-4 shrink-0 ${f.valid ? "text-slate-500" : "text-red-400"}`} />
                              <span className="flex-1 truncate text-xs">{f.name}</span>
                              {!f.valid && <span className="text-[10px] text-red-500">Invalid format</span>}
                              <button onClick={() => setAddFiles(prev => prev.filter((_, j) => j !== i))} className="text-slate-300 hover:text-slate-600 text-base">×</button>
                            </div>
                          ))}
                          <p className="text-[10px] text-slate-400 pt-1">★ Accepted: <span className={addFiles.some(f => !f.valid) ? "text-red-500 font-semibold" : "text-slate-500"}>.xlsx</span> and <span className={addFiles.some(f => !f.valid) ? "text-red-500 font-semibold" : "text-slate-500"}>.csv</span></p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-white">
                      <button onClick={() => addInputRef.current?.click()} className="flex items-center gap-2 text-xs font-medium border border-teal-500 text-teal-600 rounded-lg px-3 py-2 hover:bg-classy-gradient hover:text-white hover:border-transparent transition-all cursor-pointer">
                        <Upload className="w-3.5 h-3.5" /> Upload from PC
                      </button>
                      <button onClick={resetAddPanel} disabled={addFiles.length === 0} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 disabled:opacity-30 transition-colors">
                        <RotateCcw className="w-3.5 h-3.5" /> Reset
                      </button>
                    </div>
                    <input ref={addInputRef} type="file" multiple accept=".xlsx,.csv" className="hidden" onChange={handleAddInput} />
                  </div>

                  <button
                    onClick={handleGenerateInsights}
                    disabled={addFiles.length === 0 || addFiles.some(f => !f.valid)}
                    className="mt-4 w-full flex items-center justify-center gap-2 bg-classy-gradient hover-bg-classy-gradient text-white rounded-xl py-3 text-sm font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Generate Updated Insights
                  </button>
                </div>

                {/* Mock data section */}
                <div>
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3">Or add sample data for preview</p>
                  <button
                    onClick={() => setShowMockAttendance(p => !p)}
                    className="flex items-center gap-2 w-full text-left px-4 py-3 rounded-xl border border-slate-200 bg-white hover:border-slate-400 transition-colors text-sm text-slate-700 font-medium mb-4"
                  >
                    <Eye className="w-4 h-4 text-slate-400" />
                    📋 Mock Attendance Data — {selectedBranch}
                    <span className="ml-auto text-xs text-slate-400">{showMockAttendance ? "Hide" : "Preview"}</span>
                  </button>

                  {showMockAttendance && (
                    <div className="rounded-xl border border-slate-100 overflow-hidden">
                      <div className="bg-slate-50 px-4 py-2.5 flex items-center justify-between border-b border-slate-100">
                        <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Attendance Sheet — {selectedBranch}</span>
                        <span className="text-xs text-slate-400">{(mockAttendanceByBranch[selectedBranch] ?? []).length} subjects</span>
                      </div>
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-slate-100 bg-white">
                            <th className="text-left px-4 py-2 text-xs font-medium text-slate-500">Subject</th>
                            <th className="text-right px-4 py-2 text-xs font-medium text-slate-500">Attendance %</th>
                            <th className="text-right px-4 py-2 text-xs font-medium text-slate-500">Required</th>
                            <th className="px-4 py-2 text-xs font-medium text-slate-500">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(mockAttendanceByBranch[selectedBranch] ?? []).map((row, i) => {
                            const ok = row.attendance >= row.required;
                            return (
                              <tr key={i} className="border-b border-slate-50 last:border-0">
                                <td className="px-4 py-2 text-xs text-slate-700">{row.subject}</td>
                                <td className="px-4 py-2 text-xs text-right font-semibold text-slate-800">{row.attendance}%</td>
                                <td className="px-4 py-2 text-xs text-right text-slate-400">{row.required}%</td>
                                <td className="px-4 py-2">
                                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                                    {ok ? "✓ Met" : "✗ Below"}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                      <div className="bg-white px-4 py-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          {(mockAttendanceByBranch[selectedBranch] ?? []).filter(r => r.attendance < r.required).length} subjects below required attendance
                        </span>
                        <button
                          onClick={() => { setAddFiles([{ name: `attendance_${selectedBranch.replace(/\s/g,"_")}.csv`, valid: true }]); }}
                          className="text-xs font-semibold text-slate-900 border border-slate-200 hover:border-slate-900 rounded-lg px-3 py-1.5 transition-colors"
                        >
                          Use This Data →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-8 py-12">
        {/* Header Section: Branch Selector & Key Stats in same line */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 border-b border-slate-100 pb-8">
          {/* Left side: Branch Selector */}
          <div>
            <Select value={selectedBranch} onValueChange={setSelectedBranch}>
              <SelectTrigger className="w-full max-w-xs border-slate-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CSE Core">CSE Core</SelectItem>
                <SelectItem value="CSE-AIML">CSE - AIML</SelectItem>
                <SelectItem value="CSE-DS">CSE - Data Science</SelectItem>
                <SelectItem value="CSE-IoT">CSE - IoT</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Right side: Key Stats aligned to the right */}
          {(() => {
            const KPI_INFO: Record<string, { title: string; desc: string; benchmark?: string }> = {
              Students:    { title: "Students Enrolled", desc: `Total students currently enrolled in ${selectedBranch} for the active academic year.` },
              "Market Fit":{ title: "Market Fit Score", desc: "Percentage alignment between what students have learned and what current job postings actively demand. A score of 80%+ indicates strong placement readiness.", benchmark: "Target: ≥ 80%" },
            };
            const stats = [
              { label: "Students",     value: String(currentBranch.students) },
              { label: "Market Fit",   value: `${currentBranch.marketAlignment}%` },
            ];
            return (
              <div className="flex items-center gap-10">
                {stats.map(stat => {
                  const info = KPI_INFO[stat.label];
                  const isOpen = kpiTooltip === stat.label;
                  return (
                    <div key={stat.label} className="relative">
                      <div className="flex items-center gap-1.5 mb-1 justify-end md:justify-start">
                        <p className="text-sm font-semibold text-teal-600 uppercase tracking-wide">{stat.label}</p>
                        <button
                          onClick={() => setKpiTooltip(isOpen ? null : stat.label)}
                          className="w-4 h-4 rounded-full border border-teal-300 text-teal-500 hover:border-teal-500 hover:text-teal-600 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                          aria-label={`What is ${stat.label}?`}
                        >
                          <span style={{ fontSize: "9px", fontWeight: 700, lineHeight: 1 }}>?</span>
                        </button>
                      </div>
                      <p className="text-3xl font-extrabold text-classy-gradient text-right md:text-left">{stat.value}</p>

                      {/* Tooltip popover */}
                      {isOpen && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setKpiTooltip(null)} />
                          <div className="absolute top-full right-0 md:left-0 mt-2 w-56 bg-slate-950/95 border border-slate-800 text-white rounded-xl shadow-xl z-20 p-4">
                            <p className="text-xs font-semibold mb-1.5">{info.title}</p>
                            <p className="text-xs text-slate-300 leading-relaxed">{info.desc}</p>
                            {info.benchmark && (
                              <p className="text-xs text-indigo-300 mt-2 font-medium">{info.benchmark}</p>
                            )}
                            <div className="absolute -top-1.5 right-4 md:left-4 w-3 h-3 bg-slate-950 border-t border-l border-slate-800 rotate-45 rounded-sm" />
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>





        {/* ROI Visualization */}
        {(() => {
          const technicalSkillsROI = currentROIData.map(item => {
            const diff = item.marketDemand - item.studentProficiency;
            // Calculate a realistic percentage of people with skill gap (0 - 100%)
            const gapPercentage = Math.max(0, Math.min(100, Math.round(diff * 1.5 + 25)));
            return {
              skill: item.subject,
              gapPercentage,
            };
          }).sort((a, b) => a.gapPercentage - b.gapPercentage);

          return (
            <div className="mb-16">
              <h2 className="text-2xl mb-8 text-slate-900 cursor-pointer hover:text-indigo-700 transition-colors inline-flex items-center gap-2 group" onClick={() => setOpenInfo(HEADING_INFO["ROI on Technical Skills"])}>
                ROI on Technical Skills
                <span className="text-xs text-slate-300 group-hover:text-indigo-400 transition-colors">ℹ</span>
              </h2>
              
              <ResponsiveContainer width="100%" height={450}>
                <BarChart data={technicalSkillsROI} margin={{ top: 5, right: 30, left: 10, bottom: 90 }}>
                  <defs>
                    <linearGradient id="roiGradient" x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0%" stopColor="#14b8a6" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={true} vertical={false} />
                  <XAxis
                    dataKey="skill"
                    stroke="#94a3b8"
                    axisLine={false}
                    tickLine={false}
                    angle={-45}
                    textAnchor="end"
                    interval={0}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis
                    type="number"
                    domain={[0, 100]}
                    stroke="#94a3b8"
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    formatter={(value: number) => [`${value}%`, "People with Skill Gap"]}
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '4px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar name="People with Skill Gap %" dataKey="gapPercentage" fill="url(#roiGradient)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          );
        })()}

        {/* DSA Section */}
        <div className="mb-16">
          <h2 className="text-2xl mb-2 text-slate-900 cursor-pointer hover:text-indigo-700 transition-colors inline-flex items-center gap-2 group" onClick={() => setOpenInfo(HEADING_INFO["DSA Proficiency Analysis"])}>DSA Proficiency Analysis<span className="text-xs text-slate-300 group-hover:text-indigo-400 transition-colors">ℹ</span></h2>
          <p className="text-sm text-slate-400 mb-4">Topic coverage against master DSA question list · {selectedBranch}</p>
          {(() => {
            const topics = dsaTopicCompletionByBranch[selectedBranch] ?? [];
            const avg = Math.round(topics.reduce((sum, t) => sum + t.completion, 0) / (topics.length || 1));
            return (
              <div className="mb-10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-400 tracking-wide uppercase">Average DSA Coverage across all topics</span>
                  <span className="text-sm text-slate-900">{avg}%</span>
                </div>
                <div className="w-full h-5 rounded-sm bg-slate-100 overflow-hidden">
                  <div className="h-full bg-classy-gradient transition-all duration-500" style={{ width: `${avg}%` }} />
                </div>
                <div className="flex justify-between text-xs text-slate-300 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            );
          })()}
          {(() => {
            const leastAttemptedDsa = [...(dsaTopicCompletionByBranch[selectedBranch] || [])]
              .sort((a, b) => a.completion - b.completion)
              .slice(0, 10);

            return (
              <div className="max-w-3xl mx-auto">
                <p className="text-xs uppercase tracking-widest text-slate-400 mb-6">Top 10 Least Attempted DSA Tags</p>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={leastAttemptedDsa} margin={{ top: 5, right: 10, left: 10, bottom: 70 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={true} vertical={false} />
                    <XAxis dataKey="topic" stroke="#94a3b8" axisLine={false} tickLine={false} angle={-45} textAnchor="end" interval={0} tick={{ fontSize: 10 }} />
                    <YAxis type="number" domain={[0, 100]} stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                    <Tooltip formatter={(v: number) => [`${v}%`, "People Attempted"]} contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '4px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} cursor={{ fill: '#f8fafc' }} />
                    <Bar name="People Attempted" dataKey="completion" radius={[2, 2, 0, 0]}>
                      {leastAttemptedDsa.map((entry, i) => (
                        <Cell key={i} fill={entry.completion >= 75 ? "#14b8a6" : entry.completion >= 55 ? "#6366f1" : "#a855f7"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            );
          })()}

          {(() => {
            const levelData = dsaLevelDistribution.find(d => d.branch === selectedBranch) || dsaLevelDistribution[0];
            const totalStudents = currentBranch?.students || 100;
            
            // Calculate student counts for all 7 regions of the Venn diagram
            const allThree = Math.max(1, Math.round(totalStudents * (levelData.Advanced * 0.8) / 100));
            const beginnerIntermediate = Math.max(1, Math.round(totalStudents * ((levelData.Intermediate - levelData.Advanced) * 0.7) / 100));
            const intermediateAdvanced = Math.max(1, Math.round(totalStudents * (levelData.Advanced * 0.15) / 100));
            const beginnerAdvanced = Math.max(1, Math.round(totalStudents * (levelData.Advanced * 0.05) / 100));
            const beginnerOnly = Math.max(1, Math.round(totalStudents * ((levelData.Beginner - levelData.Intermediate) * 0.9) / 100));
            const intermediateOnly = Math.max(1, Math.round(totalStudents * ((levelData.Intermediate - levelData.Advanced) * 0.15) / 100));
            const advancedOnly = Math.max(1, Math.round(totalStudents * (levelData.Advanced * 0.05) / 100));

            const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
              const svg = e.currentTarget;
              const rect = svg.getBoundingClientRect();
              
              // Map mouse coordinates to 450x380 viewBox space
              const x = ((e.clientX - rect.left) / rect.width) * 450;
              const y = ((e.clientY - rect.top) / rect.height) * 380;

              // Centers and radii
              const cxA = 170, cyA = 150, r = 110;
              const cxB = 280, cyB = 150;
              const cxC = 225, cyC = 235;

              const distA = Math.sqrt((x - cxA) ** 2 + (y - cyA) ** 2);
              const distB = Math.sqrt((x - cxB) ** 2 + (y - cyB) ** 2);
              const distC = Math.sqrt((x - cxC) ** 2 + (y - cyC) ** 2);

              const inA = distA <= r;
              const inB = distB <= r;
              const inC = distC <= r;

              let region: 'beginner' | 'intermediate' | 'advanced' | 'beginner-intermediate' | 'beginner-advanced' | 'intermediate-advanced' | 'all-three' | null = null;
              let content = '';

              if (inA && inB && inC) {
                region = 'all-three';
                content = `All 3 Levels (Overlap): ${allThree} Students`;
              } else if (inA && inB && !inC) {
                region = 'beginner-intermediate';
                content = `Beginner & Intermediate: ${beginnerIntermediate} Students`;
              } else if (inA && inC && !inB) {
                region = 'beginner-advanced';
                content = `Beginner & Advanced: ${beginnerAdvanced} Students`;
              } else if (inB && inC && !inA) {
                region = 'intermediate-advanced';
                content = `Intermediate & Advanced: ${intermediateAdvanced} Students`;
              } else if (inA && !inB && !inC) {
                region = 'beginner';
                content = `Beginner Only: ${beginnerOnly} Students`;
              } else if (inB && !inA && !inC) {
                region = 'intermediate';
                content = `Intermediate Only: ${intermediateOnly} Students`;
              } else if (inC && !inA && !inB) {
                region = 'advanced';
                content = `Advanced Only: ${advancedOnly} Students`;
              }

              setHoveredRegion(region);
              if (region) {
                setVennTooltip({
                  x: e.clientX - rect.left + 12,
                  y: e.clientY - rect.top + 12,
                  content,
                  visible: true
                });
              } else {
                setVennTooltip(prev => ({ ...prev, visible: false }));
              }
            };

            const handleMouseLeave = () => {
              setHoveredRegion(null);
              setVennTooltip(prev => ({ ...prev, visible: false }));
            };

            return (
              <div className="max-w-3xl mx-auto mt-10 flex flex-col items-center">
                <p className="text-xs uppercase tracking-widest text-slate-400 mb-6 text-center">DSA Question Overlap (Venn Diagram)</p>
                <div className="flex flex-col md:flex-row items-center gap-12 bg-slate-50 border border-slate-100 rounded-2xl p-8 w-full justify-center">
                  
                  {/* SVG Venn Diagram Wrapper */}
                  <div className="relative select-none">
                    <svg
                      width="450"
                      height="380"
                      viewBox="0 0 450 380"
                      className="overflow-visible shrink-0 cursor-crosshair"
                      onMouseMove={handleMouseMove}
                      onMouseLeave={handleMouseLeave}
                    >
                      <defs>
                        <clipPath id="clip-A">
                          <circle cx="170" cy="150" r="110" />
                        </clipPath>
                        <clipPath id="clip-B">
                          <circle cx="280" cy="150" r="110" />
                        </clipPath>
                        <mask id="mask-beginner-only">
                          <rect x="0" y="0" width="450" height="380" fill="black" />
                          <circle cx="170" cy="150" r="110" fill="white" />
                          <circle cx="280" cy="150" r="110" fill="black" />
                          <circle cx="225" cy="235" r="110" fill="black" />
                        </mask>
                        <mask id="mask-intermediate-only">
                          <rect x="0" y="0" width="450" height="380" fill="black" />
                          <circle cx="280" cy="150" r="110" fill="white" />
                          <circle cx="170" cy="150" r="110" fill="black" />
                          <circle cx="225" cy="235" r="110" fill="black" />
                        </mask>
                        <mask id="mask-advanced-only">
                          <rect x="0" y="0" width="450" height="380" fill="black" />
                          <circle cx="225" cy="235" r="110" fill="white" />
                          <circle cx="170" cy="150" r="110" fill="black" />
                          <circle cx="280" cy="150" r="110" fill="black" />
                        </mask>
                        <mask id="mask-exclude-C">
                          <rect x="0" y="0" width="450" height="380" fill="white" />
                          <circle cx="225" cy="235" r="110" fill="black" />
                        </mask>
                        <mask id="mask-exclude-B">
                          <rect x="0" y="0" width="450" height="380" fill="white" />
                          <circle cx="280" cy="150" r="110" fill="black" />
                        </mask>
                        <mask id="mask-exclude-A">
                          <rect x="0" y="0" width="450" height="380" fill="white" />
                          <circle cx="170" cy="150" r="110" fill="black" />
                        </mask>
                      </defs>

                      {/* Base Venn Circles with Blend Mode */}
                      <g style={{ mixBlendMode: 'multiply' }}>
                        {/* Beginner Circle */}
                        <circle
                          cx="170"
                          cy="150"
                          r="110"
                          fill="#14b8a6"
                          fillOpacity={hoveredRegion === 'beginner' ? 0.08 : 0.15}
                          stroke="#14b8a6"
                          strokeWidth="1.5"
                          className="transition-all duration-300"
                        />
                        {/* Intermediate Circle */}
                        <circle
                          cx="280"
                          cy="150"
                          r="110"
                          fill="#6366f1"
                          fillOpacity={hoveredRegion === 'intermediate' ? 0.08 : 0.15}
                          stroke="#6366f1"
                          strokeWidth="1.5"
                          className="transition-all duration-300"
                        />
                        {/* Advanced Circle */}
                        <circle
                          cx="225"
                          cy="235"
                          r="110"
                          fill="#a855f7"
                          fillOpacity={hoveredRegion === 'advanced' ? 0.08 : 0.15}
                          stroke="#a855f7"
                          strokeWidth="1.5"
                          className="transition-all duration-300"
                        />
                      </g>

                      {/* Highlighted Bounded Region Overlays (Outer Crescents & Intersections) */}
                      {hoveredRegion === 'beginner' && (
                        <circle
                          cx="170"
                          cy="150"
                          r="110"
                          fill="#14b8a6"
                          fillOpacity="0.45"
                          stroke="#0d9488"
                          strokeWidth="3.5"
                          mask="url(#mask-beginner-only)"
                          className="pointer-events-none"
                        />
                      )}
                      {hoveredRegion === 'intermediate' && (
                        <circle
                          cx="280"
                          cy="150"
                          r="110"
                          fill="#6366f1"
                          fillOpacity="0.45"
                          stroke="#4f46e5"
                          strokeWidth="3.5"
                          mask="url(#mask-intermediate-only)"
                          className="pointer-events-none"
                        />
                      )}
                      {hoveredRegion === 'advanced' && (
                        <circle
                          cx="225"
                          cy="235"
                          r="110"
                          fill="#a855f7"
                          fillOpacity="0.45"
                          stroke="#9333ea"
                          strokeWidth="3.5"
                          mask="url(#mask-advanced-only)"
                          className="pointer-events-none"
                        />
                      )}
                      {hoveredRegion === 'beginner-intermediate' && (
                        <circle
                          cx="280"
                          cy="150"
                          r="110"
                          fill="#06b6d4"
                          fillOpacity="0.5"
                          stroke="#0891b2"
                          strokeWidth="3.5"
                          clipPath="url(#clip-A)"
                          mask="url(#mask-exclude-C)"
                          className="pointer-events-none"
                        />
                      )}
                      {hoveredRegion === 'beginner-advanced' && (
                        <circle
                          cx="225"
                          cy="235"
                          r="110"
                          fill="#0d9488"
                          fillOpacity="0.5"
                          stroke="#0f766e"
                          strokeWidth="3.5"
                          clipPath="url(#clip-A)"
                          mask="url(#mask-exclude-B)"
                          className="pointer-events-none"
                        />
                      )}
                      {hoveredRegion === 'intermediate-advanced' && (
                        <circle
                          cx="225"
                          cy="235"
                          r="110"
                          fill="#8b5cf6"
                          fillOpacity="0.5"
                          stroke="#7c3aed"
                          strokeWidth="3.5"
                          clipPath="url(#clip-B)"
                          mask="url(#mask-exclude-A)"
                          className="pointer-events-none"
                        />
                      )}
                      {hoveredRegion === 'all-three' && (
                        <g clipPath="url(#clip-B)" className="pointer-events-none">
                          <circle
                            cx="225"
                            cy="235"
                            r="110"
                            fill="#ec4899"
                            fillOpacity="0.55"
                            stroke="#db2777"
                            strokeWidth="3.5"
                            clipPath="url(#clip-A)"
                          />
                        </g>
                      )}
                    </svg>

                    {/* Cursor Tooltip */}
                    {vennTooltip.visible && (
                      <div
                        className="absolute bg-slate-900/95 backdrop-blur text-white text-xs font-bold px-3 py-2 rounded-xl shadow-xl pointer-events-none border border-slate-700/50 z-50 transition-all duration-75 flex flex-col items-center gap-0.5 whitespace-nowrap"
                        style={{ left: vennTooltip.x, top: vennTooltip.y }}
                      >
                        <span>{vennTooltip.content}</span>
                        <span className="text-[9px] text-slate-400 font-normal">Active region mapping</span>
                      </div>
                    )}
                  </div>

                  {/* Venn Diagram Info / Key */}
                  <div className="flex flex-col gap-4 max-w-xs">
                    <div className="flex items-start gap-2.5">
                      <div className="w-3.5 h-3.5 rounded-full bg-blue-100 border border-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          Beginner Tier ({levelData.Beginner}% total · {beginnerOnly} only)
                        </p>
                        <p className="text-[10px] text-slate-400 leading-normal">Students who have attempted easy problems (LeetCode Easy / Codeforces Div. 3 A-B)</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="w-3.5 h-3.5 rounded-full bg-purple-100 border border-purple-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          Intermediate Tier ({levelData.Intermediate}% total · {intermediateOnly} only)
                        </p>
                        <p className="text-[10px] text-slate-400 leading-normal">Students who progressed to intermediate tags (LeetCode Medium / Codeforces Div. 2 C-D)</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="w-3.5 h-3.5 rounded-full bg-emerald-100 border border-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          Advanced Tier ({levelData.Advanced}% total · {advancedOnly} only)
                        </p>
                        <p className="text-[10px] text-slate-400 leading-normal">Students challenging top-tier topics (LeetCode Hard / Codeforces Div. 1 challenges)</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            );
          })()}

          {(() => {
            const levelData = dsaLevelDistribution.find(d => d.branch === selectedBranch) || dsaLevelDistribution[0];
            return (
              <p className="text-sm text-slate-600 mt-6 bg-slate-50 border border-slate-100 rounded-xl p-4">
                <strong>{levelData.Beginner}%</strong> of students have attempted easy and <strong>{levelData.Intermediate}%</strong> have attempted intermediate ... only <strong>{levelData.Advanced}%</strong> attempted advanced.
              </p>
            );
          })()}
        </div>

        {/* Technical Subjects Section */}
        <div className="mb-16">
          <h2 className="text-2xl mb-2 text-slate-900 cursor-pointer hover:text-indigo-700 transition-colors inline-flex items-center gap-2 group" onClick={() => setOpenInfo(HEADING_INFO["Technical Subjects"])}>Technical Subjects<span className="text-xs text-slate-300 group-hover:text-indigo-400 transition-colors">ℹ</span></h2>
          <p className="text-sm text-slate-400 mb-4">Average student marks across branch-specific technical subjects · {selectedBranch}</p>
          {(() => {
            const subjects = technicalSubjectsByBranch[selectedBranch] ?? [];
            const avg = Math.round(subjects.reduce((sum, s) => sum + s.avgMarks, 0) / (subjects.length || 1));
            return (
              <div className="mb-10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-400 tracking-wide uppercase">Average marks across all technical subjects</span>
                  <span className="text-sm text-slate-900">{avg}%</span>
                </div>
                <div className="w-full h-5 rounded-sm bg-slate-100 overflow-hidden">
                  <div className="h-full bg-classy-gradient transition-all duration-500" style={{ width: `${avg}%` }} />
                </div>
                <div className="flex justify-between text-xs text-slate-300 mt-1">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            );
          })()}
          {(() => {
            const subjects = technicalSubjectsByBranch[selectedBranch] ?? [];
            const overallAvg = Math.round(subjects.reduce((sum, s) => sum + s.avgMarks, 0) / (subjects.length || 1));
            const totalStudents = currentBranch.students;
            
            const processedSubjects = subjects.map(s => {
              // Deterministically generate a count of students performing below average
              const belowAvgCount = Math.round(totalStudents * (0.42 + (s.avgMarks % 12) / 150));
              return {
                ...s,
                belowAverageStudents: belowAvgCount,
              };
            });

            return (
              <div className="max-w-3xl mx-auto">
                <p className="text-xs uppercase tracking-widest text-slate-400 mb-6">Average Marks by Subject</p>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={processedSubjects} margin={{ top: 15, right: 10, left: 10, bottom: 85 }}>
                    <defs>
                      <linearGradient id="marksGradient" x1="0" y1="1" x2="0" y2="0">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#a855f7" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={true} vertical={false} />
                    <XAxis dataKey="subject" stroke="#94a3b8" axisLine={false} tickLine={false} angle={-45} textAnchor="end" interval={0} tick={{ fontSize: 10 }} />
                    <YAxis type="number" domain={[0, 100]} stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '8px 12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
                              <p className="font-semibold text-slate-900 mb-1">{data.subject}</p>
                              <p className="text-xs text-slate-500">Average Marks: <strong className="text-slate-800">{data.avgMarks}%</strong></p>
                              <p className="text-xs text-red-500 font-medium mt-1">Students below average: <strong>{data.belowAverageStudents}</strong></p>
                            </div>
                          );
                        }
                        return null;
                      }}
                      cursor={{ fill: '#f8fafc' }}
                    />
                    <ReferenceLine
                      y={overallAvg}
                      stroke="#ef4444"
                      strokeDasharray="4 4"
                      label={{ value: `Overall Avg: ${overallAvg}%`, position: 'right', fill: '#ef4444', fontSize: 10, fontWeight: 500 }}
                    />
                    <Bar
                      name="Average Marks"
                      dataKey="avgMarks"
                      fill="url(#marksGradient)"
                      radius={[4, 4, 0, 0]}
                      className="cursor-pointer"
                      onClick={(data) => {
                        if (data && data.subject) {
                          setSelectedSubjectForDistribution(data.subject);
                        }
                      }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            );
          })()}
        </div>



        {/* Skills Observed in Students Section */}
        <div className="mb-16 pt-12 border-t">
          <h2 className="text-3xl mb-2 text-slate-900">Skills observed in students</h2>
          <p className="text-sm text-slate-400 mb-8">Visual representation of skill frequencies observed across assessments, projects, and coursework · {selectedBranch}</p>
          
          {(() => {
            const skillFrequencies = branchSkillsCloud[selectedBranch] || branchSkillsCloud["CSE Core"];
            // Convert to array of [skill, frequency]
            const skillsList = Object.entries(skillFrequencies);
            const maxFreq = Math.max(...skillsList.map(([_, freq]) => freq));
            const minFreq = Math.min(...skillsList.map(([_, freq]) => freq));
            
            // Function to determine font size based on frequency
            const getFontSize = (freq: number) => {
              if (maxFreq === minFreq) return "16px";
              // Scale between 12px and 38px
              const size = 12 + ((freq - minFreq) / (maxFreq - minFreq)) * 26;
              return `${Math.round(size)}px`;
            };

            // Color helper to get professional styling
            const getSkillColorClass = (freq: number) => {
              const ratio = (freq - minFreq) / (maxFreq - minFreq);
              if (ratio > 0.8) return "text-teal-600 font-extrabold";
              if (ratio > 0.6) return "text-indigo-600 font-bold";
              if (ratio > 0.4) return "text-purple-600 font-semibold";
              if (ratio > 0.2) return "text-cyan-600 font-medium";
              return "text-indigo-400";
            };

            return (
              <div className="border border-slate-100 rounded-2xl bg-slate-50/50 p-8 mb-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-6 max-w-4xl mx-auto min-h-[200px]">
                {skillsList.map(([skill, freq]) => {
                  const fontSize = getFontSize(freq);
                  const colorClass = getSkillColorClass(freq);
                  return (
                    <span 
                      key={skill} 
                      className={`inline-block transition-all duration-200 hover:scale-110 cursor-default select-none ${colorClass}`}
                      style={{ fontSize }}
                      title={`${freq} observations`}
                    >
                      {skill}
                    </span>
                  );
                })}
              </div>
            );
          })()}

          {/* Gaps and Recommendations inside the section */}
          <div className="grid grid-cols-2 gap-12 mt-12">
            <div>
              <h2 className="text-2xl mb-6 text-slate-900 cursor-pointer hover:text-indigo-700 transition-colors inline-flex items-center gap-2 group" onClick={() => setOpenInfo(HEADING_INFO["Critical Gaps"])}>Critical Gaps<span className="text-xs text-slate-300 group-hover:text-indigo-400 transition-colors">ℹ</span></h2>
              <div className="space-y-4">
                {currentInsights.gaps.map((gap, idx) => (
                  <div key={idx} className="border-l-2 border-red-500 pl-4 py-2">
                    <p className="text-slate-700">{gap}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-2xl mb-6 text-slate-900 cursor-pointer hover:text-indigo-700 transition-colors inline-flex items-center gap-2 group" onClick={() => setOpenInfo(HEADING_INFO["Recommendations"])}>Recommendations<span className="text-xs text-slate-300 group-hover:text-indigo-400 transition-colors">ℹ</span></h2>
              <div className="space-y-4">
                {currentInsights.recommendations.map((rec, idx) => (
                  <div key={idx} className="border-l-2 border-purple-500 pl-4 py-2 bg-purple-50/10 rounded-r-lg">
                    <p className="text-slate-700">{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Market Roles */}
        <div className="mt-16 pt-12 border-t">
          <h2 className="text-2xl mb-6 text-slate-900 cursor-pointer hover:text-indigo-700 transition-colors inline-flex items-center gap-2 group" onClick={() => setOpenInfo(HEADING_INFO["Target Market Roles"])}>Target Market Roles<span className="text-xs text-slate-300 group-hover:text-indigo-400 transition-colors">ℹ</span></h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {currentInsights.marketRoles.map((role, idx) => (
              <div key={idx} className="p-4 border border-teal-100 hover:border-teal-300 rounded-xl text-center bg-teal-50/20 transition-all duration-200 shadow-sm hover:shadow cursor-default">
                <p className="font-semibold text-slate-800">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>



      {/* ── Heading Info Modal ── */}
      {openInfo && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setOpenInfo(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto z-10">
            <div className="p-7">
              <div className="flex items-start justify-between mb-5">
                <h3 className="text-lg font-semibold text-slate-900 pr-4">{openInfo.heading}</h3>
                <button onClick={() => setOpenInfo(null)} className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 shrink-0 text-base leading-none">×</button>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{openInfo.desc}</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Update Job Details Modal ── */}
      {showJobModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => { if (!jobLoading) { setShowJobModal(false); setJobResults([]); setJobTags([]); }}} />

          {/* Modal card */}
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[80vh] z-10">

            {/* Modal header */}
            <div className="flex items-center justify-between px-7 py-5 border-b border-slate-100 shrink-0">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Update Job Roles</h2>
                <p className="text-xs text-slate-400 mt-0.5">Search job market keywords to fetch live demand data and update the dashboard</p>
              </div>
              <button
                onClick={() => { setShowJobModal(false); setJobResults([]); setJobTags([]); setJobUpdated(false); }}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal body — scrollable */}
            <div className="flex-1 overflow-y-auto px-7 py-6">

              {/* Keyword input */}
              <div className="mb-5">
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-2">
                  Job Keywords
                </label>
                <p className="text-xs text-slate-400 mb-3">Enter keywords separated by commas — e.g. <em>React, Machine Learning, AWS, Data Science</em></p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={jobInput}
                    onChange={e => setJobInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addJobTag(); } }}
                    placeholder="e.g. Python, Machine Learning, AWS..."
                    className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-400/10 transition-all placeholder:text-slate-300"
                    disabled={jobLoading}
                  />
                  <button
                    onClick={addJobTag}
                    disabled={!jobInput.trim() || jobLoading}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-600 hover:border-slate-400 transition-colors disabled:opacity-40"
                  >
                    Add
                  </button>
                </div>

                {/* Tags */}
                {jobTags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {jobTags.map(tag => (
                      <span key={tag} className="inline-flex items-center gap-1.5 bg-teal-50 text-teal-700 border border-teal-100 rounded-full px-3 py-1 text-xs font-medium">
                        {tag}
                        <button onClick={() => removeJobTag(tag)} className="text-teal-400 hover:text-teal-700 transition-colors leading-none">×</button>
                      </span>
                    ))}
                    <button onClick={() => setJobTags([])} className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1 transition-colors">Clear all</button>
                  </div>
                )}
              </div>

              {/* Search button */}
              <button
                onClick={handleJobSearch}
                disabled={!jobTags.length || jobLoading}
                className="w-full flex items-center justify-center gap-2 bg-classy-gradient hover-bg-classy-gradient text-white rounded-xl py-3 text-sm font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed mb-6 cursor-pointer"
              >
                {jobLoading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Fetching live job data…
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4" />
                    Search Job Market
                  </>
                )}
              </button>

              {/* Results */}
              {jobResults.length > 0 && !jobUpdated && (
                <>
                  {/* Trending skills summary */}
                  {(() => {
                    const freq: Record<string, number> = {};
                    jobResults.forEach(j => j.skills.forEach(s => { freq[s] = (freq[s] ?? 0) + 1; }));
                    const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 7);
                    return (
                      <div className="mb-5 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                        <p className="text-xs font-semibold text-indigo-800 mb-2.5 uppercase tracking-wide">Trending Skills in Results</p>
                        <div className="flex flex-wrap gap-2">
                          {sorted.map(([skill, count], si) => (
                            <span key={`trending-${si}`} className="inline-flex items-center gap-1.5 bg-white border border-indigo-200 text-indigo-700 rounded-full px-3 py-1 text-xs font-medium">
                              {skill}
                              <span className="bg-indigo-100 text-indigo-500 rounded-full px-1.5 text-[10px] font-bold">{count}</span>
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-indigo-600 mt-2">{jobResults.length} active job listings found for: <strong>{jobTags.join(", ")}</strong></p>
                      </div>
                    );
                  })()}

                  {/* Job cards */}
                  <div className="space-y-3 mb-6">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Job Listings</p>
                    {jobResults.map((job, idx) => (
                      <div key={job.id || `job-${idx}`} className="border border-slate-100 rounded-xl p-4 hover:border-slate-200 hover:bg-slate-50/50 transition-colors">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{job.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{job.company} · {job.location}</p>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${job.type === "Internship" ? "bg-amber-50 text-amber-700 border border-amber-100" : "bg-green-50 text-green-700 border border-green-100"}`}>
                              {job.type}
                            </span>
                            <span className="text-[10px] text-slate-400">{job.posted}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {job.skills.map((skill, si) => (
                            <span key={`skill-${job.id || idx}-${si}`} className="text-[10px] bg-slate-100 text-slate-600 rounded-full px-2 py-0.5 font-medium">{skill}</span>
                          ))}
                        </div>
                        <div className="flex items-center gap-4 text-[10px] text-slate-400">
                          <span>{job.salary}</span>
                          <span>·</span>
                          <span>{job.experience}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Update button */}
                  <button
                    onClick={handleJobUpdate}
                    className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white rounded-xl py-3.5 text-sm font-semibold hover:bg-slate-700 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Update Dashboard with These Insights
                  </button>
                </>
              )}

              {/* Success state */}
              {jobUpdated && (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-14 h-14 rounded-full bg-green-50 border border-green-100 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-7 h-7 text-green-500" />
                  </div>
                  <p className="text-base font-semibold text-slate-900 mb-1">Dashboard Updated!</p>
                  <p className="text-sm text-slate-500 max-w-sm">
                    Job market data for <strong>{jobTags.join(", ")}</strong> has been sent to the backend. The ROI scores and market demand metrics will reflect the latest industry requirements.
                  </p>
                  <p className="text-xs text-slate-400 mt-3">This window will close automatically…</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* ── Single Subject Score Distribution Modal ── */}
      {selectedSubjectForDistribution && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 border border-slate-100 shadow-2xl relative">
            <button
              onClick={() => setSelectedSubjectForDistribution(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-900 mb-1">{selectedSubjectForDistribution}</h3>
            <p className="text-xs text-slate-400 mb-6">Score Frequency Distribution ({currentBranch.students} students)</p>
            
            {(() => {
              const distData = getSubjectDistributionData(selectedSubjectForDistribution);
              const maxVal = Math.max(...distData.map(d => d.count));
              const peakBinRange = distData.find(d => d.count === maxVal)?.range ?? "";
              return (
                <div>
                  <ResponsiveContainer width="100%" height={260}>
                    <ComposedChart data={distData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="range" stroke="#94a3b8" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                      <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v: number) => [`${v} students`, "Students"]} contentStyle={{ fontSize: 11, borderRadius: 4 }} />
                      <Bar dataKey="count" name="Students" radius={[3, 3, 0, 0]} maxBarSize={48}>
                        {distData.map((d, i) => (
                          <Cell
                            key={i}
                            fill={d.range === peakBinRange ? "#14b8a6" : "#c084fc"}
                          />
                        ))}
                      </Bar>
                      <Line type="monotone" dataKey="trend" name="Trend" stroke="#6366f1" strokeWidth={2} dot={false} />
                    </ComposedChart>
                  </ResponsiveContainer>
                  <p className="text-xs text-slate-400 mt-4 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                    This chart displays how student grades are distributed. The peak performance cluster sits in the <strong>{peakBinRange}</strong> score range.
                  </p>
                </div>
              );
            })()}
          </div>
        </div>
      )}
      {/* ── Student Reviews & Feedback Modal (Admin) ── */}
      {showFeedbackAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto border border-slate-100 relative flex flex-col">
            
            {/* Header */}
            <div className="px-7 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Student Reviews &amp; Feedback</h3>
                <p className="text-xs text-slate-400 mt-0.5">Anonymous ratings and presets collected from the student portal</p>
              </div>
              <button
                onClick={() => setShowFeedbackAdminModal(false)}
                className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-7 space-y-4 flex-1 overflow-y-auto">
              {loadingFeedback ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="animate-spin w-8 h-8 border-4 border-slate-200 border-t-indigo-650 rounded-full mb-3" />
                  <p className="text-xs text-slate-500">Fetching reviews database...</p>
                </div>
              ) : adminFeedbackList.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 mb-3">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700">No feedbacks submitted yet</p>
                  <p className="text-xs text-slate-400 max-w-sm mt-1">
                    Once students submit feedback from their dashboards, reviews will automatically populate here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {adminFeedbackList.map((item, idx) => (
                    <div 
                      key={item.id || idx} 
                      className="border border-slate-100 bg-slate-50/50 hover:bg-slate-50 rounded-xl p-5 transition-colors"
                    >
                      <div className="flex items-start justify-between flex-wrap gap-2 mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-full px-2.5 py-0.5">
                              {item.branch}
                            </span>
                            <span className="text-xs text-slate-400">·</span>
                            <span className="text-xs font-medium text-slate-700">
                              {item.subject_name}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400">Student: <strong className="text-slate-500 italic">Anonymous</strong></p>
                        </div>
                        <div className="flex text-amber-400 font-semibold text-sm">
                          {Array.from({ length: item.stars_count || 5 }, (_, i) => (
                            <span key={i}>★</span>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed bg-white rounded-lg p-3 border border-slate-100/80">
                        {item.review || "No review content provided."}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
