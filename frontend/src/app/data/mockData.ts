// InsightX — mock dataset

export interface ROIData {
  subject: string;
  roiScore: number;
  marketDemand: number;
  studentProficiency: number;
}

export interface BranchData {
  branch: string;
  students: number;
  avgGitHubScore: number;
  avgLeetCodeScore: number;
  avgCodeforcesRating: number;
  marketAlignment: number;
}

export interface InsightData {
  branch: string;
  strengths: string[];
  gaps: string[];
  recommendations: string[];
  marketRoles: string[];
}

// ROI Data by subject/topic
// ROI scores deliberately non-linear so the ascending chart shows irregular gap variation
export const roiDataCSE: ROIData[] = [
  { subject: "Software Engineering", roiScore: 57, marketDemand: 74, studentProficiency: 68 },
  { subject: "Computer Networks",    roiScore: 60, marketDemand: 76, studentProficiency: 72 },
  { subject: "Operating Systems",    roiScore: 62, marketDemand: 79, studentProficiency: 74 },
  { subject: "Cloud Computing",      roiScore: 63, marketDemand: 87, studentProficiency: 58 },
  { subject: "DevOps",               roiScore: 71, marketDemand: 84, studentProficiency: 65 },
  { subject: "Database Management",  roiScore: 74, marketDemand: 88, studentProficiency: 78 },
  { subject: "Web Development",      roiScore: 83, marketDemand: 90, studentProficiency: 80 },
  { subject: "System Design",        roiScore: 84, marketDemand: 91, studentProficiency: 77 },
  { subject: "Algorithms",           roiScore: 85, marketDemand: 93, studentProficiency: 83 },
  { subject: "Data Structures",      roiScore: 94, marketDemand: 96, studentProficiency: 90 },
];

export const roiDataAIML: ROIData[] = [
  { subject: "Big Data",             roiScore: 59, marketDemand: 79, studentProficiency: 66 },
  { subject: "MLOps",                roiScore: 61, marketDemand: 85, studentProficiency: 62 },
  { subject: "Neural Networks",      roiScore: 62, marketDemand: 84, studentProficiency: 68 },
  { subject: "Statistics",           roiScore: 69, marketDemand: 82, studentProficiency: 74 },
  { subject: "Data Analysis",        roiScore: 72, marketDemand: 88, studentProficiency: 78 },
  { subject: "Computer Vision",      roiScore: 73, marketDemand: 91, studentProficiency: 71 },
  { subject: "Python Programming",   roiScore: 82, marketDemand: 90, studentProficiency: 87 },
  { subject: "NLP",                  roiScore: 83, marketDemand: 93, studentProficiency: 73 },
  { subject: "Deep Learning",        roiScore: 91, marketDemand: 97, studentProficiency: 76 },
  { subject: "Machine Learning",     roiScore: 93, marketDemand: 98, studentProficiency: 80 },
];

export const roiDataDS: ROIData[] = [
  { subject: "Excel & Analytics",    roiScore: 55, marketDemand: 73, studentProficiency: 82 },
  { subject: "Data Mining",          roiScore: 58, marketDemand: 77, studentProficiency: 68 },
  { subject: "Business Intelligence",roiScore: 63, marketDemand: 80, studentProficiency: 70 },
  { subject: "Big Data Tools",       roiScore: 65, marketDemand: 84, studentProficiency: 66 },
  { subject: "SQL & Databases",      roiScore: 74, marketDemand: 88, studentProficiency: 80 },
  { subject: "Machine Learning",     roiScore: 77, marketDemand: 92, studentProficiency: 73 },
  { subject: "Statistics",           roiScore: 78, marketDemand: 89, studentProficiency: 79 },
  { subject: "Python/R Programming", roiScore: 86, marketDemand: 91, studentProficiency: 85 },
  { subject: "Data Visualization",   roiScore: 88, marketDemand: 92, studentProficiency: 82 },
  { subject: "Data Analysis",        roiScore: 93, marketDemand: 96, studentProficiency: 84 },
];

export const roiDataIoT: ROIData[] = [
  { subject: "Industrial IoT",        roiScore: 54, marketDemand: 81, studentProficiency: 60 },
  { subject: "Arduino/Raspberry Pi",  roiScore: 57, marketDemand: 74, studentProficiency: 78 },
  { subject: "Wireless Communication",roiScore: 60, marketDemand: 77, studentProficiency: 72 },
  { subject: "Data Analytics",        roiScore: 62, marketDemand: 82, studentProficiency: 71 },
  { subject: "IoT Security",          roiScore: 71, marketDemand: 88, studentProficiency: 63 },
  { subject: "IoT Protocols",         roiScore: 73, marketDemand: 89, studentProficiency: 74 },
  { subject: "Edge Computing",        roiScore: 74, marketDemand: 87, studentProficiency: 66 },
  { subject: "Sensor Networks",       roiScore: 82, marketDemand: 86, studentProficiency: 75 },
  { subject: "Cloud Integration",     roiScore: 84, marketDemand: 91, studentProficiency: 70 },
  { subject: "Embedded Systems",      roiScore: 91, marketDemand: 93, studentProficiency: 76 },
];

// Branch-wise aggregated data
export const branchData: BranchData[] = [
  {
    branch: "CSE Core",
    students: 180,
    avgGitHubScore: 72,
    avgLeetCodeScore: 1450,
    avgCodeforcesRating: 1280,
    marketAlignment: 85,
  },
  {
    branch: "CSE-AIML",
    students: 120,
    avgGitHubScore: 68,
    avgLeetCodeScore: 1380,
    avgCodeforcesRating: 1150,
    marketAlignment: 78,
  },
  {
    branch: "CSE-DS",
    students: 90,
    avgGitHubScore: 70,
    avgLeetCodeScore: 1420,
    avgCodeforcesRating: 1100,
    marketAlignment: 82,
  },
  {
    branch: "CSE-IoT",
    students: 60,
    avgGitHubScore: 65,
    avgLeetCodeScore: 1320,
    avgCodeforcesRating: 980,
    marketAlignment: 74,
  },
];

