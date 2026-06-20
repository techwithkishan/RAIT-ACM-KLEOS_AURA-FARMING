import re
import time
import requests
import pandas as pd
from bs4 import BeautifulSoup
from urllib.parse import urlparse

CSV_PATH = "../../data/student_data.csv"
PREFIX = "github_"

OUTPUT_COLUMNS = [
    f"{PREFIX}username", f"{PREFIX}total_public_repos",
    f"{PREFIX}primary_language", f"{PREFIX}ranked_languages",
    f"{PREFIX}all_imports"
]

HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; InsightXBot/1.0)"}
REQUEST_DELAY = 1.0

def extract_username(url):
    path = urlparse(url).path
    parts = [p for p in path.split('/') if p]
    return parts[0] if parts else None

def scrape_repos_page(username):
    repos = []
    page = 1
    while True:
        url = f"https://github.com/{username}?page={page}&tab=repositories"
        try:
            resp = requests.get(url, headers=HEADERS, timeout=15)
        except Exception as e:
            print(f"  Request failed for page {page}: {e}")
            break
        if resp.status_code != 200:
            print(f"  HTTP {resp.status_code} for page {page}")
            break

        soup = BeautifulSoup(resp.text, "html.parser")
        items = soup.select('li[itemprop="owns"]')
        if not items:
            break

        for item in items:
            name_el = item.select_one('a[itemprop*="codeRepository"]')
            lang_el = item.select_one('[itemprop="programmingLanguage"]')
            if name_el:
                repos.append({
                    "name": name_el.text.strip(),
                    "language": lang_el.text.strip() if lang_el else None
                })

        next_btn = soup.select_one('a.next_page')
        if not next_btn or "disabled" in next_btn.get("class", []):
            break
        page += 1
        time.sleep(REQUEST_DELAY)

    return repos

def fetch_requirements(username, repo_name):
    for branch in ["main", "master"]:
        url = f"https://raw.githubusercontent.com/{username}/{repo_name}/{branch}/requirements.txt"
        try:
            resp = requests.get(url, headers=HEADERS, timeout=10)
            if resp.status_code == 200:
                pkgs = set()
                for line in resp.text.splitlines():
                    line = line.strip()
                    if not line or line.startswith('#') or line.startswith('-'):
                        continue
                    match = re.match(r'^([a-zA-Z0-9_\-\[\]]+)', line)
                    if match:
                        pkg = re.sub(r'\[.*\]', '', match.group(1)).strip().lower()
                        if pkg:
                            pkgs.add(pkg)
                return pkgs
        except Exception:
            pass
    return set()



def row_needs_scrape(row):
    for col in OUTPUT_COLUMNS:
        if col not in row.index:
            return True
        value = row.get(col)
        if pd.isna(value) or str(value).strip() == "":
            return True
    return False

def process_url(url):
    username = extract_username(url)
    if not username:
        print(f"  Could not extract username from: {url}")
        return None

    print(f"  Scraping profile: {username}")
    repos = scrape_repos_page(username)
    if not repos:
        print(f"  No repositories found for {username}")
        return None

    total = len(repos)
    lang_counts = {}
    all_imports = set()

    for i, repo in enumerate(repos):
        lang = repo["language"]
        if lang:
            lang_counts[lang] = lang_counts.get(lang, 0) + 1

        print(f"    ({i+1}/{total}) {repo['name']} — fetching requirements.txt")
        pkgs = fetch_requirements(username, repo["name"])
        all_imports.update(pkgs)
        time.sleep(0.5)

    sorted_langs = sorted(lang_counts.items(), key=lambda x: x[1], reverse=True)
    primary = sorted_langs[0][0] if sorted_langs else "N/A"
    ranked = ", ".join(f"{lang}: {count}" for lang, count in sorted_langs)
    imports_str = ", ".join(sorted(all_imports)) if all_imports else ""

    return {
        f"{PREFIX}username": username,
        f"{PREFIX}total_public_repos": total,
        f"{PREFIX}primary_language": primary,
        f"{PREFIX}ranked_languages": ranked,
        f"{PREFIX}all_imports": imports_str
    }

def main():
    df = pd.read_csv(CSV_PATH)

    for col in OUTPUT_COLUMNS:
        if col not in df.columns:
            df[col] = None

    needs_scrape = df.apply(row_needs_scrape, axis=1)
    todo = df[needs_scrape].copy()

    if todo.empty:
        print("All students already have GitHub data. Nothing to scrape.")
        return

    print(f"Students to scrape: {len(todo)}")
    results = []
    for _, row in todo.iterrows():
        url = row.get("github_url", "")
        if pd.isna(url) or not url:
            print(f"  Skipping row {row.name}: no github_url")
            continue
        print(f"\nProcessing: {url}")
        data = process_url(url)
        if data:
            results.append((row.name, data))

    if not results:
        print("No new data scraped.")
        return

    for orig_idx, data in results:
        for col, val in data.items():
            df.at[orig_idx, col] = val

    df.to_csv(CSV_PATH, index=False)
    print(f"\nDone. Updated {CSV_PATH} with GitHub data for {len(results)} student(s).")

if __name__ == "__main__":
    main()
