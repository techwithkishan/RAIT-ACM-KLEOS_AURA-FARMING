"""
Main Pipeline: Merges uploaded files with existing student data,
then runs the scraper pipeline only for new/incomplete rows.

Usage:
    python main_pipeline.py students.csv scores.xlsx ...
    python main_pipeline.py ./uploads/
    python main_pipeline.py --watch ./uploads/
    python main_pipeline.py --watch ./uploads/ --interval 60
"""

import os
import json
import subprocess
import sys
import time
import pandas as pd

ROOT = os.path.dirname(os.path.abspath(__file__))
STUDENT_CSV = os.path.join(ROOT, "..", "data", "student_data.csv")
SCRAPING_DIR = os.path.join(ROOT, "scraping")
JOB_DIR = os.path.join(ROOT, "job_description")
WATCH_LOG = os.path.join(ROOT, ".watch_log.json")
UPLOAD_CONVERTED_DIR = os.path.join(ROOT, "..", "data", "uploads", "_converted")

os.makedirs(os.path.join(ROOT, "..", "data"), exist_ok=True)
os.makedirs(os.path.join(ROOT, "..", "outputs"), exist_ok=True)
os.makedirs(os.path.join(ROOT, "..", "models", "market_baselines"), exist_ok=True)
os.makedirs(os.path.join(ROOT, "..", "frontend"), exist_ok=True)
os.makedirs(UPLOAD_CONVERTED_DIR, exist_ok=True)


def read_file(path):
    ext = os.path.splitext(path)[1].lower()
    try:
        if ext == '.csv':
            return pd.read_csv(path)
        elif ext in ('.xlsx', '.xls'):
            return pd.read_excel(path)
    except Exception as e:
        print(f"  Error reading {path}: {e}")
    return None


def materialize_csv_inputs(paths):
    prepared_paths = []
    for path in paths:
        ext = os.path.splitext(path)[1].lower()
        if ext in (".xlsx", ".xls"):
            csv_name = f"{os.path.splitext(os.path.basename(path))[0]}.csv"
            csv_path = os.path.join(UPLOAD_CONVERTED_DIR, csv_name)
            try:
                df = pd.read_excel(path)
                df.to_csv(csv_path, index=False)
                print(f"  Converted Excel to CSV: {path} -> {csv_path}")
                prepared_paths.append(csv_path)
            except Exception as e:
                print(f"  Error converting {path} to CSV: {e}")
            continue
        prepared_paths.append(path)
    return prepared_paths


def normalize_columns(df):
    df.columns = [str(c).strip().lower() for c in df.columns]
    roll_variants = {
        'rollno': 'roll_no', 'roll no': 'roll_no', 'roll number': 'roll_no',
        'roll_number': 'roll_no', 'roll-no': 'roll_no', 'roll': 'roll_no',
        'studentid': 'roll_no', 'student_id': 'roll_no'
    }
    for old, new in roll_variants.items():
        if old in df.columns:
            df.rename(columns={old: new}, inplace=True)
            break
    url_variants = {
        'github': 'github_url', 'github link': 'github_url', 'github profile': 'github_url',
        'leetcode': 'leetcode_url', 'leetcode link': 'leetcode_url', 'leetcode profile': 'leetcode_url',
        'codeforces': 'codeforces_url', 'codeforces link': 'codeforces_url', 'codeforces profile': 'codeforces_url',
        'cf': 'codeforces_url', 'cf profile': 'codeforces_url'
    }
    for old, new in url_variants.items():
        if old in df.columns:
            df.rename(columns={old: new}, inplace=True)
    academic_variants = {
        'enrollment_no': 'roll_no', 'enrollment number': 'roll_no', 'enrollment': 'roll_no',
        'name': 'student_name', 'full name': 'student_name', 'studentname': 'student_name',
        'branch': 'branch', 'department': 'branch', 'dept': 'branch', 'stream': 'branch',
        'cgpa': 'cgpa', 'gpa': 'cgpa', 'sgpa': 'cgpa',
        'year': 'year_of_study', 'yearofstudy': 'year_of_study', 'y_o_s': 'year_of_study', 'current year': 'year_of_study',
        'sem': 'semester', 'current semester': 'semester', 'semester': 'semester',
        'rank': 'class_rank', 'classrank': 'class_rank', 'class rank': 'class_rank',
        'total_students': 'total_in_class', 'class_size': 'total_in_class', 'totalstudents': 'total_in_class',
    }
    for old, new in academic_variants.items():
        if old in df.columns and old != new:
            df.rename(columns={old: new}, inplace=True)
    return df


