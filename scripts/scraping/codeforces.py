import re
import time
import requests
import pandas as pd

CSV_PATH = "../../data/student_data.csv"
PREFIX = "codeforces_"

def extract_handle(url):
    match = re.search(r"codeforces\.com/profile/([^/?#]+)", url)
    return match.group(1) if match else None

def fetch_user_data(handle):
    info_url = f"https://codeforces.com/api/user.info?handles={handle}"
    try:
        info_resp = requests.get(info_url, timeout=15).json()
        if info_resp["status"] != "OK":
            print(f"Error fetching info for {handle}: {info_resp.get('comment')}")
            return None
        user_info = info_resp["result"][0]
    except Exception as e:
        print(f"Failed to connect for handle {handle}: {e}")
        return None

    status_url = f"https://codeforces.com/api/user.status?handle={handle}"
    try:
        status_resp = requests.get(status_url, timeout=15).json()
        submissions = status_resp["result"] if status_resp["status"] == "OK" else []
    except Exception as e:
        submissions = []

    total_attempts = len(submissions)
    accepted_attempts = 0
    unique_solved_problems = set()
    lang_counts = {}
    tags_counts = {}
    easy_solved = 0
    medium_solved = 0
    hard_solved = 0

    for sub in submissions:
        verdict = sub.get("verdict")
        raw_lang = sub.get("programmingLanguage", "Unknown")
        problem = sub.get("problem", {})
        problem_id = f"{problem.get('contestId')}{problem.get('index')}"

        if verdict == "OK":
            accepted_attempts += 1
            if 'C++' in raw_lang:
                clean_lang = 'C++'
            elif 'Python' in raw_lang or 'PyPy' in raw_lang:
                clean_lang = 'Python'
            elif 'Java' in raw_lang:
                clean_lang = 'Java'
            elif 'Kotlin' in raw_lang:
                clean_lang = 'Kotlin'
            elif 'MySQL' in raw_lang or 'PostgreSQL' in raw_lang:
                clean_lang = 'MySQL'
            else:
                clean_lang = 'Other'
            lang_counts[clean_lang] = lang_counts.get(clean_lang, 0) + 1

            if problem_id not in unique_solved_problems:
                unique_solved_problems.add(problem_id)
                prob_rating = problem.get("rating")
                if prob_rating:
                    if 800 <= prob_rating <= 1200:
                        easy_solved += 1
                    elif 1300 <= prob_rating <= 1800:
                        medium_solved += 1
                    elif prob_rating >= 1900:
                        hard_solved += 1
                for tag in problem.get("tags", []):
                    tags_counts[tag] = tags_counts.get(tag, 0) + 1

    fundamental_tags = {"math", "implementation", "brute force", "greedy", "constructive algorithms"}
    intermediate_tags = {"dp", "binary search", "dfs and similar", "two pointers", "data structures", "sortings", "graphs"}
    advanced_tags = {"fft", "string suffix structures", "matrices", "flows", "geometry", "games"}

    skill_fundamental = sum(tags_counts.get(t, 0) for t in fundamental_tags)
    skill_intermediate = sum(tags_counts.get(t, 0) for t in intermediate_tags)
    skill_advanced = sum(tags_counts.get(t, 0) for t in advanced_tags)

    primary_lang = max(lang_counts, key=lang_counts.get) if lang_counts else "None"
    acceptance_rate = (accepted_attempts / total_attempts * 100) if total_attempts > 0 else 0.0

    row = {
        f'{PREFIX}username': user_info.get('handle'),
        f'{PREFIX}profile_url': f"https://codeforces.com/profile/{user_info.get('handle')}",
        f'{PREFIX}primary_language': primary_lang,
        f'{PREFIX}contest_rating': user_info.get('rating', 0),
        f'{PREFIX}global_ranking': user_info.get('rank', 'Unrated'),
        f'{PREFIX}total_solved': len(unique_solved_problems),
        f'{PREFIX}easy_solved': easy_solved,
        f'{PREFIX}medium_solved': medium_solved,
        f'{PREFIX}hard_solved': hard_solved,
        f'{PREFIX}acceptance_rate_pct': round(acceptance_rate, 2),
        f'{PREFIX}lang_python3': lang_counts.get('Python', 0),
        f'{PREFIX}lang_cpp': lang_counts.get('C++', 0),
        f'{PREFIX}lang_java': lang_counts.get('Java', 0),
        f'{PREFIX}lang_mysql': lang_counts.get('MySQL', 0),
        f'{PREFIX}skill_fundamental_total': skill_fundamental,
        f'{PREFIX}skill_intermediate_total': skill_intermediate,
        f'{PREFIX}skill_advanced_total': skill_advanced
    }
    return row

def row_needs_scrape(row, prefixed_fields):
    for col in prefixed_fields:
        if col not in row.index:
            return True
        value = row.get(col)
        if pd.isna(value) or str(value).strip() == "":
            return True
    return False


def process_student_list(urls):
    rows = []
    for url in urls:
        handle = extract_handle(url)
        if not handle:
            print(f"Skipping invalid URL: {url}")
            continue
        print(f"Processing handle: {handle}...")
        user_row = fetch_user_data(handle)
        if user_row:
            rows.append(user_row)
        time.sleep(0.25)
    return pd.DataFrame(rows) if rows else pd.DataFrame()

def main():
    df = pd.read_csv(CSV_PATH)

    fields = [
        'username', 'profile_url', 'primary_language', 'contest_rating',
        'global_ranking', 'total_solved', 'easy_solved', 'medium_solved',
        'hard_solved', 'acceptance_rate_pct', 'lang_python3', 'lang_cpp',
        'lang_java', 'lang_mysql', 'skill_fundamental_total',
        'skill_intermediate_total', 'skill_advanced_total'
    ]
    prefixed_fields = [f"{PREFIX}{f}" for f in fields]
    for col in prefixed_fields:
        if col not in df.columns:
            df[col] = None

    needs_scrape = df.apply(lambda row: row_needs_scrape(row, prefixed_fields), axis=1)
    todo = df[needs_scrape].copy()

    if todo.empty:
        print("All students already have Codeforces data. Nothing to scrape.")
        return

    urls = [row["codeforces_url"] for _, row in todo.iterrows()
            if not pd.isna(row.get("codeforces_url")) and row["codeforces_url"]]
    if not urls:
        print("No Codeforces URLs to scrape.")
        return

    print(f"Students needing Codeforces scrape: {len(urls)}")
    result_df = process_student_list(urls)

    if result_df.empty:
        print("No new Codeforces data scraped.")
        return

    for col in result_df.columns:
        if col not in df.columns:
            df[col] = None

    result_idx = 0
    for orig_idx in todo.index:
        url = df.at[orig_idx, "codeforces_url"]
        if pd.isna(url) or not url:
            continue
        if result_idx < len(result_df):
            for col in result_df.columns:
                df.at[orig_idx, col] = result_df.iloc[result_idx][col]
            result_idx += 1

    df.to_csv(CSV_PATH, index=False)
    print(f"\nDone. Updated {CSV_PATH} with Codeforces data.")

if __name__ == "__main__":
    main()