// Insights by branch
export const insights: InsightData[] = [
  {
    branch: "CSE Core",
    strengths: [
      "Strong foundation in Data Structures and Algorithms",
      "High engagement on competitive programming platforms",
      "Good understanding of web development frameworks",
    ],
    gaps: [
      "Limited exposure to Cloud Computing and DevOps practices",
      "System Design skills below market expectations",
      "Insufficient hands-on experience with distributed systems",
    ],
    recommendations: [
      "Introduce AWS/Azure certification programs",
      "Conduct weekly system design workshops",
      "Partner with industry for live project exposure",
      "Establish DevOps lab with CI/CD pipeline training",
    ],
    marketRoles: [
      "Software Development Engineer",
      "Full Stack Developer",
      "Backend Engineer",
      "Systems Programmer",
    ],
  },
  {
    branch: "CSE-AIML",
    strengths: [
      "Strong theoretical foundation in ML algorithms",
      "Good Python programming proficiency",
      "Active participation in Kaggle competitions",
    ],
    gaps: [
      "Limited experience with MLOps and production deployment",
      "Insufficient understanding of scalable ML systems",
      "Gap in practical Computer Vision applications",
      "Deep Learning implementation skills need improvement",
    ],
    recommendations: [
      "Establish MLOps training program with industry tools",
      "Create dedicated GPU lab for deep learning projects",
      "Organize industry hackathons focused on real-world ML problems",
      "Introduce production-grade ML project as capstone requirement",
    ],
    marketRoles: [
      "Machine Learning Engineer",
      "Data Scientist",
      "AI Research Engineer",
      "NLP Engineer",
    ],
  },
  {
    branch: "CSE-DS",
    strengths: [
      "Excellent data visualization and analysis skills",
      "Strong proficiency in statistical methods",
      "Good command over Python and R programming",
    ],
    gaps: [
      "Limited exposure to Big Data technologies (Spark, Hadoop)",
      "Business Intelligence tools knowledge is inadequate",
      "Machine Learning integration with data pipelines needs work",
    ],
    recommendations: [
      "Set up Big Data lab with Hadoop and Spark clusters",
      "Introduce Tableau/Power BI certification courses",
      "Collaborate with businesses for real data analytics projects",
      "Strengthen capstone projects with end-to-end data pipelines",
    ],
    marketRoles: [
      "Data Analyst",
      "Business Intelligence Analyst",
      "Data Engineer",
      "Analytics Consultant",
    ],
  },
  {
    branch: "CSE-IoT",
    strengths: [
      "Hands-on experience with Arduino and Raspberry Pi",
      "Good understanding of embedded systems fundamentals",
      "Strong sensor network implementation skills",
    ],
    gaps: [
      "IoT Security practices significantly below market needs",
      "Edge Computing and Cloud Integration skills lacking",
      "Industrial IoT exposure is minimal",
      "Limited knowledge of enterprise IoT protocols",
    ],
    recommendations: [
      "Establish IoT Security certification program",
      "Partner with industry for Industrial IoT projects",
      "Set up Edge Computing lab with AWS IoT Greengrass",
      "Introduce enterprise protocols training (MQTT, CoAP, OPC-UA)",
    ],
    marketRoles: [
      "IoT Solutions Engineer",
      "Embedded Systems Developer",
      "IoT Security Specialist",
      "Edge Computing Engineer",
    ],
  },
];

// Platform baseline requirements
export const baselineRequirements = {
  github: {
    minRepositories: 5,
    minContributions: 100,
    minStars: 10,
    description: "Minimum GitHub activity expected for market readiness",
  },
  leetcode: {
    minProblems: 150,
    minRating: 1400,
    minContests: 10,
    description: "LeetCode benchmarks aligned with hiring standards",
  },
  codeforces: {
    minRating: 1200,
    minContests: 15,
    description: "Codeforces competitive programming baseline",
  },
};

// DSA Master Topic Completion by branch (% of students who completed each topic)
export interface DSATopicCompletion {
  topic: string;
  completion: number;
}

export const dsaTopicCompletionByBranch: Record<string, DSATopicCompletion[]> = {
  "CSE Core": [
    { topic: "Arrays", completion: 88 },
    { topic: "Strings", completion: 82 },
    { topic: "Linked Lists", completion: 75 },
    { topic: "Stacks & Queues", completion: 72 },
    { topic: "Trees", completion: 65 },
    { topic: "Graphs", completion: 58 },
    { topic: "Dynamic Prog.", completion: 50 },
    { topic: "Hashing", completion: 70 },
    { topic: "Sorting", completion: 80 },
    { topic: "Heaps", completion: 55 },
    { topic: "Tries", completion: 42 },
    { topic: "Greedy", completion: 63 },
  ],
  "CSE-AIML": [
    { topic: "Arrays", completion: 84 },
    { topic: "Strings", completion: 78 },
    { topic: "Linked Lists", completion: 68 },
    { topic: "Stacks & Queues", completion: 65 },
    { topic: "Trees", completion: 60 },
    { topic: "Graphs", completion: 52 },
    { topic: "Dynamic Prog.", completion: 45 },
    { topic: "Hashing", completion: 66 },
    { topic: "Sorting", completion: 75 },
    { topic: "Heaps", completion: 48 },
    { topic: "Tries", completion: 36 },
    { topic: "Greedy", completion: 58 },
  ],
  "CSE-DS": [
    { topic: "Arrays", completion: 86 },
    { topic: "Strings", completion: 80 },
    { topic: "Linked Lists", completion: 70 },
    { topic: "Stacks & Queues", completion: 67 },
    { topic: "Trees", completion: 62 },
    { topic: "Graphs", completion: 54 },
    { topic: "Dynamic Prog.", completion: 47 },
    { topic: "Hashing", completion: 72 },
    { topic: "Sorting", completion: 78 },
    { topic: "Heaps", completion: 50 },
    { topic: "Tries", completion: 38 },
    { topic: "Greedy", completion: 60 },
  ],
  "CSE-IoT": [
    { topic: "Arrays", completion: 78 },
    { topic: "Strings", completion: 72 },
    { topic: "Linked Lists", completion: 62 },
    { topic: "Stacks & Queues", completion: 58 },
    { topic: "Trees", completion: 52 },
    { topic: "Graphs", completion: 44 },
    { topic: "Dynamic Prog.", completion: 38 },
    { topic: "Hashing", completion: 60 },
    { topic: "Sorting", completion: 68 },
    { topic: "Heaps", completion: 42 },
    { topic: "Tries", completion: 30 },
    { topic: "Greedy", completion: 52 },
  ],
};

// DSA Level Distribution — % of students who completed each difficulty level
export interface DSALevelData {
  branch: string;
  Beginner: number;
  Intermediate: number;
  Advanced: number;
}