def collect_paths(args):
    paths = []
    for arg in args:
        if os.path.isfile(arg):
            paths.append(arg)
        elif os.path.isdir(arg):
            for f in sorted(os.listdir(arg)):
                if f.endswith(('.csv', '.xlsx', '.xls')):
                    paths.append(os.path.join(arg, f))
    return paths


def load_new_data(paths):
    dfs = []
    for path in paths:
        if not os.path.exists(path):
            print(f"  Skipping (not found): {path}")
            continue
        print(f"  Reading: {path}")
        df = read_file(path)
        if df is None or df.empty:
            print(f"    Skipping (empty/unreadable)")
            continue
        df = normalize_columns(df)
        if 'roll_no' not in df.columns:
            print(f"    Skipping (no roll number column)")
            continue
        dfs.append(df)

    if not dfs:
        return None

    combined = pd.concat(dfs, ignore_index=True)
    combined['roll_no'] = combined['roll_no'].astype(str)
    return combined.groupby('roll_no', as_index=False).first()


def merge_with_existing(new_data):
    if not os.path.exists(STUDENT_CSV):
        print("  No existing student_data.csv — creating fresh")
        return new_data

    existing = pd.read_csv(STUDENT_CSV)
    existing['roll_no'] = existing['roll_no'].astype(str)

    all_data = pd.concat([existing, new_data], ignore_index=True)
    merged = all_data.groupby('roll_no', as_index=False).first()

    existing_count = len(existing)
    new_students = set(merged['roll_no']) - set(existing['roll_no'])
    print(f"  Existing: {existing_count} student(s)")
    if new_students:
        print(f"  New student(s): {len(new_students)} — will be scraped")
    new_cols = [c for c in new_data.columns if c not in existing.columns and c != 'roll_no']
    if new_cols:
        print(f"  New column(s) merged: {new_cols}")
    return merged


def run_script(workdir, script_name):
    script_path = os.path.join(workdir, script_name)
    if not os.path.exists(script_path):
        print(f"  Script not found: {script_path}")
        return False
    print(f"\n  === Running: {script_name} ===")
    result = subprocess.run(
        [sys.executable, script_name],
        cwd=workdir,
        capture_output=False
    )
    return result.returncode == 0


def row_needs_scrape(df, required_cols):
    checks = []
    for col in required_cols:
        if col not in df.columns:
            checks.append(pd.Series([True] * len(df), index=df.index))
            continue
        value = df[col]
        checks.append(value.isna() | (value.astype(str).str.strip() == ""))
    return pd.concat(checks, axis=1).any(axis=1)


def needs_scrape(df, url_col, required_cols):
    if url_col not in df.columns:
        return False
    has_url = df[url_col].fillna("").astype(str).str.strip() != ""
    missing_data = row_needs_scrape(df, required_cols)
    return bool((has_url & missing_data).any())


