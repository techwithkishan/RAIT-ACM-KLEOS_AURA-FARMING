import asyncio
import pandas as pd
import numpy as np

CSV_PATH = "../../data/student_data.csv"
OUTPUT_PATH = "../../outputs/consolidated_stats.csv"


def _generate_single_persona(row):
    persona_parts = []

    # --- 1. Core Academic Identity ---
    branch = str(row.get('branch', '')).strip()
    if branch and branch.lower() not in ['nan', 'none', '']:
        persona_parts.append(f"Engineering student specializing in {branch}.")
    else:
        persona_parts.append("Software engineering student.")

    # --- 2. GitHub & Tech Stack ---
    repos = row.get('github_total_public_repos', row.get('total_public_repos', 0))
    if pd.notna(repos) and str(repos).replace('.0', '').isdigit() and int(float(repos)) > 0:
        repo_text = f"Maintains an active GitHub portfolio with {int(float(repos))} public repositories."

        ranked_langs = str(row.get('github_ranked_languages', row.get('ranked_languages', '')))
        if ranked_langs and ranked_langs.lower() not in ['nan', 'none', '']:
            langs = [lang.split(':')[0].strip() for lang in ranked_langs.split(',')]
            if langs:
                top_langs = ", ".join(langs[:2])
                repo_text += f" Primary development languages include {top_langs}."

        persona_parts.append(repo_text)

        imports = str(row.get('github_all_imports', row.get('all_imports', '')))
        if imports and imports.lower() not in ['nan', 'none', '']:
            clean_imports = ", ".join([imp.strip() for imp in imports.split(',')[:8]])
            persona_parts.append(f"Hands-on experience utilizing frameworks and libraries such as {clean_imports}.")

    # --- 3. Competitive Programming ---
    total_dsa_solved = 0
    for col in row.index:
        if 'total_solved' in col and pd.notna(row[col]) and str(row[col]).replace('.0', '').isdigit():
            total_dsa_solved += int(float(row[col]))

    if total_dsa_solved > 0:
        algo_text = f"Strong algorithmic problem-solving capabilities with {total_dsa_solved} challenges completed across competitive platforms."

        highest_rating = 0
        for col in row.index:
            if 'contest_rating' in col and pd.notna(row[col]):
                try:
                    rating = float(row[col])
                    if rating > highest_rating:
                        highest_rating = rating
                except ValueError:
                    pass

        if highest_rating > 1600:
            algo_text += " Achieved advanced competitive programming contest ratings."

        persona_parts.append(algo_text)

        # --- 4. Dynamic Tag Extraction (LeetCode Mastery) ---
        tag_scores = {}
        for key, value in row.items():
            if ('tag_' in key) and pd.notna(value):
                try:
                    score = float(value)
                    if score > 0:
                        clean_name = key.replace('leetcode_tag_', '').replace('tag_', '').replace('_', ' ')
                        tag_scores[clean_name] = score
                except ValueError:
                    continue

        if tag_scores:
            top_tags = sorted(tag_scores, key=tag_scores.get, reverse=True)[:3]
            formatted_tags = ", ".join(top_tags)
            persona_parts.append(f"Demonstrated technical expertise in data structures specifically focusing on {formatted_tags}.")

    # --- Final Assembly ---
    final_persona = " ".join(persona_parts).strip()

    if not final_persona:
        return "Student seeking software development opportunities."

    return final_persona


def append_persona_column(df):
    print(f"Synthesizing text personas for {len(df)} student(s)...")
    df['profile_text'] = df.apply(_generate_single_persona, axis=1)
    print("Successfully appended 'profile_text' column.")
    return df


def run():
    df = pd.read_csv(CSV_PATH)
    df = append_persona_column(df)
    df.to_csv(OUTPUT_PATH, index=False)
    print(f"Saved consolidated stats with profiles to: {OUTPUT_PATH}")
    return df


async def run_async():
    await asyncio.to_thread(run)


if __name__ == "__main__":
    asyncio.run(run_async())