export const dsaLevelDistribution: DSALevelData[] = [
  { branch: "CSE Core",  Beginner: 92, Intermediate: 68, Advanced: 35 },
  { branch: "CSE-AIML", Beginner: 88, Intermediate: 62, Advanced: 28 },
  { branch: "CSE-DS",   Beginner: 85, Intermediate: 65, Advanced: 30 },
  { branch: "CSE-IoT",  Beginner: 78, Intermediate: 52, Advanced: 20 },
];

// Technical Subjects — average marks % per subject per branch
export interface TechnicalSubject {
  subject: string;
  avgMarks: number;
  marketDemand: number;
}

export const technicalSubjectsByBranch: Record<string, TechnicalSubject[]> = {
  "CSE Core": [
    { subject: "Data Structures", avgMarks: 74, marketDemand: 95 },
    { subject: "ADA", avgMarks: 68, marketDemand: 90 },
    { subject: "Software Engg.", avgMarks: 72, marketDemand: 76 },
    { subject: "COA", avgMarks: 65, marketDemand: 78 },
    { subject: "Operating Systems", avgMarks: 70, marketDemand: 80 },
    { subject: "DBMS", avgMarks: 78, marketDemand: 88 },
    { subject: "Computer Networks", avgMarks: 66, marketDemand: 78 },
    { subject: "Theory of Computation", avgMarks: 60, marketDemand: 65 },
    { subject: "Compiler Design", avgMarks: 58, marketDemand: 62 },
    { subject: "Discrete Maths", avgMarks: 63, marketDemand: 60 },
  ],
  "CSE-AIML": [
    { subject: "Data Structures", avgMarks: 72, marketDemand: 90 },
    { subject: "ADA", avgMarks: 66, marketDemand: 85 },
    { subject: "Machine Learning", avgMarks: 80, marketDemand: 98 },
    { subject: "Deep Learning", avgMarks: 73, marketDemand: 97 },
    { subject: "Computer Vision", avgMarks: 68, marketDemand: 92 },
    { subject: "NLP", avgMarks: 70, marketDemand: 94 },
    { subject: "Statistics", avgMarks: 75, marketDemand: 82 },
    { subject: "Python Programming", avgMarks: 84, marketDemand: 90 },
    { subject: "MLOps", avgMarks: 58, marketDemand: 86 },
    { subject: "Big Data", avgMarks: 62, marketDemand: 80 },
  ],
  "CSE-DS": [
    { subject: "Data Structures", avgMarks: 70, marketDemand: 88 },
    { subject: "ADA", avgMarks: 64, marketDemand: 82 },
    { subject: "Data Analysis", avgMarks: 82, marketDemand: 96 },
    { subject: "Data Visualization", avgMarks: 80, marketDemand: 92 },
    { subject: "Statistics", avgMarks: 76, marketDemand: 90 },
    { subject: "SQL & Databases", avgMarks: 79, marketDemand: 88 },
    { subject: "Python / R", avgMarks: 83, marketDemand: 91 },
    { subject: "Big Data Tools", avgMarks: 62, marketDemand: 85 },
    { subject: "Data Mining", avgMarks: 67, marketDemand: 78 },
    { subject: "Business Intelligence", avgMarks: 70, marketDemand: 80 },
  ],
  "CSE-IoT": [
    { subject: "Data Structures", avgMarks: 68, marketDemand: 85 },
    { subject: "ADA", avgMarks: 62, marketDemand: 78 },
    { subject: "Embedded Systems", avgMarks: 75, marketDemand: 92 },
    { subject: "IoT Protocols", avgMarks: 72, marketDemand: 90 },
    { subject: "COA", avgMarks: 66, marketDemand: 75 },
    { subject: "Computer Networks", avgMarks: 70, marketDemand: 80 },
    { subject: "Sensor Networks", avgMarks: 74, marketDemand: 86 },
    { subject: "Edge Computing", avgMarks: 60, marketDemand: 88 },
    { subject: "IoT Security", avgMarks: 55, marketDemand: 89 },
    { subject: "Industrial IoT", avgMarks: 58, marketDemand: 82 },
  ],
};

// ── Performance Distribution (branch-wise, % of students per score bucket) ───
export interface BranchDistributionBucket {
  range: string;
  "CSE Core": number;
  "CSE-AIML": number;
  "CSE-DS": number;
  "CSE-IoT": number;
}

export const branchWiseDistribution: BranchDistributionBucket[] = [
  { range: "≤40",    "CSE Core": 3,  "CSE-AIML": 2,  "CSE-DS": 3,  "CSE-IoT": 5  },
  { range: "41–50",  "CSE Core": 8,  "CSE-AIML": 6,  "CSE-DS": 8,  "CSE-IoT": 12 },
  { range: "51–60",  "CSE Core": 18, "CSE-AIML": 14, "CSE-DS": 16, "CSE-IoT": 28 },
  { range: "61–70",  "CSE Core": 32, "CSE-AIML": 28, "CSE-DS": 30, "CSE-IoT": 30 },
  { range: "71–80",  "CSE Core": 24, "CSE-AIML": 30, "CSE-DS": 27, "CSE-IoT": 18 },
  { range: "81–90",  "CSE Core": 11, "CSE-AIML": 15, "CSE-DS": 12, "CSE-IoT": 6  },
  { range: "91–100", "CSE Core": 4,  "CSE-AIML": 5,  "CSE-DS": 4,  "CSE-IoT": 1  },
];

// ── Employability Journey (Year 1 → Year 4) ──────────────────────────────────
export interface YearlyEmployabilityData {
  year: string;
  shortLabel: string;
  label: string;
  focus: string;
  activities: string[];
  score: number;
}

