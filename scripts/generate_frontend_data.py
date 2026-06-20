import pandas as pd
import json
import os
import re
import numpy as np

CONSOLIDATED_CSV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "outputs", "consolidated_stats.csv")
OUTPUT_JSON = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "outputs", "frontend_data.json")
ROI_THRESHOLD = 40
DSA_LIST_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dsa_list.py")

BRANCH_MAP = {
    "cse": "CSE Core",
    "computer science": "CSE Core",
    "cse core": "CSE Core",
    "cse-core": "CSE Core",
    "rait-cse": "CSE Core",
    "cse-aiml": "CSE-AIML",
    "aiml": "CSE-AIML",
    "ai/ml": "CSE-AIML",
    "artificial intelligence & machine learning": "CSE-AIML",
    "cse-ds": "CSE-DS",
    "data science": "CSE-DS",
    "ds": "CSE-DS",
    "cse-iot": "CSE-IoT",
    "iot": "CSE-IoT",
    "internet of things": "CSE-IoT",
}

MARKET_BASELINES = {
    "DSA": 90,
    "ML": 85,
    "DBMS": 80,
    "System Design": 88,
    "Problem Solving": 88,
    "Communication": 75,
    "Cloud Computing": 85,
    "Interview Readiness": 80,
}

BRANCH_ROLE_MAP = {
    "CSE Core": [
        "Software Development Engineer",
        "Backend Engineer",
        "Full Stack Developer",
        "Systems Engineer",
    ],
    "CSE-AIML": [
        "Machine Learning Engineer",
        "Data Scientist",
        "AI Engineer",
        "NLP Engineer",
    ],
    "CSE-DS": [
        "Data Analyst",
        "Data Engineer",
        "Business Intelligence Analyst",
        "Analytics Consultant",
    ],
    "CSE-IoT": [
        "IoT Engineer",
        "Embedded Systems Developer",
        "Edge Computing Engineer",
        "IoT Security Specialist",
    ],
}


def normalize_branch(raw):
    if pd.isna(raw):
        return "CSE Core"
    cleaned = re.sub(r'[^a-z0-9/& ]', '', str(raw).strip().lower())
    parts = cleaned.replace('/', ' ').split()
    for i in range(len(parts), 0, -1):
        candidate = " ".join(parts[:i])
        if candidate in BRANCH_MAP:
            return BRANCH_MAP[candidate]
    for key, val in BRANCH_MAP.items():
        if key in cleaned:
            return val
    return "CSE Core"


def safe_float(val, default=0.0):
    try:
        return float(val) if pd.notna(val) else default
    except (ValueError, TypeError):
        return default


def safe_int(val, default=0):
    try:
        return int(float(val)) if pd.notna(val) else default
    except (ValueError, TypeError):
        return default


def compute_github_score(row):
    repos = safe_float(row.get("github_total_public_repos", 0))
    return min(100, int(repos * 3.5 + 10))


def compute_market_adaptability(row):
    dsa = safe_float(row.get("dsa_score", 0))
    ml = safe_float(row.get("ml_score", 0))
    dbms = safe_float(row.get("dbms_score", 0))
    lc_rating = safe_float(row.get("leetcode_contest_rating", 0))
    base = (dsa + ml + dbms) / 3
    bonus = min(15, int(lc_rating / 100)) if lc_rating > 0 else 0
    return min(100, int(base + bonus))


def detect_subject_marks(row, known_cols):
    subjects = []
    for col in row.index:
        if col.endswith("_marks") and col not in known_cols:
            raw_name = col.replace("_marks", "").replace("_", " ").title()
            marks = safe_float(row[col])
            if marks > 0:
                subjects.append({"subject": raw_name, "marks": int(marks), "passMark": 40})
    return subjects


def detect_roi_subject_cols(df: pd.DataFrame) -> list[str]:
    preferred = [col for col in ["dsa_score", "ml_score", "dbms_score"] if col in df.columns]
    marked = [col for col in df.columns if col.endswith("_marks")]
    return preferred + [col for col in marked if col not in preferred]


