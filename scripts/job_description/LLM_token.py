import os
import asyncio
from collections import Counter
import pandas as pd
from groq import Groq

# File Paths
INPUT_CSV = "../../outputs/final_student_matches.csv"
OUTPUT_BRANCH_REPORT = "../../outputs/hod_branch_insights.csv"

# Initialize Groq Client
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

def calculate_branch_metrics(df_branch):
    """
    Performs pure deterministic math and text aggregations 
    on a specific branch cohort to eliminate LLM hallucinations.
    """
    total_students = len(df_branch)
    if total_students == 0:
        return {}

    # --- Metric 1: Top Job Deployments (Highest average vector match) ---
    job_groups = df_branch.groupby('primary_market_fit')['market_match_percentage'].mean()
    top_jobs = job_groups.sort_values(ascending=False).head(3).to_dict()
    top_jobs_str = ", ".join([f"{job} ({round(score, 1)}%)" for job, score in top_jobs.items()])

    # --- Metric 2: Curriculum Deficit (Most frequent missing skills) ---
    all_missing_skills = []
    # Assumes a 'missing_skills' column exists as a comma-separated string from Set Math
    if 'missing_skills' in df_branch.columns:
        for skills_str in df_branch['missing_skills'].dropna():
            skills_list = [s.strip().lower() for s in str(skills_str).split(',') if s.strip()]
            all_missing_skills.extend(skills_list)
    
    skill_counts = Counter(all_missing_skills)
    top_missing = [skill.title() for skill, count in skill_counts.most_common(3)]
    missing_skills_str = ", ".join(top_missing) if top_missing else "None detected"

    # --- Metric 3: At-Risk Radar (Percentage of students matching < 50%) ---
    at_risk_count = len(df_branch[df_branch['market_match_percentage'] < 50.0])
    at_risk_percentage = round((at_risk_count / total_students) * 100, 1)

    return {
        "total_students": total_students,
        "top_jobs": top_jobs_str,
        "missing_skills": missing_skills_str,
        "at_risk_percentage": at_risk_percentage
    }

def generate_macro_directive(branch_name, metrics):
    """
    Passes the mathematically sound aggregations to the LLM.
    The LLM acts strictly as an editor/formatter, not a calculator.
    """
    system_prompt = """
    You are a Strategic Academic Advisor reviewing aggregate university analytics.
    You will be given processing metrics for an entire student engineering branch.
    Write exactly ONE authoritative, high-impact policy directive for the Head of Department.
    
    CRITICAL RULES:
    1. Address the curriculum gaps and the at-risk percentage explicitly.
    2. Suggest concrete academic actions (e.g., bootcamps, syllabus updates, placement drives).
    3. Use purely professional, executive prose. No introductory remarks, no bullet points.
    4. Do NOT use markdown bolding (**), quotes, or bulleted lists in your final sentence.
    """

    user_data = f"""
    Branch Department: {branch_name}
    Total Cohort Size: {metrics['total_students']} students
    Top 3 Matched Market Sectors: {metrics['top_jobs']}
    Top 3 Mass Curriculum Deficits: {metrics['missing_skills']}
    Cohort At-Risk Rate (<50% match): {metrics['at_risk_percentage']}%
    """

    try:
        response = client.chat.completions.create(
            model="llama3-8b-8192",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_data}
            ],
            temperature=0.0,  # Zero variance strategy ensures strict grounding
            max_tokens=80
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"Policy Alert: Review curriculum alignment for {branch_name}. Immediate attention required on: {metrics['missing_skills']}."

async def run_macro_pipeline():
    if not os.path.exists(INPUT_CSV):
        print(f"❌ Error: {INPUT_CSV} not found. Please verify previous pipeline steps.")
        return

    print(f"📊 Loading dataset from {INPUT_CSV}...")
    df = pd.read_csv(INPUT_CSV)

    # Standardizing branch columns to prevent fragmentation
    df['branch'] = df['branch'].fillna('Unassigned').str.strip()
    unique_branches = df['branch'].unique()

    branch_reports = []

    print(f"🌀 Grouping student records across {len(unique_branches)} distinct academic branches...")
    for branch in unique_branches:
        df_branch = df[df['branch'] == branch]
        
        # Calculate standard mathematical aggregates
        metrics = calculate_branch_metrics(df_branch)
        if not metrics:
            continue
            
        print(f" └─ Processing insights for department: '{branch}'...")
        
        # Generate the strategic statement via LLM
        directive = generate_macro_directive(branch, metrics)
        
        # Save structural summary data alongside the AI directive
        branch_reports.append({
            "Branch": branch,
            "Batch Size": metrics['total_students'],
            "Top Market Alignments": metrics['top_jobs'],
            "Critical Skill Gaps": metrics['missing_skills'],
            "At-Risk Percentage": metrics['at_risk_percentage'],
            "HOD AI Policy Directive": directive
        })
        
        # Safe pace delay for API endpoint stability
        await asyncio.sleep(1)

    # Save to disk for frontend UI ingestion
    summary_df = pd.DataFrame(branch_reports)
    summary_df.to_csv(OUTPUT_BRANCH_REPORT, index=False)
    print(f"\n✅ Macro metrics processing complete. Output saved to: {OUTPUT_BRANCH_REPORT}")

if __name__ == "__main__":
    asyncio.run(run_macro_pipeline())