export const employabilityJourneyByBranch: Record<string, YearlyEmployabilityData[]> = {
  "CSE Core": [
    { year: "Year 1", shortLabel: "Y1", label: "Foundation", focus: "Assessment + Projects + Skill Mapping", activities: ["Technical Skill Assessment", "GitHub Profile Setup", "Intro DSA & Coding Projects"], score: 36 },
    { year: "Year 2", shortLabel: "Y2", label: "Development", focus: "Assessments + Real-World Projects + Communication", activities: ["DBMS → Hospital Management System", "Web Dev → Full Stack Application", "Communication & Presentation Workshops"], score: 54 },
    { year: "Year 3", shortLabel: "Y3", label: "Acceleration", focus: "Mock Interviews + Industry Training + Advanced Projects", activities: ["Mock Technical & HR Interviews", "AI/ML Prediction Model Project", "Industry-Oriented Masterclasses"], score: 73 },
    { year: "Year 4", shortLabel: "Y4", label: "Placement Ready", focus: "Placement Ready + Personalized Placement Strategy", activities: ["Final Mock Interview Rounds", "Personalized Placement Roadmap", "Industry Network & Connections"], score: 88 },
  ],
  "CSE-AIML": [
    { year: "Year 1", shortLabel: "Y1", label: "Foundation", focus: "Assessment + Python Basics + Skill Mapping", activities: ["Python & Maths Assessment", "GitHub & Kaggle Profile Setup", "Data Exploration Mini Projects"], score: 38 },
    { year: "Year 2", shortLabel: "Y2", label: "Development", focus: "ML Projects + Communication + Assessments", activities: ["ML Model → Sentiment Analysis", "Data Analysis & Visualisation", "Communication Development Sessions"], score: 56 },
    { year: "Year 3", shortLabel: "Y3", label: "Acceleration", focus: "Deep Learning + Industry Training + Mock Interviews", activities: ["Deep Learning → Image Classifier", "MLOps & Production Deployment", "Technical Mock Interviews"], score: 74 },
    { year: "Year 4", shortLabel: "Y4", label: "Placement Ready", focus: "Placement Ready + AI/ML Role Strategy", activities: ["NLP & GenAI Capstone Project", "Personalized ML Role Roadmap", "Kaggle & Research Competitions"], score: 90 },
  ],
  "CSE-DS": [
    { year: "Year 1", shortLabel: "Y1", label: "Foundation", focus: "Assessment + Statistics + Skill Mapping", activities: ["Stats & Python Assessment", "Data Cleaning Mini Projects", "Excel & SQL Fundamentals"], score: 35 },
    { year: "Year 2", shortLabel: "Y2", label: "Development", focus: "Assessments + Analytics Projects + Communication", activities: ["SQL → Sales Analytics Dashboard", "Python/R Data Analysis Project", "Business Communication Workshops"], score: 52 },
    { year: "Year 3", shortLabel: "Y3", label: "Acceleration", focus: "BI Tools + Industry Training + Mock Interviews", activities: ["Tableau/Power BI Certification", "End-to-End Data Pipeline Project", "Analytics Mock Interviews"], score: 71 },
    { year: "Year 4", shortLabel: "Y4", label: "Placement Ready", focus: "Placement Ready + Data Role Strategy", activities: ["Big Data Capstone (Spark/Hadoop)", "Personalized Analyst Role Roadmap", "Industry Data Competitions"], score: 87 },
  ],
  "CSE-IoT": [
    { year: "Year 1", shortLabel: "Y1", label: "Foundation", focus: "Assessment + Embedded Basics + Skill Mapping", activities: ["Electronics & C++ Assessment", "Arduino Starter Projects", "Circuit & Sensor Fundamentals"], score: 33 },
    { year: "Year 2", shortLabel: "Y2", label: "Development", focus: "Assessments + IoT Projects + Communication", activities: ["IoT → Smart Home Monitoring", "Sensor Network Implementation", "Communication Workshops"], score: 50 },
    { year: "Year 3", shortLabel: "Y3", label: "Acceleration", focus: "Edge Computing + Industry Training + Mock Interviews", activities: ["Edge AI Device Prototype", "AWS IoT Greengrass Integration", "Technical Mock Interviews"], score: 68 },
    { year: "Year 4", shortLabel: "Y4", label: "Placement Ready", focus: "Placement Ready + IoT Role Strategy", activities: ["Industrial IoT Capstone Project", "IoT Security Certification", "Industry Partnership Projects"], score: 84 },
  ],
};

// ── AI Employability Score (8 parameters) ────────────────────────────────────
export interface EmployabilityParameter {
  parameter: string;
  score: number;
}

export const employabilityScoresByBranch: Record<string, EmployabilityParameter[]> = {
  "CSE Core": [
    { parameter: "Technical Skills", score: 82 },
    { parameter: "Aptitude", score: 74 },
    { parameter: "Communication", score: 68 },
    { parameter: "Problem Solving", score: 75 },
    { parameter: "Domain Knowledge", score: 80 },
    { parameter: "Practical Impl.", score: 72 },
    { parameter: "Interview Readiness", score: 60 },
    { parameter: "Teamwork & Leadership", score: 65 },
  ],
  "CSE-AIML": [
    { parameter: "Technical Skills", score: 85 },
    { parameter: "Aptitude", score: 72 },
    { parameter: "Communication", score: 64 },
    { parameter: "Problem Solving", score: 78 },
    { parameter: "Domain Knowledge", score: 88 },
    { parameter: "Practical Impl.", score: 70 },
    { parameter: "Interview Readiness", score: 58 },
    { parameter: "Teamwork & Leadership", score: 62 },
  ],
  "CSE-DS": [
    { parameter: "Technical Skills", score: 79 },
    { parameter: "Aptitude", score: 76 },
    { parameter: "Communication", score: 72 },
    { parameter: "Problem Solving", score: 74 },
    { parameter: "Domain Knowledge", score: 84 },
    { parameter: "Practical Impl.", score: 78 },
    { parameter: "Interview Readiness", score: 63 },
    { parameter: "Teamwork & Leadership", score: 68 },
  ],
  "CSE-IoT": [
    { parameter: "Technical Skills", score: 76 },
    { parameter: "Aptitude", score: 68 },
    { parameter: "Communication", score: 60 },
    { parameter: "Problem Solving", score: 70 },
    { parameter: "Domain Knowledge", score: 78 },
    { parameter: "Practical Impl.", score: 80 },
    { parameter: "Interview Readiness", score: 52 },
    { parameter: "Teamwork & Leadership", score: 58 },
  ],
};

// ── Multi-Level Gap Detection ─────────────────────────────────────────────────
export const multiLevelGapData = {
  student: [
    { name: "Student Profile A", gaps: ["Communication", "Interview Readiness"] },
    { name: "Student Profile B", gaps: ["DSA Depth", "Coding Practice"] },
    { name: "Student Profile C", gaps: ["Practical Projects", "Domain Knowledge"] },
    { name: "Student Profile D", gaps: ["Aptitude", "Problem Solving"] },
  ],
  class: [
    { name: "2nd Year · Section A", gaps: ["Communication Weakness", "Presentation Skills"] },
    { name: "2nd Year · Section B", gaps: ["DSA Weakness", "Problem Solving"] },
    { name: "3rd Year · Section A", gaps: ["Interview Readiness", "Aptitude Gap"] },
  ],
  department: [
    { name: "CSE Core",  gaps: ["Communication Gap", "Interview Readiness"] },
    { name: "CSE-AIML", gaps: ["MLOps Gap", "Production Deployment"] },
    { name: "CSE-DS",   gaps: ["Big Data Tools", "BI Tool Proficiency"] },
    { name: "CSE-IoT",  gaps: ["IoT Security", "Edge Computing Skills"] },
  ],
};

