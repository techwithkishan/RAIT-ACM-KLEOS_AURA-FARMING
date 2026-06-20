import React from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import {
  ChevronDown, Bell, Search, Play, ArrowRight,
  BarChart2, Brain, TrendingUp, Layers, Table2, Shield,
  Upload, CheckCircle2,
} from "lucide-react";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
});

const FEATURES = [
  {
    icon: BarChart2,
    title: "Subject ROI Analysis",
    desc: "Visual bar charts rank every subject by its market contribution score — sorted ascending so weak spots are impossible to miss.",
  },
  {
    icon: Brain,
    title: "DSA Proficiency Tracking",
    desc: "Topic-level completion rates across 12 master DSA categories, plus Beginner / Intermediate / Advanced student distribution.",
  },
  {
    icon: TrendingUp,
    title: "Market Gap Detection",
    desc: "Side-by-side dual bars compare average student marks against live market demand, exposing every curriculum gap at a glance.",
  },
  {
    icon: Layers,
    title: "Branch-Specific Insights",
    desc: "Separate analytics for CSE Core, AIML, Data Science, and IoT — each with its own subjects, roles, and recommendations.",
  },
  {
    icon: Table2,
    title: "Auto-Status Performance Table",
    desc: "Every subject is auto-flagged: On Track, Needs Attention, or Critical Gap — no manual analysis required.",
  },
  {
    icon: Shield,
    title: "Zero Backend — Runs Locally",
    desc: "All analysis runs entirely in the browser. No servers, no APIs, no data ever leaves your institution's device.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Upload your data",
    desc: "Drop a .xlsx or .csv file containing student LeetCode & GitHub profile URLs and technical subject marks.",
  },
  {
    n: "02",
    title: "Select your branch",
    desc: "Choose CSE Core, AIML, Data Science, or IoT from the dropdown. All charts update instantly.",
  },
  {
    n: "03",
    title: "Read the analytics",
    desc: "Subject ROI, DSA proficiency, technical marks, market gaps, and placement-ready roles — all rendered visually.",
  },
  {
    n: "04",
    title: "Act on recommendations",
    desc: "Use the gap analysis and actionable suggestions to make evidence-based curriculum improvements.",
  },
];

// ── Inline dashboard mockup ──────────────────────────────────────────────────

