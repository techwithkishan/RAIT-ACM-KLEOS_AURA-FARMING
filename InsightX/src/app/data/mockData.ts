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
export const roiDataCSE: ROIData[] = [
  { subject: "Data Structures", roiScore: 92, marketDemand: 95, studentProficiency: 88 },
  { subject: "Algorithms", roiScore: 90, marketDemand: 93, studentProficiency: 85 },
  { subject: "System Design", roiScore: 88, marketDemand: 92, studentProficiency: 78 },
  { subject: "Web Development", roiScore: 85, marketDemand: 90, studentProficiency: 82 },
  { subject: "Database Management", roiScore: 82, marketDemand: 88, studentProficiency: 80 },
  { subject: "Cloud Computing", roiScore: 80, marketDemand: 89, studentProficiency: 72 },
  { subject: "DevOps", roiScore: 78, marketDemand: 85, studentProficiency: 68 },
  { subject: "Operating Systems", roiScore: 75, marketDemand: 80, studentProficiency: 77 },
  { subject: "Computer Networks", roiScore: 72, marketDemand: 78, studentProficiency: 75 },
  { subject: "Software Engineering", roiScore: 70, marketDemand: 76, studentProficiency: 73 },
];

export const roiDataAIML: ROIData[] = [
  { subject: "Machine Learning", roiScore: 95, marketDemand: 98, studentProficiency: 82 },
  { subject: "Deep Learning", roiScore: 93, marketDemand: 97, studentProficiency: 78 },
  { subject: "NLP", roiScore: 90, marketDemand: 94, studentProficiency: 75 },
  { subject: "Computer Vision", roiScore: 88, marketDemand: 92, studentProficiency: 73 },
  { subject: "Python Programming", roiScore: 85, marketDemand: 90, studentProficiency: 88 },
  { subject: "Data Analysis", roiScore: 83, marketDemand: 89, studentProficiency: 80 },
  { subject: "MLOps", roiScore: 80, marketDemand: 86, studentProficiency: 65 },
  { subject: "Statistics", roiScore: 78, marketDemand: 82, studentProficiency: 76 },
  { subject: "Neural Networks", roiScore: 75, marketDemand: 85, studentProficiency: 70 },
  { subject: "Big Data", roiScore: 72, marketDemand: 80, studentProficiency: 68 },
];

export const roiDataDS: ROIData[] = [
  { subject: "Data Analysis", roiScore: 94, marketDemand: 96, studentProficiency: 85 },
  { subject: "Data Visualization", roiScore: 90, marketDemand: 92, studentProficiency: 83 },
  { subject: "Statistics", roiScore: 88, marketDemand: 90, studentProficiency: 80 },
  { subject: "Python/R Programming", roiScore: 86, marketDemand: 91, studentProficiency: 87 },
  { subject: "Machine Learning", roiScore: 84, marketDemand: 93, studentProficiency: 75 },
  { subject: "SQL & Databases", roiScore: 82, marketDemand: 88, studentProficiency: 82 },
  { subject: "Big Data Tools", roiScore: 78, marketDemand: 85, studentProficiency: 68 },
  { subject: "Business Intelligence", roiScore: 75, marketDemand: 80, studentProficiency: 72 },
  { subject: "Data Mining", roiScore: 73, marketDemand: 78, studentProficiency: 70 },
  { subject: "Excel & Analytics", roiScore: 70, marketDemand: 75, studentProficiency: 85 },
];

export const roiDataIoT: ROIData[] = [
  { subject: "Embedded Systems", roiScore: 90, marketDemand: 92, studentProficiency: 78 },
  { subject: "IoT Protocols", roiScore: 88, marketDemand: 90, studentProficiency: 75 },
  { subject: "Cloud Integration", roiScore: 85, marketDemand: 91, studentProficiency: 72 },
  { subject: "Sensor Networks", roiScore: 82, marketDemand: 86, studentProficiency: 76 },
  { subject: "Edge Computing", roiScore: 80, marketDemand: 88, studentProficiency: 68 },
  { subject: "IoT Security", roiScore: 78, marketDemand: 89, studentProficiency: 65 },
  { subject: "Data Analytics", roiScore: 75, marketDemand: 83, studentProficiency: 73 },
  { subject: "Wireless Communication", roiScore: 72, marketDemand: 78, studentProficiency: 74 },
  { subject: "Arduino/Raspberry Pi", roiScore: 70, marketDemand: 75, studentProficiency: 80 },
  { subject: "Industrial IoT", roiScore: 68, marketDemand: 82, studentProficiency: 62 },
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