// Overall statistics
// ── Student Profiles (User Dashboard) ────────────────────────────────────────
export interface StudentSubjectMark {
  subject: string;
  marks: number; // out of 100
  passMark: number;
}

export interface StudentSkillGap {
  skill: string;
  yours: number;
  branchAvg: number;
  marketRequired: number;
}

export interface StudentSuggestion {
  title: string;
  desc: string;
  priority: "critical" | "high" | "medium";
  timeframe: string;
  actions: string[];
}

export interface StudentProfile {
  enrollmentNo: string;
  name: string;
  branch: "CSE Core" | "CSE-AIML" | "CSE-DS" | "CSE-IoT";
  yearOfStudy: 1 | 2 | 3 | 4;
  semester: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  cgpa: number;
  classRank: number;
  totalInClass: number;
  marketAdaptability: number;
  leetcodeRating: number;
  leetcodeSolved: number;
  githubScore: number;
  codeforcesRating: number;
  subjectMarks: StudentSubjectMark[];
  skillGaps: StudentSkillGap[];
}

export const studentProfiles: StudentProfile[] = [
  {
    enrollmentNo: "231001",
    name: "Arjun Sharma",
    branch: "CSE Core",
    yearOfStudy: 3,
    semester: 5,
    cgpa: 7.8,
    classRank: 22,
    totalInClass: 60,
    marketAdaptability: 64,
    leetcodeRating: 1520,
    leetcodeSolved: 180,
    githubScore: 74,
    codeforcesRating: 1310,
    subjectMarks: [
      { subject: "Data Structures", marks: 82, passMark: 40 },
      { subject: "Algorithms", marks: 78, passMark: 40 },
      { subject: "DBMS", marks: 74, passMark: 40 },
      { subject: "Operating Systems", marks: 70, passMark: 40 },
      { subject: "Computer Networks", marks: 65, passMark: 40 },
      { subject: "System Design", marks: 52, passMark: 40 },
      { subject: "Cloud Computing", marks: 48, passMark: 40 },
      { subject: "Software Engg.", marks: 76, passMark: 40 },
    ],
    skillGaps: [
      { skill: "Cloud Computing", yours: 48, branchAvg: 72, marketRequired: 85 },
      { skill: "System Design", yours: 52, branchAvg: 68, marketRequired: 88 },
      { skill: "DevOps", yours: 38, branchAvg: 58, marketRequired: 80 },
      { skill: "Communication", yours: 60, branchAvg: 65, marketRequired: 75 },
      { skill: "DSA", yours: 80, branchAvg: 78, marketRequired: 90 },
      { skill: "Web Development", yours: 72, branchAvg: 74, marketRequired: 82 },
      { skill: "Problem Solving", yours: 75, branchAvg: 72, marketRequired: 88 },
      { skill: "Interview Readiness", yours: 42, branchAvg: 55, marketRequired: 80 },
    ],
  },
  {
    enrollmentNo: "221001",
    name: "Priya Patel",
    branch: "CSE Core",
    yearOfStudy: 2,
    semester: 3,
    cgpa: 7.2,
    classRank: 35,
    totalInClass: 60,
    marketAdaptability: 48,
    leetcodeRating: 1280,
    leetcodeSolved: 90,
    githubScore: 58,
    codeforcesRating: 1100,
    subjectMarks: [
      { subject: "Data Structures", marks: 68, passMark: 40 },
      { subject: "Algorithms", marks: 62, passMark: 40 },
      { subject: "DBMS", marks: 72, passMark: 40 },
      { subject: "Operating Systems", marks: 65, passMark: 40 },
      { subject: "Discrete Maths", marks: 58, passMark: 40 },
      { subject: "COA", marks: 60, passMark: 40 },
      { subject: "Programming (C++)", marks: 75, passMark: 40 },
    ],
    skillGaps: [
      { skill: "DSA", yours: 52, branchAvg: 78, marketRequired: 90 },
      { skill: "Problem Solving", yours: 48, branchAvg: 72, marketRequired: 88 },
      { skill: "Cloud Computing", yours: 30, branchAvg: 72, marketRequired: 85 },
      { skill: "System Design", yours: 25, branchAvg: 68, marketRequired: 88 },
      { skill: "Communication", yours: 65, branchAvg: 65, marketRequired: 75 },
      { skill: "Web Development", yours: 55, branchAvg: 74, marketRequired: 82 },
      { skill: "Interview Readiness", yours: 28, branchAvg: 55, marketRequired: 80 },
      { skill: "Competitive Coding", yours: 40, branchAvg: 62, marketRequired: 75 },
    ],
  },
  {
    enrollmentNo: "241001",
    name: "Rohit Gupta",
    branch: "CSE Core",
    yearOfStudy: 4,
    semester: 7,
    cgpa: 8.1,
    classRank: 12,
    totalInClass: 60,
    marketAdaptability: 78,
    leetcodeRating: 1680,
    leetcodeSolved: 280,
    githubScore: 82,
    codeforcesRating: 1480,
    subjectMarks: [
      { subject: "Machine Learning", marks: 80, passMark: 40 },
      { subject: "Cloud Computing", marks: 74, passMark: 40 },
      { subject: "System Design", marks: 78, passMark: 40 },
      { subject: "Compiler Design", marks: 68, passMark: 40 },
      { subject: "Capstone Project", marks: 88, passMark: 40 },
      { subject: "Distributed Systems", marks: 72, passMark: 40 },
    ],
    skillGaps: [
      { skill: "Communication", yours: 62, branchAvg: 65, marketRequired: 80 },
      { skill: "Interview Readiness", yours: 72, branchAvg: 55, marketRequired: 88 },
      { skill: "System Design", yours: 78, branchAvg: 68, marketRequired: 92 },
      { skill: "DSA", yours: 88, branchAvg: 78, marketRequired: 90 },
      { skill: "Cloud Computing", yours: 74, branchAvg: 72, marketRequired: 85 },
      { skill: "Problem Solving", yours: 82, branchAvg: 72, marketRequired: 88 },
      { skill: "Practical Projects", yours: 85, branchAvg: 70, marketRequired: 85 },
      { skill: "DevOps", yours: 58, branchAvg: 58, marketRequired: 80 },
    ],
  },
  {
    enrollmentNo: "231101",
    name: "Aisha Khan",
    branch: "CSE-AIML",
    yearOfStudy: 3,
    semester: 5,
    cgpa: 8.3,
    classRank: 8,
    totalInClass: 40,
    marketAdaptability: 70,
    leetcodeRating: 1440,
    leetcodeSolved: 155,
    githubScore: 80,
    codeforcesRating: 1200,
    subjectMarks: [
      { subject: "Machine Learning", marks: 88, passMark: 40 },
      { subject: "Deep Learning", marks: 82, passMark: 40 },
      { subject: "Computer Vision", marks: 76, passMark: 40 },
      { subject: "NLP", marks: 78, passMark: 40 },
      { subject: "Statistics", marks: 84, passMark: 40 },
      { subject: "MLOps", marks: 54, passMark: 40 },
      { subject: "Data Structures", marks: 72, passMark: 40 },
    ],
    skillGaps: [
      { skill: "MLOps", yours: 54, branchAvg: 65, marketRequired: 86 },
      { skill: "Production Deployment", yours: 42, branchAvg: 58, marketRequired: 85 },
      { skill: "Communication", yours: 68, branchAvg: 64, marketRequired: 78 },
      { skill: "Machine Learning", yours: 88, branchAvg: 80, marketRequired: 95 },
      { skill: "Deep Learning", yours: 82, branchAvg: 74, marketRequired: 92 },
      { skill: "Interview Readiness", yours: 55, branchAvg: 58, marketRequired: 82 },
      { skill: "Big Data", yours: 48, branchAvg: 62, marketRequired: 80 },
      { skill: "Problem Solving", yours: 74, branchAvg: 72, marketRequired: 85 },
    ],
  },
  {
    enrollmentNo: "231201",
    name: "Dev Verma",
    branch: "CSE-DS",
    yearOfStudy: 2,
    semester: 4,
    cgpa: 7.5,
    classRank: 18,
    totalInClass: 30,
    marketAdaptability: 52,
    leetcodeRating: 1350,
    leetcodeSolved: 110,
    githubScore: 65,
    codeforcesRating: 1080,
    subjectMarks: [
      { subject: "Statistics", marks: 80, passMark: 40 },
      { subject: "Data Analysis", marks: 78, passMark: 40 },
      { subject: "Python / R", marks: 82, passMark: 40 },
      { subject: "SQL & Databases", marks: 76, passMark: 40 },
      { subject: "Data Visualization", marks: 74, passMark: 40 },
      { subject: "Big Data Tools", marks: 52, passMark: 40 },
      { subject: "Machine Learning", marks: 62, passMark: 40 },
    ],
    skillGaps: [
      { skill: "Big Data Tools", yours: 52, branchAvg: 68, marketRequired: 85 },
      { skill: "Business Intelligence", yours: 44, branchAvg: 62, marketRequired: 80 },
      { skill: "Machine Learning", yours: 62, branchAvg: 75, marketRequired: 90 },
      { skill: "Communication", yours: 70, branchAvg: 68, marketRequired: 78 },
      { skill: "Statistics", yours: 80, branchAvg: 76, marketRequired: 88 },
      { skill: "Data Analysis", yours: 78, branchAvg: 74, marketRequired: 92 },
      { skill: "Interview Readiness", yours: 35, branchAvg: 55, marketRequired: 80 },
      { skill: "Data Engineering", yours: 40, branchAvg: 58, marketRequired: 82 },
    ],
  },
];

