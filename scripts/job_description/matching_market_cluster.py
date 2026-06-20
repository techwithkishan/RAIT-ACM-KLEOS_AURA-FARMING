import os
import asyncio
import numpy as np
import pandas as pd
from numpy.linalg import norm
from sentence_transformers import SentenceTransformer

STUDENT_DATA_PATH = "../../outputs/consolidated_stats.csv"
BASELINES_DIR = "../../models/market_baselines"
OUTPUT_MATCHES_PATH = "../../outputs/final_student_matches.csv"

def calculate_cosine_similarity(vec_a, vec_b):
    return np.dot(vec_a, vec_b) / (norm(vec_a) * norm(vec_b))

def run_student_matching():
    if not os.path.exists(STUDENT_DATA_PATH):
        print(f"❌ Error: {STUDENT_DATA_PATH} not found. Run the persona generator first.")
        return

    print(f"📂 Loading enriched student profiles from {STUDENT_DATA_PATH}...")
    df = pd.read_csv(STUDENT_DATA_PATH)
    
    if 'profile_text' not in df.columns:
        print("❌ Error: 'profile_text' column missing. Persona generation failed.")
        return

    print("🧠 Initializing local embedding model...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    
    print("🚀 Vectorizing student profiles...")
    student_matrix = model.encode(df['profile_text'].tolist(), convert_to_numpy=True)

    print(f"🧮 Loading Market Baselines from {BASELINES_DIR}...")
    market_vectors = {}
    if not os.path.exists(BASELINES_DIR):
        print("❌ Error: Market baselines directory not found.")
        return
        
    for file in os.listdir(BASELINES_DIR):
        if file.endswith(".npy"):
            role_name = file.replace("_baseline.npy", "")
            market_vectors[role_name] = np.load(os.path.join(BASELINES_DIR, file))

    if not market_vectors:
        print("❌ Error: No .npy baseline files found.")
        return

    print("⚡ Calculating Market Fit for each student...")
    
    # Create lists to hold the new columns we are going to append to the DataFrame
    best_fit_domains = []
    best_fit_scores = []
    
    for index, student_vector in enumerate(student_matrix):
        scores = {}
        # Compare student to every discovered market cluster
        for role, market_vector in market_vectors.items():
            similarity = calculate_cosine_similarity(student_vector, market_vector)
            scores[role] = round(similarity * 100, 2)
            
        # Find the absolute highest match
        best_role = max(scores, key=scores.get)
        best_score = scores[best_role]
        
        best_fit_domains.append(best_role)
        best_fit_scores.append(best_score)
        
        # Optional: Print the first few just to see it working in the terminal
        if index < 3:
            student_id = df.iloc[index].get('username', f"Student_{index}")
            print(f"👤 {student_id} -> Top Match: {best_role} ({best_score}%)")

    # Append the final mathematical results directly back into the DataFrame
    df['primary_market_fit'] = best_fit_domains
    df['market_match_percentage'] = best_fit_scores

    # Save the ultimate file that your frontend dashboard will read from
    df.to_csv(OUTPUT_MATCHES_PATH, index=False)
    print(f"\n✅ All vector math complete! Final dashboard data saved to: {OUTPUT_MATCHES_PATH}")


async def run_matching_async():
    await asyncio.to_thread(run_student_matching)


if __name__ == "__main__":
    asyncio.run(run_matching_async())