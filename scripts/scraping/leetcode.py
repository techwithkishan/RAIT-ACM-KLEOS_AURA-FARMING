import requests
import re
import time
import pandas as pd

CSV_PATH = "../../data/student_data.csv"
PREFIX = "leetcode_"

def fetch_leetcode_data(profile_url):
    match = re.search(r'leetcode\.com/([^/]+)', profile_url)
    if not match:
        print(f"Invalid URL: {profile_url}")
        return None
    username = match.group(1)
    endpoint = "https://leetcode.com/graphql"
    query = """
    query getUserData($username: String!) {
      matchedUser(username: $username) {
        username
        submitStats: submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
            submissions
          }
        }
        languageProblemCount {
          languageName
          problemsSolved
        }
        tagProblemCounts {
          fundamental { tagName tagSlug problemsSolved }
          intermediate { tagName tagSlug problemsSolved }
          advanced { tagName tagSlug problemsSolved }
        }
      }
      userContestRanking(username: $username) {
        rating
        globalRanking
      }
    }
    """
    try:
        response = requests.post(
            endpoint,
            json={"query": query, "variables": {"username": username}},
            headers={"Content-Type": "application/json"},
            timeout=15
        )
        if response.status_code == 200:
            return response.json()
        else:
            print(f"Error fetching {username}: HTTP {response.status_code}")
            return None
    except Exception as e:
        print(f"Request failed for {username}: {e}")
        return None

def clean_tag_column_name(tag_slug):
    return f"{PREFIX}tag_{tag_slug.replace('-', '_')}"


def row_needs_scrape(row, prefixed_fields):
    for col in prefixed_fields:
        if col not in row.index:
            return True
        value = row.get(col)
        if pd.isna(value) or str(value).strip() == "":
            return True
    return False

def process_students(urls):
    base_fields = [
        'username', 'profile_url', 'primary_language',
        'contest_rating', 'global_ranking',
        'total_solved', 'easy_solved', 'medium_solved', 'hard_solved', 'acceptance_rate_pct',
        'lang_python3', 'lang_cpp', 'lang_java', 'lang_mysql',
        'skill_fundamental_total', 'skill_intermediate_total', 'skill_advanced_total'
    ]
    prefixed_fields = [f"{PREFIX}{f}" for f in base_fields]

    discovered_tag_columns = set()
    raw_records = []

    print(f"Pass 1: Fetching data for {len(urls)} student(s)...")
    for url in urls:
        print(f"  Fetching: {url}")
        raw_json = fetch_leetcode_data(url)
        if raw_json and raw_json.get('data', {}).get('matchedUser'):
            raw_records.append((url, raw_json))
            user_data = raw_json['data']['matchedUser']
            tags_payload = user_data.get('tagProblemCounts', {}) or {}
            for tier in ['fundamental', 'intermediate', 'advanced']:
                for tag in tags_payload.get(tier, []):
                    slug = tag.get('tagSlug')
                    if slug:
                        discovered_tag_columns.add(clean_tag_column_name(slug))
            print(f"    -> Data for {user_data['username']}")
        else:
            print("    -> Failed or private profile.")
        time.sleep(2)

    sorted_tag_columns = sorted(discovered_tag_columns)
    final_fieldnames = prefixed_fields + sorted_tag_columns

    print(f"\nPass 2: Flattening data ({len(sorted_tag_columns)} dynamic tags)...")
    rows = []
    for url, raw_json in raw_records:
        user_data = raw_json['data']['matchedUser']
        contest_data = raw_json['data'].get('userContestRanking') or {}

        row = {
            f"{PREFIX}username": user_data['username'],
            f"{PREFIX}profile_url": url,
            f"{PREFIX}primary_language": 'None',
            f"{PREFIX}contest_rating": round(contest_data.get('rating', 0), 2),
            f"{PREFIX}global_ranking": contest_data.get('globalRanking', 0)
        }

        submissions = user_data.get('submitStats', {}).get('acSubmissionNum', [])
        total_ac, total_submit = 0, 0
        for sub in submissions:
            diff = sub['difficulty']
            count = sub['count']
            sub_total = sub['submissions']
            if diff == "All":
                row[f"{PREFIX}total_solved"] = count
                total_ac, total_submit = count, sub_total
            elif diff == "Easy":
                row[f"{PREFIX}easy_solved"] = count
            elif diff == "Medium":
                row[f"{PREFIX}medium_solved"] = count
            elif diff == "Hard":
                row[f"{PREFIX}hard_solved"] = count
        row[f"{PREFIX}acceptance_rate_pct"] = round(total_ac / total_submit, 4) if total_submit > 0 else 0

        languages = user_data.get('languageProblemCount', [])
        if languages:
            sorted_langs = sorted(languages, key=lambda x: x['problemsSolved'], reverse=True)
            row[f"{PREFIX}primary_language"] = sorted_langs[0]['languageName']

        for lang in ['Python3', 'C++', 'Java', 'MySQL']:
            row[f"{PREFIX}lang_{lang.lower().replace('+', 'p')}"] = 0
        for lang in languages:
            name = lang['languageName']
            if name in ['Python3', 'C++', 'Java', 'MySQL']:
                row[f"{PREFIX}lang_{name.lower().replace('+', 'p')}"] = lang['problemsSolved']

        tags_payload = user_data.get('tagProblemCounts', {}) or {}
        row[f"{PREFIX}skill_fundamental_total"] = len(tags_payload.get('fundamental', []))
        row[f"{PREFIX}skill_intermediate_total"] = len(tags_payload.get('intermediate', []))
        row[f"{PREFIX}skill_advanced_total"] = len(tags_payload.get('advanced', []))

        for dynamic_col in sorted_tag_columns:
            row[dynamic_col] = 0
        for tier in ['fundamental', 'intermediate', 'advanced']:
            for tag in tags_payload.get(tier, []):
                slug = tag.get('tagSlug')
                if slug:
                    col_name = clean_tag_column_name(slug)
                    row[col_name] = tag['problemsSolved']

        rows.append(row)

    return rows, final_fieldnames