// Branch-specific time-based suggestion templates
export const branchTimeSuggestions: Record<string, Record<string, StudentSuggestion[]>> = {
  "CSE Core": {
    "foundation": [
      { title: "Master DSA Fundamentals", desc: "You have time — build a rock-solid foundation in Data Structures and Algorithms.", priority: "high", timeframe: "This year", actions: ["Complete arrays, strings, linked lists on LeetCode", "Solve 5 problems daily", "Aim for LeetCode rating 1400+"] },
      { title: "Build Your GitHub Profile", desc: "Start committing code daily. Your GitHub is your resume.", priority: "high", timeframe: "This semester", actions: ["Create 3 small projects", "Contribute to open source", "Maintain a streak of daily commits"] },
      { title: "Learn a Programming Language Deeply", desc: "Pick C++ or Python and master it completely.", priority: "medium", timeframe: "Next 6 months", actions: ["Complete STL/standard library", "Write clean, documented code", "Build a mini CLI project"] },
    ],
    "build": [
      { title: "Start Building Real Projects", desc: "Employers want to see what you can build. Ship two significant projects this year.", priority: "critical", timeframe: "This semester", actions: ["DBMS → Hospital Management System", "Full-stack web application with auth", "Deploy at least one project publicly"] },
      { title: "Target LeetCode 1600+", desc: "Competitive coding separates you in technical interviews.", priority: "high", timeframe: "Next 6 months", actions: ["Solve 150+ problems", "Focus on trees, graphs, DP", "Join weekly contests"] },
      { title: "Apply for Summer Internship", desc: "A strong internship experience is critical for placements.", priority: "critical", timeframe: "Immediate", actions: ["Update resume with projects", "Apply to 20+ companies on LinkedIn", "Prepare for OA rounds"] },
    ],
    "accelerate": [
      { title: "Mock Interviews — Start Now", desc: "With 1 year left, you must start mock interviews immediately.", priority: "critical", timeframe: "This week", actions: ["Do 3 mock interviews per week", "Practice system design daily", "Record yourself to improve communication"] },
      { title: "Cloud Certification", desc: "AWS/Azure certified engineers earn 30% more. Get certified now.", priority: "high", timeframe: "Next 3 months", actions: ["Enroll in AWS Cloud Practitioner", "Complete hands-on labs", "Target certification before final year"] },
      { title: "Network Aggressively", desc: "80% of jobs are filled through referrals. Build your network now.", priority: "high", timeframe: "This month", actions: ["Connect with 50 alumni on LinkedIn", "Attend 2 tech events/month", "Ask for referrals from internship"] },
    ],
    "final": [
      { title: "Placement Applications — Apply Daily", desc: "Final semester. Apply to companies every single day.", priority: "critical", timeframe: "Immediate", actions: ["Apply to minimum 5 companies per day", "Tailor resume for each company", "Track all applications in a spreadsheet"] },
      { title: "System Design Mastery", desc: "Senior engineers expect system design answers. Prepare deeply.", priority: "critical", timeframe: "Next 2 weeks", actions: ["Study Grokking the System Design", "Practice 10 system design problems", "Learn about scalability, caching, load balancing"] },
      { title: "Polish Online Presence", desc: "Recruiters Google you before your interview.", priority: "high", timeframe: "This week", actions: ["Update LinkedIn with all projects", "Write 1 technical article", "Clean up public GitHub repos"] },
    ],
  },
  "CSE-AIML": {
    "foundation": [
      { title: "Python & Mathematics First", desc: "ML is built on math. Strengthen your linear algebra, statistics, and Python.", priority: "high", timeframe: "This year", actions: ["Complete Python for Data Science (Kaggle)", "Study linear algebra and probability", "Build first ML model from scratch"] },
      { title: "Join Kaggle Now", desc: "Kaggle competitions are the GitHub of ML. Start participating early.", priority: "high", timeframe: "This semester", actions: ["Complete 5 Kaggle courses", "Join one competition", "Aim for Contributor rank"] },
      { title: "Understand the Math Behind Models", desc: "Don't just use scikit-learn. Understand what's happening.", priority: "medium", timeframe: "Next 6 months", actions: ["Implement linear regression from scratch", "Understand backpropagation", "Read original ML papers"] },
    ],
    "build": [
      { title: "Build an End-to-End ML Project", desc: "A complete project from data collection to deployment is your strongest asset.", priority: "critical", timeframe: "This semester", actions: ["Pick a real-world dataset", "Preprocess, train, evaluate, deploy", "Host on Hugging Face or Render"] },
      { title: "Learn MLOps Basics", desc: "90% of ML models never make it to production. Learn to deploy.", priority: "high", timeframe: "Next 3 months", actions: ["Learn Docker and FastAPI", "Automate model retraining", "Study MLflow for experiment tracking"] },
      { title: "Deep Learning Specialization", desc: "Complete Andrew Ng's Deep Learning Specialization.", priority: "high", timeframe: "Next 6 months", actions: ["Complete all 5 courses", "Build CNNs, RNNs, Transformers", "Implement attention mechanism"] },
    ],
    "accelerate": [
      { title: "LLM & GenAI Knowledge", desc: "GenAI is reshaping all industries. Understand it deeply.", priority: "critical", timeframe: "This month", actions: ["Fine-tune a small LLM", "Build a RAG application", "Study prompt engineering"] },
      { title: "Research Paper Implementation", desc: "Implement 2 recent papers to demonstrate research capability.", priority: "high", timeframe: "Next semester", actions: ["Find papers on Papers With Code", "Re-implement results", "Document on GitHub"] },
      { title: "Apply for ML Internships", desc: "ML roles are competitive. Apply early with strong projects.", priority: "critical", timeframe: "Immediate", actions: ["Target ML Engineer, Data Science roles", "Tailor portfolio for NLP/CV/GenAI", "Solve ML-specific LeetCode questions"] },
    ],
    "final": [
      { title: "Complete Your ML Portfolio", desc: "At least 3 deployed ML projects before placements.", priority: "critical", timeframe: "Next 2 weeks", actions: ["Deploy sentiment analysis app", "Showcase computer vision project", "Add GenAI/LLM project"] },
      { title: "Prepare for ML Interviews", desc: "ML interviews test theory, coding, and case studies.", priority: "critical", timeframe: "Immediate", actions: ["Revise ML fundamentals daily", "Practice ML coding problems", "Prepare case study answers"] },
      { title: "Target Product + ML Companies", desc: "Apply to companies using ML in their core product.", priority: "high", timeframe: "This week", actions: ["Make a list of 50 target companies", "Research their ML tech stack", "Connect with ML engineers there"] },
    ],
  },
  "CSE-DS": {
    "foundation": [
      { title: "Statistics is Your Superpower", desc: "Data Science without statistics is just guessing. Master it.", priority: "high", timeframe: "This year", actions: ["Complete Statistics for Data Science (Coursera)", "Understand hypothesis testing", "Learn A/B testing concepts"] },
      { title: "SQL Proficiency", desc: "Every DS role requires SQL. Become an expert.", priority: "high", timeframe: "This semester", actions: ["Complete Mode Analytics SQL Tutorial", "Practice on LeetCode SQL problems", "Learn window functions and CTEs"] },
      { title: "Python for Data Analysis", desc: "Pandas, NumPy, Matplotlib — master these now.", priority: "medium", timeframe: "Next 3 months", actions: ["Complete 3 data analysis projects", "Learn seaborn for visualisation", "Build a data portfolio on GitHub"] },
    ],
    "build": [
      { title: "Build an Analytics Dashboard", desc: "Show you can translate data into business decisions.", priority: "critical", timeframe: "This semester", actions: ["Use Tableau or Power BI", "Connect to real datasets", "Present insights like a business analyst"] },
      { title: "Learn Big Data Tools", desc: "Spark and Hadoop separate junior from mid-level data scientists.", priority: "high", timeframe: "Next 6 months", actions: ["Complete Spark fundamentals (Databricks)", "Process a dataset > 1GB", "Learn Delta Lake basics"] },
      { title: "Get Your SQL Certification", desc: "A certification signals serious commitment to employers.", priority: "high", timeframe: "Next 3 months", actions: ["Get Microsoft SQL Server or PostgreSQL cert", "Practice 100 SQL problems", "Build a SQL-backed web app"] },
    ],
    "accelerate": [
      { title: "Business Communication", desc: "Data Scientists who can communicate findings get promoted faster.", priority: "critical", timeframe: "This semester", actions: ["Present a data story to peers", "Write 2 analytical blog posts", "Practice explaining technical concepts simply"] },
      { title: "Learn Cloud Data Tools", desc: "Modern data pipelines live in the cloud.", priority: "high", timeframe: "Next 3 months", actions: ["Learn AWS S3, Glue, Athena basics", "Complete GCP BigQuery fundamentals", "Build a cloud data pipeline"] },
      { title: "Internship with Data Focus", desc: "Target analyst or data engineering internships.", priority: "critical", timeframe: "Immediate", actions: ["Apply to data analyst roles at startups", "Prepare case study presentation", "Build a portfolio of 3 real datasets"] },
    ],
    "final": [
      { title: "Finalize Your Data Portfolio", desc: "3 strong projects covering analysis, visualization, and ML.", priority: "critical", timeframe: "Next 2 weeks", actions: ["Sales analysis dashboard (Tableau)", "Churn prediction model (deployed)", "Real-time data pipeline project"] },
      { title: "Target Analytics & BI Roles", desc: "Apply widely — DA, BI Analyst, DS, Data Engineer roles all fit.", priority: "critical", timeframe: "Immediate", actions: ["Tailor CV for each role type", "Practice SQL + Python case interviews", "Apply to 5 roles daily"] },
      { title: "Prepare Business Case Interviews", desc: "DS interviews often include business case analysis.", priority: "high", timeframe: "This week", actions: ["Study 10 case studies", "Practice structured problem solving", "Learn the STAR method"] },
    ],
  },
  "CSE-IoT": {
    "foundation": [
      { title: "Embedded C & Electronics Basics", desc: "IoT engineers must understand both software and hardware.", priority: "high", timeframe: "This year", actions: ["Master embedded C programming", "Understand circuit fundamentals", "Build 5 Arduino mini projects"] },
      { title: "Protocol Knowledge", desc: "MQTT, CoAP, HTTP/2 are the language of IoT.", priority: "medium", timeframe: "This semester", actions: ["Implement a MQTT broker locally", "Build a sensor-to-cloud project", "Understand BLE and Zigbee basics"] },
      { title: "Linux & Shell Scripting", desc: "Most IoT devices run Linux. Get comfortable with it.", priority: "medium", timeframe: "Next 3 months", actions: ["Complete Linux Essentials", "Write 10 bash scripts", "Set up a Raspberry Pi server"] },
    ],
    "build": [
      { title: "Build a Complete IoT System", desc: "End-to-end: sensor → gateway → cloud → dashboard.", priority: "critical", timeframe: "This semester", actions: ["Use Raspberry Pi + DHT sensor", "Connect to AWS IoT Core", "Display on a web dashboard"] },
      { title: "Edge Computing Skills", desc: "Edge AI is the fastest growing IoT segment.", priority: "high", timeframe: "Next 6 months", actions: ["Learn TensorFlow Lite", "Run inference on edge device", "Study AWS Greengrass"] },
      { title: "IoT Security Fundamentals", desc: "Security is the #1 concern in enterprise IoT.", priority: "high", timeframe: "Next 3 months", actions: ["Study OWASP IoT Top 10", "Implement TLS on embedded device", "Complete IoT Security Foundation cert"] },
    ],
    "accelerate": [
      { title: "Industrial IoT Knowledge", desc: "IIoT pays significantly more than consumer IoT.", priority: "critical", timeframe: "This month", actions: ["Study OPC-UA and Modbus protocols", "Learn SCADA fundamentals", "Target industrial IoT companies"] },
      { title: "Cloud IoT Certification", desc: "AWS IoT or Azure IoT certification is highly valued.", priority: "high", timeframe: "Next 3 months", actions: ["Complete AWS IoT Core course", "Build a serverless IoT pipeline", "Get AWS Cloud Practitioner first"] },
      { title: "Internship in Hardware/Embedded", desc: "IoT internships are rarer — apply early and widely.", priority: "critical", timeframe: "Immediate", actions: ["Target embedded systems companies", "Prepare for C/C++ technical rounds", "Showcase your hardware projects"] },
    ],
    "final": [
      { title: "Final IoT Portfolio", desc: "Show a complete IoT system with security and cloud integration.", priority: "critical", timeframe: "Next 2 weeks", actions: ["Smart monitoring system (full stack)", "Edge AI inference project", "Security-hardened device prototype"] },
      { title: "Target Niche IoT Employers", desc: "Applied for broad tech? Also target IoT specialists.", priority: "high", timeframe: "Immediate", actions: ["Research smart city, automotive IoT, medical IoT companies", "Join IoT professional communities", "Apply to Bosch, Siemens, Honeywell"] },
      { title: "Strengthen C/C++ for Interviews", desc: "Embedded roles heavily test C/C++ and system programming.", priority: "critical", timeframe: "This week", actions: ["Revise memory management, pointers", "Solve embedded-specific interview questions", "Practice bit manipulation problems"] },
    ],
  },
};