def run_pipeline():
    df = pd.read_csv(STUDENT_CSV)

    scraper_jobs = [
        ("github.py", "github_url", [
            "github_username",
            "github_total_public_repos",
            "github_primary_language",
            "github_ranked_languages",
            "github_all_imports",
        ]),
        ("leetcode.py", "leetcode_url", [
            "leetcode_username",
            "leetcode_profile_url",
            "leetcode_primary_language",
            "leetcode_contest_rating",
            "leetcode_global_ranking",
            "leetcode_total_solved",
            "leetcode_easy_solved",
            "leetcode_medium_solved",
            "leetcode_hard_solved",
            "leetcode_acceptance_rate_pct",
            "leetcode_lang_python3",
            "leetcode_lang_cpp",
            "leetcode_lang_java",
            "leetcode_lang_mysql",
            "leetcode_skill_fundamental_total",
            "leetcode_skill_intermediate_total",
            "leetcode_skill_advanced_total",
        ]),
        ("codeforces.py", "codeforces_url", [
            "codeforces_username",
            "codeforces_profile_url",
            "codeforces_primary_language",
            "codeforces_contest_rating",
            "codeforces_global_ranking",
            "codeforces_total_solved",
            "codeforces_easy_solved",
            "codeforces_medium_solved",
            "codeforces_hard_solved",
            "codeforces_acceptance_rate_pct",
            "codeforces_lang_python3",
            "codeforces_lang_cpp",
            "codeforces_lang_java",
            "codeforces_lang_mysql",
            "codeforces_skill_fundamental_total",
            "codeforces_skill_intermediate_total",
            "codeforces_skill_advanced_total",
        ]),
    ]

    for script, url_col, required_cols in scraper_jobs:
        if needs_scrape(df, url_col, required_cols):
            run_script(SCRAPING_DIR, script)
            df = pd.read_csv(STUDENT_CSV)
        else:
            print(f"\n  Skipping {script} — no rows need scraping.")

    run_script(JOB_DIR, "student_profile.py")
    run_script(os.path.join(ROOT, "..", "scripts"), "generate_frontend_data.py")
    run_script(os.path.join(ROOT, "..", "scripts"), "push_to_supabase.py")
    final = os.path.join(ROOT, "..", "outputs", "consolidated_stats.csv")
    if os.path.exists(final):
        size = os.path.getsize(final)
        print(f"\n  {'='*50}")
        print(f"  Pipeline complete!")
        print(f"  Final: {final} ({size/1024:.0f} KB)")
        print(f"  {'='*50}")


def process_files(paths):
    print(f"\n{'='*60}")
    print(f"  Processing {len(paths)} file(s)")
    print(f"{'='*60}")

    normalized_paths = materialize_csv_inputs(paths)
    new_data = load_new_data(normalized_paths)
    if new_data is None or new_data.empty:
        print("  No valid data found in files.")
        return

    for col in ['github_url', 'leetcode_url', 'codeforces_url', 'student_name', 'branch']:
        if col not in new_data.columns:
            new_data[col] = ""

    master = merge_with_existing(new_data)

    master.to_csv(STUDENT_CSV, index=False)
    print(f"  Saved: {STUDENT_CSV}")

    run_pipeline()


def watch_directory(dir_path, interval=30):
    print(f"\n  Watching: {dir_path} (polling every {interval}s)")
    print(f"  Drop CSV/XLSX files here and they will be auto-processed.")

    processed = set()
    if os.path.exists(WATCH_LOG):
        try:
            with open(WATCH_LOG) as f:
                processed = set(json.load(f))
        except Exception:
            processed = set()

    while True:
        new_entries = []
        for f in os.listdir(dir_path):
            if not f.endswith(('.csv', '.xlsx', '.xls')):
                continue
            full = os.path.join(dir_path, f)
            mtime = os.path.getmtime(full)
            key = f"{f}_{mtime}"
            if key not in processed:
                new_entries.append(full)
                processed.add(key)

        if new_entries:
            print(f"\n  >>> Detected {len(new_entries)} new file(s) at {time.strftime('%H:%M:%S')}")
            process_files(new_entries)
            with open(WATCH_LOG, 'w') as f:
                json.dump(list(processed), f)
            print(f"\n  Watching again... (Ctrl+C to stop)")

        time.sleep(interval)


def main():
    if len(sys.argv) < 2:
        print("Usage:")
        print("  python main_pipeline.py file1.csv file2.xlsx ...")
        print("  python main_pipeline.py ./uploads/")
        print("  python main_pipeline.py --watch ./uploads/")
        print("  python main_pipeline.py --watch ./uploads/ --interval 60")
        sys.exit(1)

    if sys.argv[1] == '--watch':
        watch_dir = sys.argv[2] if len(sys.argv) > 2 else "."
        interval = 30
        for i, arg in enumerate(sys.argv):
            if arg == '--interval' and i + 1 < len(sys.argv):
                interval = int(sys.argv[i + 1])
        os.makedirs(watch_dir, exist_ok=True)
        try:
            watch_directory(watch_dir, interval)
        except KeyboardInterrupt:
            print("\n  Watch stopped.")
        sys.exit(0)

    paths = collect_paths(sys.argv[1:])
    if not paths:
        print("No valid CSV/XLSX files found.")
        sys.exit(1)

    process_files(paths)


if __name__ == "__main__":
    main()