function DashboardMockup() {
  const sidebarItems = [
    "Overview", "ROI Analysis", "DSA Proficiency",
    "Technical Subjects", "Gap Analysis", "Recommendations",
  ];
  const branches = [
    { label: "CSE Core", color: "#14b8a6" },
    { label: "CSE-AIML", color: "#6366f1" },
    { label: "CSE-DS", color: "#a855f7" },
    { label: "CSE-IoT", color: "#06b6d4" },
  ];
  const roiBars = [28, 40, 52, 62, 74, 84];
  const dsaLevels = [
    { label: "Beginner", pct: 92, fill: "#14b8a6" },
    { label: "Intermediate", pct: 68, fill: "#6366f1" },
    { label: "Advanced", pct: 35, fill: "#8b5cf6" },
  ];
  const tableRows = [
    { subject: "Data Structures", demand: "95%", level: "88%", status: "On Track", cls: "text-emerald-700 bg-emerald-50" },
    { subject: "System Design", demand: "92%", level: "78%", status: "Critical Gap", cls: "text-red-700 bg-red-50" },
    { subject: "Cloud Computing", demand: "89%", level: "72%", status: "Needs Attention", cls: "text-amber-700 bg-amber-50" },
  ];

  return (
    <div
      className="mt-8 w-full max-w-5xl select-none pointer-events-none"
      style={{
        background: "rgba(255,255,255,0.42)",
        border: "1px solid rgba(255,255,255,0.52)",
        boxShadow: "0 25px 80px -12px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.06)",
        borderRadius: "16px",
        padding: "14px",
      }}
    >
      <div className="bg-white rounded-xl overflow-hidden" style={{ fontSize: "11px" }}>
        {/* Top bar */}
        <div className="flex items-center px-4 py-2.5 border-b border-slate-100 gap-3">
          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="w-5 h-5 rounded flex items-center justify-center text-white font-bold bg-classy-gradient"
              style={{ fontSize: "8px" }}
            >IX</div>
            <span className="text-slate-900 font-semibold" style={{ fontFamily: "'Inter',sans-serif" }}>InsightX</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </div>
          <div className="flex-1 mx-3">
            <div className="flex items-center gap-1.5 bg-slate-50 rounded-md px-2.5 py-1 border border-slate-200">
              <Search className="w-2.5 h-2.5 text-slate-400" />
              <span className="text-slate-400" style={{ fontSize: "10px" }}>Search analytics...</span>
              <span className="ml-auto text-slate-300" style={{ fontSize: "9px" }}>⌘K</span>
            </div>
          </div>
          <div className="flex items-center gap-2.5 ml-auto shrink-0">
            <div
              className="rounded-md px-2.5 py-1 text-white font-medium bg-classy-gradient"
              style={{ fontSize: "10px" }}
            >Analyse</div>
            <Bell className="w-3.5 h-3.5 text-slate-400" />
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-white font-bold"
              style={{ background: "#6366f1", fontSize: "8px" }}
            >HoD</div>
          </div>
        </div>

        {/* Body */}
        <div className="flex" style={{ height: "330px" }}>
          {/* Sidebar */}
          <div className="border-r border-slate-100 py-3 shrink-0" style={{ width: "144px" }}>
            {sidebarItems.map((item, i) => (
              <div
                key={item}
                className={`flex items-center gap-2 py-1.5 mx-2 px-2 rounded-md ${i === 0 ? "bg-slate-100 text-slate-900 font-medium" : "text-slate-500"}`}
                style={{ fontSize: "10px" }}
              >
                {item}
              </div>
            ))}
            <div className="px-4 pt-3 pb-1 uppercase tracking-widest text-slate-400" style={{ fontSize: "8px" }}>
              Branches
            </div>
            {branches.map((b) => (
              <div
                key={b.label}
                className="flex items-center gap-2 px-4 py-1 text-slate-500"
                style={{ fontSize: "10px" }}
              >
                <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: b.color }} />
                {b.label}
              </div>
            ))}
          </div>

          {/* Main */}
          <div className="flex-1 p-4 overflow-hidden" style={{ background: "rgba(248,250,252,0.4)" }}>
            {/* Greeting */}
            <p className="font-semibold text-slate-900 mb-3" style={{ fontSize: "11px", fontFamily: "'Inter',sans-serif" }}>
              Good morning, Dean
            </p>

            {/* KPI chips */}
            <div className="flex gap-2 mb-4 flex-wrap">
              {[
                { label: "450 Students", cls: "bg-classy-gradient text-white" },
                { label: "80% Market Fit", cls: "bg-emerald-50 text-emerald-700 border border-emerald-100" },
                { label: "GitHub 72", cls: "bg-slate-50 text-slate-600 border border-slate-200" },
                { label: "LeetCode 1450", cls: "bg-teal-50 text-teal-700 border border-teal-100" },
              ].map((chip) => (
                <span
                  key={chip.label}
                  className={`rounded-full px-2.5 py-0.5 font-medium ${chip.cls}`}
                  style={{ fontSize: "10px" }}
                >
                  {chip.label}
                </span>
              ))}
            </div>

            {/* Two cards */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              {/* ROI Card */}
              <div className="bg-white rounded-xl border border-slate-100 p-3">
                <p className="font-semibold text-slate-900 mb-2" style={{ fontSize: "10px" }}>Subject ROI Analysis</p>
                <svg viewBox="0 0 126 64" className="w-full" style={{ height: "56px" }}>
                  {roiBars.map((h, i) => (
                    <rect
                      key={i}
                      x={i * 21 + 2}
                      y={64 - h}
                      width="16"
                      height={h}
                      rx="2"
                      fill={h >= 74 ? "#6366f1" : h >= 52 ? "#14b8a6" : "#cbd5e1"}
                    />
                  ))}
                </svg>
                <p className="text-slate-400 mt-1" style={{ fontSize: "9px" }}>CSE Core · Ascending order</p>
              </div>

              {/* DSA Card */}
              <div className="bg-white rounded-xl border border-slate-100 p-3">
                <p className="font-semibold text-slate-900 mb-2" style={{ fontSize: "10px" }}>DSA Coverage</p>
                <div className="mb-3">
                  <div className="flex justify-between text-slate-500 mb-1" style={{ fontSize: "9px" }}>
                    <span>Avg. Coverage</span><span className="font-semibold text-slate-800">67%</span>
                  </div>
                  <div className="w-full rounded-full bg-slate-100 overflow-hidden" style={{ height: "6px" }}>
                    <div className="h-full rounded-full bg-classy-gradient" style={{ width: "67%" }} />
                  </div>
                </div>
                {dsaLevels.map((l) => (
                  <div key={l.label} className="flex items-center gap-2 mb-1.5">
                    <span className="text-slate-400 shrink-0" style={{ fontSize: "9px", width: "62px" }}>{l.label}</span>
                    <div className="flex-1 rounded-full bg-slate-100 overflow-hidden" style={{ height: "5px" }}>
                      <div className="h-full rounded-full" style={{ width: `${l.pct}%`, background: l.fill }} />
                    </div>
                    <span className="text-slate-500 text-right" style={{ fontSize: "9px", width: "22px" }}>{l.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mini table */}
            <div className="bg-white rounded-xl border border-slate-100 p-3">
              <p className="font-semibold text-slate-900 mb-2" style={{ fontSize: "10px" }}>Performance Analysis</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto auto", gap: "6px 12px", alignItems: "center" }}>
                {["Subject", "Demand", "Level", "Status"].map((h) => (
                  <span key={h} className="text-slate-400 font-medium" style={{ fontSize: "9px" }}>{h}</span>
                ))}
                {tableRows.map((row) => (
                  <React.Fragment key={row.subject}>
                    <span className="text-slate-700 truncate" style={{ fontSize: "9px", maxWidth: "90px" }}>{row.subject}</span>
                    <span className="text-slate-500 text-right" style={{ fontSize: "9px" }}>{row.demand}</span>
                    <span className="text-slate-500 text-right" style={{ fontSize: "9px" }}>{row.level}</span>
                    <span className={`rounded-full px-2 py-0.5 font-medium text-right ${row.cls}`} style={{ fontSize: "9px" }}>{row.status}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="bg-white overflow-x-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── SCREEN 1: Navbar + Hero ── */}
      <div className="h-screen flex flex-col overflow-hidden relative">

        {/* Background video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-0"
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260319_015952_e1deeb12-8fb7-4071-a42a-60779fc64ab6.mp4"
        />
        {/* Overlay to improve readability */}
        <div className="absolute inset-0 bg-white/30 z-0" />

        {/* Navbar */}
        <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 lg:px-20 py-5">
          <span
            className="text-xl font-semibold tracking-tight text-slate-900"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            ✦ InsightX
          </span>
          <div className="hidden md:flex items-center gap-8">
            {["Home", "Features", "How it Works", "Student Portal"].map((link) => (
              <a
                key={link}
                href={link === "Student Portal" ? "/user" : `#${link.toLowerCase().replace(/ /g, "-")}`}
                className="text-sm text-slate-500 hover:text-slate-900 transition-colors"
                onClick={link === "Student Portal" ? (e) => { e.preventDefault(); navigate("/user"); } : undefined}
              >
                {link}
              </a>
            ))}
          </div>
          <button
            onClick={() => navigate("/user")}
            className="rounded-full px-5 py-2 text-sm font-medium bg-classy-gradient text-white hover-bg-classy-gradient transition-all duration-150 shadow-md hover:shadow-lg cursor-pointer"
          >
            Upload Data →
          </button>
        </nav>

        {/* Hero content */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-start pt-10 px-6">

          {/* Badge */}
          <motion.div {...fadeUp(0)} transition={{ duration: 0.5, delay: 0, ease: [0.22, 1, 0.36, 1] }}>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 backdrop-blur-sm px-4 py-1.5 text-sm text-slate-500 mb-6">
              Built for Institutions & Universities ✦
            </div>
          </motion.div>

          {/* H1 */}
          <motion.h1
            {...fadeUp(0.1)}
            className="text-center text-5xl md:text-6xl lg:text-[5rem] leading-[0.95] tracking-tight text-slate-900 max-w-2xl mb-4 animate-fade-in"
            style={{ fontFamily: "'Instrument Serif', serif" }}
          >
            Curriculum{" "}
            <span className="text-classy-gradient"><em style={{ fontStyle: "italic" }}>intelligence,</em></span>
            <br />
            built for institutions.
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            {...fadeUp(0.2)}
            className="mt-2 text-center text-base md:text-lg text-slate-500 max-w-[620px] leading-relaxed"
          >
            InsightX is an ROI dashboard designed for institutional analytics — giving deans and HoDs
            clear, visual insight into student performance and market alignment, without a data analyst.
          </motion.p>

          {/* CTAs */}
          <motion.div {...fadeUp(0.3)} className="mt-6 flex items-center gap-3">
            <button
              onClick={() => navigate("/user")}
              className="rounded-full px-6 py-3 text-sm font-medium bg-classy-gradient text-white hover-bg-classy-gradient transition-all duration-150 shadow-md hover:shadow-lg cursor-pointer"
            >
              Upload Your Data
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="h-11 w-11 rounded-full border-0 flex items-center justify-center bg-white hover:bg-white/80 transition-colors cursor-pointer"
              style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}
              aria-label="See live demo"
            >
              <Play className="w-4 h-4 fill-teal-600 text-teal-600" />
            </button>
            <span className="text-sm text-slate-500">See Live Demo</span>
          </motion.div>

          {/* Dashboard Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex justify-center w-full"
          >
            <DashboardMockup />
          </motion.div>
        </div>
      </div>

      {/* ── SECTION 2: What is InsightX? ── */}
      <section id="features" className="max-w-6xl mx-auto px-8 py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-400 mb-4">The Product</p>
            <h2
              className="text-4xl text-slate-900 mb-6 leading-tight"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              What is InsightX?
            </h2>
            <p className="text-slate-500 leading-relaxed mb-4">
              InsightX is a browser-based institutional analytics dashboard built for deans and department
              heads of B.Tech CSE programmes. It ingests student performance data and generates visual,
              branch-specific insights — no server, no backend, everything runs locally in the browser.
            </p>
            <p className="text-slate-500 leading-relaxed">
              Designed for institutional decision-makers who need a high-level picture of how students
              are performing relative to industry demand — without needing to hire a dedicated data analyst.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {[
              { value: "450+", label: "Students analysed in mock dataset" },
              { value: "4", label: "Branch specialisations supported" },
              { value: "6", label: "Analytics sections per dashboard" },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-5 p-5 rounded-xl border border-slate-100 bg-slate-50">
                <span
                  className="text-4xl text-slate-900 shrink-0"
                  style={{ fontFamily: "'Instrument Serif', serif" }}
                >
                  {stat.value}
                </span>
                <span className="text-sm text-slate-500">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 3: Key Features ── */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-6xl mx-auto px-8">
          <p className="text-xs uppercase tracking-widest text-slate-400 mb-4 text-center">Capabilities</p>
          <h2
            className="text-4xl text-slate-900 mb-14 text-center"
            style={{ fontFamily: "'Instrument Serif', serif" }}
          >
            Everything a dean needs to know.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-white rounded-xl border border-slate-100 p-6 hover:border-slate-300 transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-classy-gradient flex items-center justify-center mb-4">
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-slate-900 font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── SECTION 4: How It Works ── */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-8 py-24">
        <p className="text-xs uppercase tracking-widest text-slate-400 mb-4 text-center">Process</p>
        <h2
          className="text-4xl text-slate-900 mb-16 text-center"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          From upload to insight in seconds.
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {STEPS.map((step) => (
            <div key={step.n} className="flex flex-col">
              <span
                className="text-5xl text-slate-200 mb-4 leading-none"
                style={{ fontFamily: "'Instrument Serif', serif" }}
              >
                {step.n}
              </span>
              <h3 className="text-slate-900 font-semibold mb-2">{step.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 5: 4-Layer Technical Architecture ── */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-6xl mx-auto px-8">
          <p className="text-xs uppercase tracking-widest text-slate-400 mb-4 text-center">Under the hood</p>
          <h2
            className="text-4xl text-slate-900 mb-4 text-center"
            style={{ fontFamily: "'Instrument Serif', serif" }}
          >
            The 4-Layer Technical Architecture.
          </h2>
          <p className="text-center text-slate-500 text-sm mb-20 max-w-xl mx-auto">
            Every insight InsightX surfaces is the result of four sequential analytical layers — each one transforming raw data into progressively deeper intelligence.
          </p>

          {/* Pipeline */}
          <div className="relative">
            {/* Vertical spine line */}
            <div className="absolute left-[39px] top-10 bottom-10 w-px bg-slate-200 hidden md:block" />

            <div className="space-y-6">
              {[
                {
                  n: "L1",
                  shade: "bg-classy-gradient text-white",
                  border: "border-teal-500",
                  accent: "#14b8a6",
                  title: "Data Aggregation & Cleaning",
                  subtitle: "The Student Supply",
                  desc: "Instead of relying on broken college databases or fragile HTML scraping, the system aggregates each student's verified public digital footprint via structured API calls.",
                  bullets: [
                    {
                      label: "Targeted API Extraction",
                      detail: "GitHub GraphQL API for repository commits & languages; LeetCode GraphQL API for problem difficulty ratios; Codeforces REST API for algorithmic tags from accepted submissions.",
                    },
                    {
                      label: "Boilerplate & Noise Removal",
                      detail: "Failed competitive submissions are dropped. GitHub repositories are evaluated using line-counting tools (e.g. scc) to detect and penalise auto-generated or boilerplate code — only actual logic counts.",
                    },
                    {
                      label: "Schema Normalisation",
                      detail: "All disparate JSON structures are transformed into a single unified Student Master Schema, ready for the next layer.",
                    },
                  ],
                },
                {
                  n: "L2",
                  shade: "bg-teal-600 text-white",
                  border: "border-teal-600",
                  accent: "#0d9488",
                  title: "Semantic Translation & Embedding",
                  subtitle: "Turning Text into Math",
                  desc: "Raw coding statistics cannot be directly compared against corporate job postings. This layer translates human-readable activity into a mathematical representation of competence.",
                  bullets: [
                    {
                      label: "Schema-Constrained LLM Extraction",
                      detail: "The cleaned student JSON is passed into a Large Language Model with strict prompt engineering that forces output in a standardised JSON format — mapping raw stats to industry competencies.",
                    },
                    {
                      label: "Taxonomy Anchoring",
                      detail: "Extracted skills are anchored to global open-source labour taxonomies (ESCO / O*NET), ensuring the output vocabulary matches what employers actually use.",
                    },
                    {
                      label: "Vectorisation",
                      detail: "A Transformer model (all-MiniLM-L6-v2) converts text-based skills into high-dimensional semantic embeddings — turning the student's entire profile into a single mathematical vector.",
                    },
                  ],
                },
                {
                  n: "L3",
                  shade: "bg-indigo-500 text-white",
                  border: "border-indigo-500",
                  accent: "#6366f1",
                  title: "Market Telemetry",
                  subtitle: "The Industry Demand",
                  desc: "To prove the skills gap is real and current, the system ingests live market demand in parallel — using the same mathematical language as the student data.",
                  bullets: [
                    {
                      label: "Automated Ingestion",
                      detail: "Job scraping APIs (e.g. Adzuna) pull hundreds of active entry-level engineering postings for Tier-2 and Tier-3 regions. Cross-posted duplicates are deduplicated; anti-bot measures are bypassed.",
                    },
                    {
                      label: "Two-Sided LLM Extraction",
                      detail: "Job descriptions are passed through the identical schema-constrained LLM pipeline used in Layer 2 — extracting required employer skills in the same structured format.",
                    },
                    {
                      label: "Shared Vector Space",
                      detail: "Employer skill sets are vectorised into the exact same ESCO/O*NET embedding space as the student data, making direct mathematical comparison possible.",
                    },
                  ],
                },
                {
                  n: "L4",
                  shade: "bg-classy-gradient text-white",
                  border: "border-purple-500",
                  accent: "#8b5cf6",
                  title: "Diagnostic Engine & Dashboard",
                  subtitle: "The Final Output",
                  desc: "The engine calculates the gap and surfaces it visually — hiding all complex mathematics from the end-user so a dean can act without needing a data science background.",
                  bullets: [
                    {
                      label: "Mathematical Gap Analysis",
                      detail: "The Student Supply vector is compared against the Industry Demand vector using Cosine Similarity. A strict threshold (≥ 0.7) filters weak matches and produces an exact employability gap percentage.",
                    },
                    {
                      label: "The Dean's Dashboard",
                      detail: "An Executive Summary displays the cohort's employability score and projected ROI. Subject-level gaps are visualised as ascending bar charts — flagged On Track, Needs Attention, or Critical Gap.",
                    },
                    {
                      label: "Actionable Output",
                      detail: "Every gap surfaces a concrete curriculum recommendation — specific subjects, platforms, and lab investments — so leadership can act on evidence, not intuition.",
                    },
                  ],
                },
              ].map((layer, idx) => (
                <div key={layer.n} className="relative flex gap-6 md:gap-10 items-start">
                  {/* Left: badge + connector dot */}
                  <div className="flex flex-col items-center shrink-0" style={{ width: "80px" }}>
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold z-10 ${layer.shade}`}
                    >
                      {layer.n}
                    </div>
                    {/* Arrow between layers */}
                    {idx < 3 && (
                      <div className="flex flex-col items-center mt-1 hidden md:flex">
                        <div className="w-px bg-slate-200" style={{ height: "24px" }} />
                        <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                          <path d="M5 6L0 0h10L5 6z" fill="#cbd5e1" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Right: card */}
                  <div
                    className={`flex-1 bg-white rounded-2xl border-l-4 border border-slate-100 p-6 md:p-8 mb-2`}
                    style={{ borderLeftColor: layer.accent }}
                  >
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                      <h3
                        className="text-xl text-slate-900"
                        style={{ fontFamily: "'Instrument Serif', serif" }}
                      >
                        {layer.title}
                      </h3>
                      <span
                        className="text-xs px-3 py-1 rounded-full font-medium w-fit"
                        style={{ background: `${layer.accent}18`, color: layer.accent }}
                      >
                        {layer.subtitle}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-6 leading-relaxed">{layer.desc}</p>

                    {/* Bullets */}
                    <div className="space-y-4">
                      {layer.bullets.map((b) => (
                        <div key={b.label} className="flex gap-3">
                          <div
                            className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                            style={{ background: layer.accent }}
                          />
                          <div>
                            <span className="text-sm font-semibold text-slate-800">{b.label}: </span>
                            <span className="text-sm text-slate-500 leading-relaxed">{b.detail}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 6: Requirements ── */}
      <section className="bg-slate-900 py-20">
        <div className="max-w-6xl mx-auto px-8">
          <p className="text-xs uppercase tracking-widest text-slate-500 mb-4 text-center">Before you upload</p>
          <h2
            className="text-3xl text-white mb-12 text-center"
            style={{ fontFamily: "'Instrument Serif', serif" }}
          >
            Data requirements.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                n: "1",
                title: "Student Platform Profiles",
                desc: "The uploaded file must include the LeetCode and GitHub profile URLs of each student for platform engagement analysis.",
              },
              {
                n: "2",
                title: "Technical Subject Marks",
                desc: "Marks for technical subjects must be present in the data to compute accurate ROI scores and market alignment.",
              },
            ].map((req) => (
              <div key={req.n} className="flex gap-5 p-6 rounded-xl border border-slate-800 bg-slate-800/50">
                <div className="w-8 h-8 rounded-full bg-classy-gradient text-white flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                  {req.n}
                </div>
                <div>
                  <p className="text-white font-semibold mb-1">{req.title}</p>
                  <p className="text-sm text-slate-400 leading-relaxed">{req.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 6: Footer CTA ── */}
      <section className="max-w-6xl mx-auto px-8 py-28 text-center">
        <p className="text-xs uppercase tracking-widest text-slate-400 mb-4">Get started</p>
        <h2
          className="text-5xl text-slate-900 mb-6"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          Ready to analyse your institution?
        </h2>
        <p className="text-slate-500 mb-8 max-w-lg mx-auto">
          Upload your student data file and get a complete ROI, DSA proficiency, and market alignment
          report in seconds.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => navigate("/user")}
            className="flex items-center gap-2 rounded-full px-8 py-3.5 bg-classy-gradient text-white text-sm font-medium hover-bg-classy-gradient transition-all duration-150 shadow-md hover:shadow-lg cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Upload Your Data
          </button>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 rounded-full px-8 py-3.5 border border-slate-200 text-slate-600 text-sm font-medium hover:border-teal-500 hover:text-teal-600 transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Explore with Mock Data
          </button>
        </div>
      </section>

      {/* ── Footer bar ── */}
      <footer className="border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-900">✦ InsightX</span>
          <span className="text-xs text-slate-400 text-center">
            An ROI dashboard designed for institutional analytics
          </span>
          <span className="text-xs text-slate-400">© 2026 InsightX</span>
        </div>
      </footer>
    </div>
  );
}