// ── Mock Attendance Data (for admin "Add More Info" feature) ─────────────────
export const mockAttendanceByBranch: Record<string, { subject: string; attendance: number; required: number }[]> = {
  "CSE Core": [
    { subject: "Data Structures",   attendance: 82, required: 75 },
    { subject: "Algorithms",        attendance: 78, required: 75 },
    { subject: "DBMS",              attendance: 88, required: 75 },
    { subject: "Operating Systems", attendance: 72, required: 75 },
    { subject: "Computer Networks", attendance: 65, required: 75 },
    { subject: "System Design",     attendance: 90, required: 75 },
    { subject: "Cloud Computing",   attendance: 60, required: 75 },
    { subject: "Software Engg.",    attendance: 85, required: 75 },
  ],
  "CSE-AIML": [
    { subject: "Machine Learning",  attendance: 88, required: 75 },
    { subject: "Deep Learning",     attendance: 82, required: 75 },
    { subject: "NLP",               attendance: 76, required: 75 },
    { subject: "Computer Vision",   attendance: 80, required: 75 },
    { subject: "MLOps",             attendance: 58, required: 75 },
    { subject: "Statistics",        attendance: 84, required: 75 },
    { subject: "Python Prog.",      attendance: 92, required: 75 },
    { subject: "Big Data",          attendance: 68, required: 75 },
  ],
  "CSE-DS": [
    { subject: "Data Analysis",       attendance: 86, required: 75 },
    { subject: "Statistics",          attendance: 80, required: 75 },
    { subject: "SQL & Databases",     attendance: 78, required: 75 },
    { subject: "Python / R",          attendance: 90, required: 75 },
    { subject: "Data Visualization",  attendance: 82, required: 75 },
    { subject: "Big Data Tools",      attendance: 64, required: 75 },
    { subject: "Machine Learning",    attendance: 72, required: 75 },
    { subject: "Business Intelligence", attendance: 70, required: 75 },
  ],
  "CSE-IoT": [
    { subject: "Embedded Systems",    attendance: 84, required: 75 },
    { subject: "IoT Protocols",       attendance: 78, required: 75 },
    { subject: "Sensor Networks",     attendance: 82, required: 75 },
    { subject: "Edge Computing",      attendance: 68, required: 75 },
    { subject: "IoT Security",        attendance: 60, required: 75 },
    { subject: "Cloud Integration",   attendance: 72, required: 75 },
    { subject: "Arduino/Raspberry",   attendance: 90, required: 75 },
    { subject: "Industrial IoT",      attendance: 58, required: 75 },
  ],
};

// Overall statistics
export const overallStats = {
  totalStudents: 450,
  platformEngagement: {
    github: 78,
    leetcode: 65,
    codeforces: 52,
  },
  averageMarketAlignment: 80,
  placementReadiness: 72,
};
