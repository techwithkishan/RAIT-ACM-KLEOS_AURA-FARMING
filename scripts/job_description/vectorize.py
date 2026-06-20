import os
import asyncio
import numpy as np
import pandas as pd
from sentence_transformers import SentenceTransformer
from sklearn.cluster import KMeans

def process_and_cluster_market(csv_filename, num_clusters=3):
    if not os.path.exists(csv_filename):
        print(f"Error: '{csv_filename}' not found. Run the scraper first.")
        return

    print(f"Loading master pool from {csv_filename}...")
    df = pd.read_csv(csv_filename)
    df = df.dropna(subset=['description']).reset_index(drop=True)
    print(f"Found {len(df)} valid unique job descriptions.")

    print("Initializing sentence-transformers model...")
    model = SentenceTransformer('all-MiniLM-L6-v2')

    print("Generating embeddings for all jobs...")
    embeddings = model.encode(df['description'].tolist(), batch_size=32, show_progress_bar=True, convert_to_numpy=True)

    print(f"Running K-Means to discover {num_clusters} distinct market roles...")
    kmeans = KMeans(n_clusters=num_clusters, random_state=42, n_init=10)
    df['cluster_id'] = kmeans.fit_predict(embeddings)

    print("\nComputing Market Baseline Vectors for each discovered domain...")
    os.makedirs("../../models/market_baselines", exist_ok=True)

    for cluster_num in range(num_clusters):
        cluster_mask = df['cluster_id'] == cluster_num
        cluster_embeddings = embeddings[cluster_mask]
        cluster_jobs = df[cluster_mask]
        cluster_baseline_vector = np.mean(cluster_embeddings, axis=0)
        sample_titles = cluster_jobs['title'].head(3).tolist()
        print(f"\n[Cluster {cluster_num}] contains {len(cluster_jobs)} jobs.")
        print(f"   Sample HR Titles: {sample_titles}")
        baseline_path = f"../../models/market_baselines/cluster_{cluster_num}_baseline.npy"
        np.save(baseline_path, cluster_baseline_vector)
        print(f"   Saved baseline to: {baseline_path}")

    output_csv = "../../outputs/clustered_market_pool.csv"
    df.to_csv(output_csv, index=False)
    print(f"\nAll done! Labeled market dataset saved to: {output_csv}")


async def process_and_cluster_market_async(csv_filename="../../outputs/master_raw_market_pool.csv", num_clusters=3):
    await asyncio.to_thread(process_and_cluster_market, csv_filename, num_clusters)


if __name__ == "__main__":
    asyncio.run(process_and_cluster_market_async())