def main():
    df = pd.read_csv(CSV_PATH)

    fields = [
        'username', 'profile_url', 'primary_language',
        'contest_rating', 'global_ranking',
        'total_solved', 'easy_solved', 'medium_solved', 'hard_solved', 'acceptance_rate_pct',
        'lang_python3', 'lang_cpp', 'lang_java', 'lang_mysql',
        'skill_fundamental_total', 'skill_intermediate_total', 'skill_advanced_total'
    ]
    prefixed_fields = [f"{PREFIX}{f}" for f in fields]
    for col in prefixed_fields:
        if col not in df.columns:
            df[col] = None

    needs_scrape = df.apply(lambda row: row_needs_scrape(row, prefixed_fields), axis=1)
    todo = df[needs_scrape].copy()

    if todo.empty:
        print("All students already have LeetCode data. Nothing to scrape.")
        return

    urls = [row["leetcode_url"] for _, row in todo.iterrows()
            if not pd.isna(row.get("leetcode_url")) and row["leetcode_url"]]
    if not urls:
        print("No LeetCode URLs to scrape.")
        return

    print(f"Students needing LeetCode scrape: {len(urls)}")
    rows, fieldnames = process_students(urls)

    if not rows:
        print("No new LeetCode data scraped.")
        return

    result_df = pd.DataFrame(rows, columns=fieldnames)
    for col in result_df.columns:
        if col not in df.columns:
            df[col] = None

    result_idx = 0
    for orig_idx in todo.index:
        url = df.at[orig_idx, "leetcode_url"]
        if pd.isna(url) or not url:
            continue
        if result_idx < len(rows):
            for col in fieldnames:
                df.at[orig_idx, col] = result_df.iloc[result_idx][col]
            result_idx += 1

    df.to_csv(CSV_PATH, index=False)
    print(f"\nDone. Updated {CSV_PATH} with LeetCode data.")

if __name__ == "__main__":
    main()
