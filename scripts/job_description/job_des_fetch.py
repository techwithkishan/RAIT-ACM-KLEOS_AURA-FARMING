import asyncio
import json
import argparse
import os
import pandas as pd
from jobspy import scrape_jobs
from vectorize import process_and_cluster_market_async

OUTPUT_CSV = "../../outputs/master_raw_market_pool.csv"
OUTPUT_JSON = "../../outputs/job_results.json"


def _simplify_jobs(master_df):
    jobs = []
    for _, row in master_df.iterrows():
        job = {
            "title": str(row.get("title", "")),
            "company": str(row.get("company", "")),
            "location": str(row.get("location", "")),
            "salary": str(row.get("salary", "") or "Not disclosed"),
            "type": str(row.get("type", "") or "Full-time"),
            "posted": str(row.get("date_posted", "") or "Recently"),
            "experience": str(row.get("experience", "") or "Not specified"),
            "url": str(row.get("job_url", "") or ""),
        }
        desc = str(row.get("description", "") or "")
        job["skills"] = _extract_keywords(desc, job["title"])
        jobs.append(job)
    return jobs


def _extract_keywords(description, title):
    tech_stack = [
        "Python", "Java", "JavaScript", "TypeScript", "C++", "Go", "Rust",
        "React", "Angular", "Vue", "Node.js", "Django", "Flask", "FastAPI",
        "Spring Boot", "TensorFlow", "PyTorch", "AWS", "Azure", "GCP",
        "Docker", "Kubernetes", "SQL", "NoSQL", "MongoDB", "PostgreSQL",
        "Redis", "Kafka", "REST", "GraphQL", "Machine Learning", "Deep Learning",
        "NLP", "Computer Vision", "CI/CD", "Git", "Linux", "Agile", "Scrum",
    ]
    found = [kw for kw in tech_stack if kw.lower() in description.lower()]
    for kw in tech_stack:
        if kw.lower() in title.lower() and kw not in found:
            found.append(kw)
    return found[:6]


async def broad_market_scrape(keywords=None, location="India"):
    if keywords is None:
        keywords = ["Machine Learning", "Data Engineer", "Data Scientist"]
    combined_jobs = []

    for keyword in keywords:
        print(f"  Scraping market for: {keyword}")
        try:
            jobs = await asyncio.to_thread(
                scrape_jobs,
                site_name=["indeed", "linkedin"],
                search_term=keyword,
                location=location,
                results_wanted=20,
                hours_old=336,
                country_indeed='India'
            )
            combined_jobs.append(jobs)
        except Exception as e:
            print(f"  Failed to scrape {keyword}: {e}")

    if not combined_jobs:
        print("  No job data collected.")
        return []

    master_df = pd.concat(combined_jobs, ignore_index=True)

    if 'job_url' in master_df.columns:
        master_df = master_df.drop_duplicates(subset=['job_url'])
    elif 'id' in master_df.columns:
        master_df = master_df.drop_duplicates(subset=['id'])

    print(f"  Total unique jobs: {len(master_df)}")
    master_df.to_csv(OUTPUT_CSV, index=False)

    print("  Chaining: Vectorizing job descriptions...")
    await process_and_cluster_market_async(csv_filename=OUTPUT_CSV, num_clusters=3)

    simplified = _simplify_jobs(master_df)

    os.makedirs(os.path.dirname(OUTPUT_JSON), exist_ok=True)
    with open(OUTPUT_JSON, "w") as f:
        json.dump({"keywords": keywords, "jobs": simplified}, f, indent=2)

    return simplified


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--keywords", nargs="+", default=None,
                        help="Job keywords to scrape (e.g. --keywords 'Machine Learning' 'Data Scientist')")
    args = parser.parse_args()
    results = asyncio.run(broad_market_scrape(keywords=args.keywords))
    print(f"Done. {len(results)} job(s) saved.")