def load_master_dsa_topics() -> list[str]:
    if not os.path.exists(DSA_LIST_PATH):
        return []

    with open(DSA_LIST_PATH, "r", encoding="utf-8") as f:
        text = f.read()

    start = text.find("[")
    end = text.rfind("]")
    if start == -1 or end == -1 or end <= start:
        return []

    topics = []
    seen = set()
    for topic in re.findall(r'"([^"]+)"', text[start:end]):
        cleaned = topic.strip()
        if not cleaned or cleaned in seen:
            continue
        seen.add(cleaned)
        topics.append(cleaned)
    return topics


def slugify_topic_name(topic: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", topic.lower()).strip("_")


def resolve_dsa_tag_column(columns: set[str], topic: str) -> str | None:
    slug = slugify_topic_name(topic)
    candidates = [
        f"leetcode_tag_{slug}",
        f"tags_{slug}",
        slug,
    ]
    for col in candidates:
        if col in columns:
            return col
    return None


def build_dsa_topic_completion(df: pd.DataFrame, branches: list[str], master_topics: list[str]) -> dict[str, list[dict]]:
    columns = set(df.columns)
    output: dict[str, list[dict]] = {}

    for branch in branches:
        branch_rows = df[df["branch"] == branch]
        total_students = len(branch_rows)
        branch_topics = []
        for topic in master_topics:
            col = resolve_dsa_tag_column(columns, topic)
            if total_students == 0 or col not in branch_rows.columns:
                completion = 0
            else:
                completion = int(round((branch_rows[col].fillna(0).astype(float) > 0).mean() * 100))
            branch_topics.append({"topic": topic, "completion": completion})
        output[branch] = branch_topics

    return output


def build_dsa_level_distribution(df: pd.DataFrame, branches: list[str], master_topics: list[str]) -> list[dict]:
    columns = set(df.columns)
    topic_cols = [resolve_dsa_tag_column(columns, topic) for topic in master_topics]
    topic_cols = [col for col in topic_cols if col]

    distributions = []
    for branch in branches:
        branch_rows = df[df["branch"] == branch]
        total_students = len(branch_rows)
        if total_students == 0 or not topic_cols:
            distributions.append({"branch": branch, "Beginner": 0, "Intermediate": 0, "Advanced": 0})
            continue

        ratios = []
        for _, row in branch_rows.iterrows():
            attempted = 0
            for col in topic_cols:
                if safe_float(row.get(col, 0)) > 0:
                    attempted += 1
            ratios.append(attempted / len(topic_cols))

        beginner = sum(1 for r in ratios if r < 0.33)
        intermediate = sum(1 for r in ratios if 0.33 <= r < 0.66)
        advanced = sum(1 for r in ratios if r >= 0.66)

        distributions.append({
            "branch": branch,
            "Beginner": int(round(beginner / total_students * 100)),
            "Intermediate": int(round(intermediate / total_students * 100)),
            "Advanced": int(round(advanced / total_students * 100)),
        })

    return distributions


def _subject_label(name: str) -> str:
    return name.replace("_", " ").replace("  ", " ").strip().title()


def build_branch_insights(
    branch_data_out: list[dict],
    technical_subjects: dict[str, list[dict]],
    dsa_topic_completion: dict[str, list[dict]],
) -> list[dict]:
    insights = []
    for branch_entry in branch_data_out:
        branch = branch_entry["branch"]
        tech = technical_subjects.get(branch, [])
        dsa_topics = dsa_topic_completion.get(branch, [])

        strength_candidates = sorted(tech, key=lambda x: x.get("avgMarks", 0), reverse=True)
        gap_candidates = sorted(tech, key=lambda x: (x.get("marketDemand", 0) - x.get("avgMarks", 0)), reverse=True)
        dsa_strong = sorted(dsa_topics, key=lambda x: x.get("completion", 0), reverse=True)
        dsa_weak = sorted(dsa_topics, key=lambda x: x.get("completion", 0))

        strengths = []
        if strength_candidates:
            strengths.append(f"Strongest performance in {_subject_label(strength_candidates[0]['subject'])}.")
        if len(strength_candidates) > 1:
            strengths.append(f"Better average marks in {_subject_label(strength_candidates[1]['subject'])}.")
        if dsa_strong:
            strengths.append(f"Highest DSA coverage in {dsa_strong[0]['topic']}.")

        gaps = []
        if gap_candidates:
            gaps.append(f"{_subject_label(gap_candidates[0]['subject'])} trails market demand by {gap_candidates[0]['marketDemand'] - gap_candidates[0]['avgMarks']} points.")
        if len(gap_candidates) > 1:
            gaps.append(f"{_subject_label(gap_candidates[1]['subject'])} needs targeted practice to close the gap.")
        if dsa_weak:
            gaps.append(f"Low topic coverage in {dsa_weak[0]['topic']} needs branch-wide reinforcement.")

        recommendations = []
        if gap_candidates:
            recommendations.append(f"Run targeted labs for {_subject_label(gap_candidates[0]['subject'])}.")
        if dsa_weak:
            recommendations.append(f"Add weekly problem sets focused on {dsa_weak[0]['topic']}.")
        recommendations.append("Review the lowest ROI subjects and align assignments with current hiring demand.")

        insights.append({
            "branch": branch,
            "strengths": strengths[:3] or [f"Branch-level performance is steady for {branch}."],
            "gaps": gaps[:3] or [f"No major branch-wide gap detected for {branch}."],
            "recommendations": recommendations[:4],
            "marketRoles": BRANCH_ROLE_MAP.get(branch, ["Software Engineer"]),
        })

    return insights


def build_branch_time_suggestions(branch_insights: list[dict], branch_data_out: list[dict]) -> dict[str, dict[str, list[dict]]]:
    suggestion_map: dict[str, dict[str, list[dict]]] = {}

    for branch_entry in branch_data_out:
        branch = branch_entry["branch"]
        insight = next((i for i in branch_insights if i["branch"] == branch), None) or {}
        strengths = insight.get("strengths", [])
        gaps = insight.get("gaps", [])
        roles = insight.get("marketRoles", [])
        primary_gap = gaps[0] if gaps else f"Build stronger performance for {branch}."
        primary_strength = strengths[0] if strengths else f"Solid baseline in {branch}."

        suggestion_map[branch] = {
            "foundation": [
                {
                    "title": "Lock Core Fundamentals",
                    "desc": primary_strength,
                    "priority": "high",
                    "timeframe": "This year",
                    "actions": [
                        "Reinforce the weakest foundation topic in weekly labs",
                        "Track topic-wise completion every 2 weeks",
                        "Use small quizzes to validate coverage",
                    ],
                }
            ],
            "build": [
                {
                    "title": "Close the Main Gap",
                    "desc": primary_gap,
                    "priority": "critical",
                    "timeframe": "This semester",
                    "actions": [
                        "Create practice sets for the lowest-coverage topic",
                        "Assign one project that uses the weak subject directly",
                        "Measure improvement against the 70% benchmark",
                    ],
                }
            ],
            "accelerate": [
                {
                    "title": "Convert Strength Into Placement Readiness",
                    "desc": f"Turn current strengths into interview-ready capability for {', '.join(roles[:2])}.",
                    "priority": "high",
                    "timeframe": "Next 3 months",
                    "actions": [
                        "Add interview-style problem solving sessions",
                        "Run project demos with faculty and peers",
                        "Use branch strengths to support placement prep",
                    ],
                }
            ],
            "final": [
                {
                    "title": "Placement Sprint",
                    "desc": f"Focus on {', '.join(roles[:2])} readiness with the strongest branch topics.",
                    "priority": "critical",
                    "timeframe": "Immediate",
                    "actions": [
                        "Practice daily interview problems from the weakest gaps",
                        "Refresh resume with branch-specific projects",
                        "Review the top ROI subjects before interviews",
                    ],
                }
            ],
        }

    return suggestion_map


def build_employability_journey(branch_rows: pd.DataFrame, branch: str, branch_score: int) -> list[dict]:
    year_labels = [
        ("Year 1", "Y1", "Foundation"),
        ("Year 2", "Y2", "Development"),
        ("Year 3", "Y3", "Acceleration"),
        ("Year 4", "Y4", "Placement Ready"),
    ]
    branch_rows = branch_rows.copy()
    if "year_of_study" not in branch_rows.columns:
        branch_rows["year_of_study"] = 0
    if "market_adaptability" not in branch_rows.columns:
        branch_rows["market_adaptability"] = 0
    branch_rows["year_of_study"] = branch_rows["year_of_study"].fillna(0).astype(int)
    year_scores = {}
    for year in range(1, 5):
        year_slice = branch_rows.loc[branch_rows["year_of_study"] == year, "market_adaptability"].dropna().astype(float)
        year_scores[year] = int(round(year_slice.mean())) if not year_slice.empty else None
    known_scores = [v for v in year_scores.values() if v is not None]
    base = known_scores[0] if known_scores else max(30, branch_score - 24)
    step = max(4, int((branch_score - base) / 3)) if branch_score > base else 6
    journey = []
    for i, (year, short, label) in enumerate(year_labels, start=1):
        score = year_scores[i] if year_scores[i] is not None else min(100, base + (i - 1) * step)
        focus = f"{branch} · {label} focus driven by real branch averages."
        activities = [
            f"Improve the weakest branch topic for {branch}.",
            "Track platform engagement and project quality.",
            "Reassess employability metrics each semester.",
        ]
        journey.append({
            "year": year,
            "shortLabel": short,
            "label": label,
            "focus": focus,
            "activities": activities,
            "score": int(score),
        })
    return journey


def build_employability_scores(branch_entry: dict, branch_rois: list[dict], dsa_topics: list[dict], tech_subjects: list[dict]) -> list[dict]:
    market_alignment = branch_entry.get("marketAlignment", 0)
    avg_leetcode = branch_entry.get("avgLeetCodeScore", 0)
    avg_github = branch_entry.get("avgGitHubScore", 0)
    avg_cf = branch_entry.get("avgCodeforcesRating", 0)
    avg_dsa = int(round(np.mean([t.get("completion", 0) for t in dsa_topics])) if dsa_topics else 0)
    avg_tech = int(round(np.mean([t.get("avgMarks", 0) for t in tech_subjects])) if tech_subjects else 0)
    avg_roi = int(round(np.mean([r.get("roiScore", 0) for r in branch_rois])) if branch_rois else 0)

    return [
        {"parameter": "Technical Skills", "score": min(100, int(round((avg_tech + avg_dsa) / 2)))},
        {"parameter": "Aptitude", "score": min(100, int(round((market_alignment + avg_roi) / 2)))},
        {"parameter": "Communication", "score": min(100, int(round(50 + market_alignment * 0.25)))},
        {"parameter": "Problem Solving", "score": min(100, int(round((avg_dsa + avg_roi) / 2)))},
        {"parameter": "Domain Knowledge", "score": min(100, int(round(avg_tech)))},
        {"parameter": "Practical Impl.", "score": min(100, int(round((avg_github + avg_tech) / 2)))},
        {"parameter": "Interview Readiness", "score": min(100, int(round((avg_leetcode / 20) * 0.6 + market_alignment * 0.4)))},
        {"parameter": "Teamwork & Leadership", "score": min(100, int(round(45 + market_alignment * 0.3)))},
    ]


def build_branch_wise_distribution(df: pd.DataFrame, branches: list[str]) -> list[dict]:
    bins = [
        ("≤40", 0, 40),
        ("41–50", 41, 50),
        ("51–60", 51, 60),
        ("61–70", 61, 70),
        ("71–80", 71, 80),
        ("81–90", 81, 90),
        ("91–100", 91, 100),
    ]
    rows = []
    for label, mn, mx in bins:
        entry = {"range": label}
        for branch in branches:
            branch_scores = df[df["branch"] == branch]["market_adaptability"].dropna().astype(float)
            if branch_scores.empty:
                entry[branch] = 0
                continue
            pct = round(((branch_scores >= mn) & (branch_scores <= mx)).mean() * 100)
            entry[branch] = int(pct)
        rows.append(entry)
    return rows


def build_multi_level_gap_data(students_data: list[dict], branch_insights: list[dict]) -> dict:
    student_rows = []
    for row in students_data:
        gaps = sorted(
            [
                (g.get("skill", "Skill"), g.get("marketRequired", 0) - g.get("yours", 0))
                for g in (row.get("skillGaps") or [])
                if (g.get("marketRequired", 0) - g.get("yours", 0)) > 0
            ],
            key=lambda x: x[1],
            reverse=True,
        )
        if gaps:
            student_rows.append({
                "name": str(row.get("name", "Student")),
                "gaps": [gap[0] for gap in gaps[:3]],
            })
    if not student_rows:
        student_rows = [{"name": "No student gap data", "gaps": []}]

    class_rows = []
    class_groups: dict[tuple[str, int], list[dict]] = {}
    for row in students_data:
        branch = str(row.get("branch", ""))
        year = int(row.get("yearOfStudy", 0) or 0)
        if branch and year > 0:
            class_groups.setdefault((branch, year), []).append(row)

    if class_groups:
        for (branch, year), group in class_groups.items():
            avg_gaps = []
            for row in group:
                for g in row.get("skillGaps") or []:
                    delta = g.get("marketRequired", 0) - g.get("yours", 0)
                    if delta > 0:
                        avg_gaps.append((g.get("skill", "Skill"), delta))
            avg_gaps = sorted(avg_gaps, key=lambda x: x[1], reverse=True)
            if avg_gaps:
                class_rows.append({
                    "name": f"{int(year)} Year · {branch}",
                    "gaps": [g[0] for g in avg_gaps[:2]],
                })
    if not class_rows:
        class_rows = [{"name": "Class-level data pending", "gaps": []}]

    department_rows = [
        {
            "name": item["branch"],
            "gaps": [gap for gap in item.get("gaps", [])[:2]],
        }
        for item in branch_insights
    ]
    return {
        "student": student_rows[:4],
        "class": class_rows[:3],
        "department": department_rows[:4] or [{"name": "Department", "gaps": []}],
    }


def build_mock_attendance_by_branch() -> dict[str, list[dict]]:
    return {}


def compute_roi(df: pd.DataFrame, subject_cols: list[str], threshold: int = ROI_THRESHOLD) -> pd.DataFrame:
    results = []
    for subj in subject_cols:
        values = df[subj].dropna().astype(float) if subj in df.columns else pd.Series(dtype=float)
        n_students = len(values)

        if n_students == 0:
            results.append({
                "subject": subj,
                "n_students": 0,
                "avg_score": 0.0,
                "gap_to_threshold": 0.0,
                "pass_prob": 0.0,
                "cost_per_student": 0.0,
                "roi_efficiency": 0.0,
                "expected_gain": 0,
            })
            continue

        avg_score = round(float(values.mean()), 1)
        gap_to_threshold = round(threshold - avg_score, 1)
        pass_prob = round(min(1.0, max(0.05, avg_score / threshold)), 2)
        cost_per_student = round(max(0.5, threshold / max(avg_score, 1.0)), 2)
        roi_efficiency = round(pass_prob / cost_per_student, 1)
        expected_gain = round(n_students * pass_prob)

        results.append({
            "subject": subj,
            "n_students": n_students,
            "avg_score": avg_score,
            "gap_to_threshold": gap_to_threshold,
            "pass_prob": pass_prob,
            "cost_per_student": cost_per_student,
            "roi_efficiency": roi_efficiency,
            "expected_gain": expected_gain,
        })

    roi_df = pd.DataFrame(results)
    if roi_df.empty:
        return roi_df
    roi_df = roi_df.sort_values("roi_efficiency", ascending=False).reset_index(drop=True)
    roi_df["rank"] = range(1, len(roi_df) + 1)
    return roi_df


def build_roi_data(roi_df: pd.DataFrame, threshold: int = ROI_THRESHOLD) -> list[dict]:
    if roi_df.empty:
        return []

    roi_data = []
    for _, row in roi_df.iterrows():
        roi_data.append({
            "subject": row["subject"],
            "roiScore": int(round(float(row["avg_score"]))),
            "marketDemand": threshold,
            "studentProficiency": int(round(float(row["avg_score"]))),
            "nStudents": int(row["n_students"]),
            "avgScore": float(row["avg_score"]),
            "gapToThreshold": float(row["gap_to_threshold"]),
            "passProb": float(row["pass_prob"]),
            "costPerStudent": float(row["cost_per_student"]),
            "expectedGain": int(row["expected_gain"]),
            "rank": int(row["rank"]),
        })
    return roi_data


def run():
    if not os.path.exists(CONSOLIDATED_CSV):
        print(f"File not found: {CONSOLIDATED_CSV}")
        return

    df = pd.read_csv(CONSOLIDATED_CSV)
    print(f"Read {len(df)} student(s) from consolidated_stats.csv")

    known_cols = set(df.columns)
    df["branch"] = df["branch"].apply(normalize_branch)
    if "market_adaptability" not in df.columns:
        df["market_adaptability"] = df.apply(compute_market_adaptability, axis=1)

    unique_branches = df["branch"].unique()
    print(f"Branches found: {list(unique_branches)}")
    master_dsa_topics = load_master_dsa_topics()
    print(f"Loaded {len(master_dsa_topics)} DSA master topic(s) from dsa_list.py")

    branches_data = {}
    students_data = []
    total_github = total_leetcode = total_codeforces = 0
    platform_count_github = platform_count_leetcode = platform_count_codeforces = 0

    for _, row in df.iterrows():
        branch = row["branch"]
        if branch not in branches_data:
            branches_data[branch] = {
                "students": 0,
                "github_repos": [],
                "leetcode_ratings": [],
                "codeforces_ratings": [],
                "dsa_scores": [],
                "ml_scores": [],
                "dbms_scores": [],
            }
        bd = branches_data[branch]
        bd["students"] += 1
        repo_count = safe_float(row.get("github_total_public_repos", 0))
        if repo_count > 0:
            bd["github_repos"].append(repo_count)
        lc_rating = safe_float(row.get("leetcode_contest_rating", 0))
        if lc_rating > 0:
            bd["leetcode_ratings"].append(lc_rating)
            total_leetcode += lc_rating
            platform_count_leetcode += 1
        cf_rating = safe_float(row.get("codeforces_contest_rating", 0))
        if cf_rating > 0:
            bd["codeforces_ratings"].append(cf_rating)
            total_codeforces += cf_rating
            platform_count_codeforces += 1
        if repo_count > 0:
            total_github += repo_count
            platform_count_github += 1
        bd["dsa_scores"].append(safe_float(row.get("dsa_score", 0)))
        bd["ml_scores"].append(safe_float(row.get("ml_score", 0)))
        bd["dbms_scores"].append(safe_float(row.get("dbms_score", 0)))

        # --- Student Profile ---
        github_score = compute_github_score(row)
        github_score_val = github_score if github_score > 0 else (
            safe_int(row.get("github_total_public_repos", 0)) * 5
        )
        subject_marks = detect_subject_marks(row, known_cols)
        if not subject_marks:
            dsa = safe_float(row.get("dsa_score", 0))
            ml = safe_float(row.get("ml_score", 0))
            dbms = safe_float(row.get("dbms_score", 0))
            if dsa > 0:
                subject_marks.append({"subject": "Data Structures & Algorithms", "marks": int(dsa), "passMark": 40})
            if ml > 0:
                subject_marks.append({"subject": "Machine Learning", "marks": int(ml), "passMark": 40})
            if dbms > 0:
                subject_marks.append({"subject": "Database Management", "marks": int(dbms), "passMark": 40})

        profile = {
            "enrollmentNo": str(row.get("roll_no", "")),
            "name": str(row.get("student_name", "")),
            "branch": branch,
            "yearOfStudy": safe_int(row.get("year_of_study", 3)),
            "semester": safe_int(row.get("semester", 5)),
            "cgpa": safe_float(row.get("cgpa", 7.0), None),
            "classRank": safe_int(row.get("class_rank", 0)),
            "totalInClass": safe_int(row.get("total_in_class", 60)),
            "marketAdaptability": safe_int(row.get("market_adaptability", compute_market_adaptability(row))),
            "leetcodeRating": safe_int(row.get("leetcode_contest_rating", 0)),
            "leetcodeSolved": safe_int(row.get("leetcode_total_solved", 0)),
            "githubScore": min(100, github_score_val),
            "codeforcesRating": safe_int(row.get("codeforces_contest_rating", 0)),
            "subjectMarks": subject_marks,
            "skillGaps": [],
        }

        ss = safe_float(row.get("dsa_score", 0))
        if ss > 0:
            profile["skillGaps"].append({
                "skill": "DSA", "yours": int(ss),
                "branchAvg": int(np.mean(bd["dsa_scores"])),
                "marketRequired": MARKET_BASELINES["DSA"],
            })
        sm = safe_float(row.get("ml_score", 0))
        if sm > 0:
            profile["skillGaps"].append({
                "skill": "Machine Learning", "yours": int(sm),
                "branchAvg": int(np.mean(bd["ml_scores"])),
                "marketRequired": MARKET_BASELINES["ML"],
            })
        sdb = safe_float(row.get("dbms_score", 0))
        if sdb > 0:
            profile["skillGaps"].append({
                "skill": "DBMS", "yours": int(sdb),
                "branchAvg": int(np.mean(bd["dbms_scores"])),
                "marketRequired": MARKET_BASELINES["DBMS"],
            })

        students_data.append(profile)

    # --- Branch Data ---
    branch_data_out = []
    roi_data_by_branch = {}
    roi_reports_by_branch = {}
    for branch, bd in branches_data.items():
        avg_github_repos = np.mean(bd["github_repos"]) if bd["github_repos"] else 0
        avg_github_score = min(100, int(avg_github_repos * 3.5 + 10))
        avg_lc = int(np.mean(bd["leetcode_ratings"])) if bd["leetcode_ratings"] else 0
        avg_cf = int(np.mean(bd["codeforces_ratings"])) if bd["codeforces_ratings"] else 0
        avg_dsa = np.mean(bd["dsa_scores"])
        avg_ml = np.mean(bd["ml_scores"])
        market_alignment = min(100, int((avg_dsa + avg_ml) / 2))

        branch_data_out.append({
            "branch": branch,
            "students": bd["students"],
            "avgGitHubScore": avg_github_score,
            "avgLeetCodeScore": avg_lc,
            "avgCodeforcesRating": avg_cf,
            "marketAlignment": market_alignment,
        })

        branch_rows = df[df["branch"] == branch]
        roi_subject_cols = detect_roi_subject_cols(branch_rows)
        branch_roi_df = compute_roi(branch_rows, roi_subject_cols) if roi_subject_cols else pd.DataFrame()
        roi_reports_by_branch[branch] = branch_roi_df.to_dict(orient="records") if not branch_roi_df.empty else []
        roi_data_by_branch[branch] = build_roi_data(branch_roi_df) if not branch_roi_df.empty else []

    # --- Technical Subjects per Branch ---
    technical_subjects = {}
    for branch in unique_branches:
        branch_rows = df[df["branch"] == branch]
        subject_scores = []
        for col in known_cols:
            if col.endswith("_marks"):
                raw_name = col.replace("_marks", "").replace("_", " ").title()
                values = branch_rows[col].dropna()
                if not values.empty:
                    avg_mark = int(np.mean(values.astype(float)))
                    subject_scores.append({
                        "subject": raw_name,
                        "avgMarks": avg_mark,
                        "marketDemand": 80,
                    })
        if not subject_scores:
            dsa_avg = int(np.mean(branch_rows["dsa_score"].dropna().astype(float))) if "dsa_score" in branch_rows else 0
            ml_avg = int(np.mean(branch_rows["ml_score"].dropna().astype(float))) if "ml_score" in branch_rows else 0
            dbms_avg = int(np.mean(branch_rows["dbms_score"].dropna().astype(float))) if "dbms_score" in branch_rows else 0
            if dsa_avg > 0:
                subject_scores.append({"subject": "Data Structures & Algorithms", "avgMarks": dsa_avg, "marketDemand": 90})
            if ml_avg > 0:
                subject_scores.append({"subject": "Machine Learning", "avgMarks": ml_avg, "marketDemand": 95})
            if dbms_avg > 0:
                subject_scores.append({"subject": "Database Management", "avgMarks": dbms_avg, "marketDemand": 85})
        technical_subjects[branch] = subject_scores

    dsa_topic_completion = build_dsa_topic_completion(df, list(unique_branches), master_dsa_topics)
    dsa_level_distribution = build_dsa_level_distribution(df, list(unique_branches), master_dsa_topics)
    branch_insights = build_branch_insights(branch_data_out, technical_subjects, dsa_topic_completion)
    branch_time_suggestions = build_branch_time_suggestions(branch_insights, branch_data_out)
    employability_journey_by_branch = {
        branch: build_employability_journey(df[df["branch"] == branch], branch, next((b["marketAlignment"] for b in branch_data_out if b["branch"] == branch), 0))
        for branch in unique_branches
    }
    employability_scores_by_branch = {
        branch: build_employability_scores(
            next((b for b in branch_data_out if b["branch"] == branch), {"marketAlignment": 0}),
            roi_data_by_branch.get(branch, []),
            dsa_topic_completion.get(branch, []),
            technical_subjects.get(branch, []),
        )
        for branch in unique_branches
    }
    branch_wise_distribution = build_branch_wise_distribution(df, list(unique_branches))
    multi_level_gap_data = build_multi_level_gap_data(students_data, branch_insights)
    mock_attendance_by_branch = build_mock_attendance_by_branch()

    # --- Overall Stats ---
    overall_stats = {
        "totalStudents": len(df),
        "platformEngagement": {
            "github": int(platform_count_github / len(df) * 100) if len(df) > 0 else 0,
            "leetcode": int(platform_count_leetcode / len(df) * 100) if len(df) > 0 else 0,
            "codeforces": int(platform_count_codeforces / len(df) * 100) if len(df) > 0 else 0,
        },
        "averageMarketAlignment": int(np.mean([b["marketAlignment"] for b in branch_data_out])),
        "placementReadiness": int(np.mean([s["marketAdaptability"] for s in students_data])),
    }

    frontend_data = {
        "branchData": branch_data_out,
        "studentProfiles": students_data,
        "branchInsights": branch_insights,
        "branchTimeSuggestions": branch_time_suggestions,
        "technicalSubjectsByBranch": technical_subjects,
        "dsaTopicCompletionByBranch": dsa_topic_completion,
        "dsaLevelDistribution": dsa_level_distribution,
        "dsaMasterTopics": master_dsa_topics,
        "employabilityJourneyByBranch": employability_journey_by_branch,
        "employabilityScoresByBranch": employability_scores_by_branch,
        "multiLevelGapData": multi_level_gap_data,
        "branchWiseDistribution": branch_wise_distribution,
        "mockAttendanceByBranch": mock_attendance_by_branch,
        "roiDataByBranch": roi_data_by_branch,
        "roiReportsByBranch": roi_reports_by_branch,
        "overallStats": overall_stats,
        "baselineRequirements": {
            "github": {"minRepositories": 5, "minContributions": 100, "minStars": 10,
                       "description": "Minimum GitHub activity expected for market readiness"},
            "leetcode": {"minProblems": 150, "minRating": 1400, "minContests": 10,
                         "description": "LeetCode benchmarks aligned with hiring standards"},
            "codeforces": {"minRating": 1200, "minContests": 15,
                           "description": "Codeforces competitive programming baseline"},
        },
    }

    os.makedirs(os.path.dirname(OUTPUT_JSON), exist_ok=True)
    with open(OUTPUT_JSON, "w") as f:
        json.dump(frontend_data, f, indent=2)
    print(f"Frontend data written to: {OUTPUT_JSON} ({os.path.getsize(OUTPUT_JSON) / 1024:.0f} KB)")
    print(f"  • {len(branch_data_out)} branch(es)")
    print(f"  • {len(students_data)} student profile(s)")


if __name__ == "__main__":
    run()
