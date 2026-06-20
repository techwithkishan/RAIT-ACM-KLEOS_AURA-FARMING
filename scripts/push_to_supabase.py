import os
import json
import sys
from supabase import create_client, Client

ROOT = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DATA = os.path.join(ROOT, "..", "outputs", "frontend_data.json")

SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_KEY", "")


def get_supabase() -> Client | None:
    if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
        print("  [push_to_supabase] SUPABASE_URL or SUPABASE_SERVICE_KEY not set — skipping")
        return None
    return create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)


def push_branch_metrics(supabase: Client, branch_data: list[dict]):
    records = [
        {
            "branch_name": b["branch"],
            "students_count": b["students"],
            "market_alignment": b.get("marketAlignment", 0),
        }
        for b in branch_data
    ]
    if records:
        supabase.table("branch_metrics").upsert(records, on_conflict="branch_name").execute()
        print(f"  [push_to_supabase] Upserted {len(records)} branch_metrics")


def push_technical_subjects(supabase: Client, subjects: dict[str, list[dict]]):
    records = []
    for branch, items in subjects.items():
        for item in items:
            records.append({
                "branch_name": branch,
                "subject_name": item["subject"],
                "avg_marks": item.get("avgMarks", 0),
                "below_avg_students": item.get("belowAverageStudents", 0),
            })
    if records:
        supabase.table("technical_subjects").upsert(
            records, on_conflict="branch_name,subject_name"
        ).execute()
        print(f"  [push_to_supabase] Upserted {len(records)} technical_subjects")


def push_dsa_completion(supabase: Client, dsa_data: dict[str, list[dict]]):
    records = []
    for branch, topics in dsa_data.items():
        for topic in topics:
            records.append({
                "branch_name": branch,
                "topic_name": topic["topic"],
                "completion_percentage": topic["completion"],
            })
    if records:
        supabase.table("dsa_completion").upsert(
            records, on_conflict="branch_name,topic_name"
        ).execute()
        print(f"  [push_to_supabase] Upserted {len(records)} dsa_completion")


def push_roi_skills(supabase: Client, roi_data: dict[str, list[dict]]):
    records = []
    for branch, skills in roi_data.items():
        for skill in skills:
            records.append({
                "branch_name": branch,
                "skill_name": skill.get("subject", ""),
                "student_proficiency": skill.get("studentProficiency", 0),
                "market_demand": skill.get("marketDemand", 0),
            })
    if records:
        supabase.table("roi_skills").upsert(
            records, on_conflict="branch_name,skill_name"
        ).execute()
        print(f"  [push_to_supabase] Upserted {len(records)} roi_skills")


def push_student_directory(supabase: Client, students: list[dict]):
    records = []
    for s in students:
        records.append({
            "roll_no": s.get("enrollmentNo", ""),
            "student_name": s.get("name", ""),
            "branch": s.get("branch", ""),
            "github_url": s.get("github_url", ""),
            "leetcode_url": s.get("leetcode_url", ""),
            "codeforces_url": s.get("codeforces_url", ""),
        })
    if records:
        supabase.table("student_directory").upsert(
            records, on_conflict="roll_no"
        ).execute()
        print(f"  [push_to_supabase] Upserted {len(records)} student_directory")


def main():
    if not os.path.exists(FRONTEND_DATA):
        print("  [push_to_supabase] frontend_data.json not found — skipping")
        return

    supabase = get_supabase()
    if not supabase:
        return

    with open(FRONTEND_DATA, "r", encoding="utf-8") as f:
        data = json.load(f)

    if "branchData" in data:
        push_branch_metrics(supabase, data["branchData"])
    if "technicalSubjectsByBranch" in data:
        push_technical_subjects(supabase, data["technicalSubjectsByBranch"])
    if "dsaTopicCompletionByBranch" in data:
        push_dsa_completion(supabase, data["dsaTopicCompletionByBranch"])
    if "roiDataByBranch" in data:
        push_roi_skills(supabase, data["roiDataByBranch"])
    if "studentProfiles" in data:
        push_student_directory(supabase, data["studentProfiles"])

    print("  [push_to_supabase] Done")


if __name__ == "__main__":
    main()
