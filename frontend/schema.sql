-- 1. Create Student Reviews Table
CREATE TABLE IF NOT EXISTS student_reviews (
    id SERIAL PRIMARY KEY,
    roll_no VARCHAR(50) NOT NULL,
    subject_name VARCHAR(150) NOT NULL,
    stars_count INT DEFAULT 0,
    review TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Create Student Directory Table
CREATE TABLE IF NOT EXISTS student_directory (
    roll_no VARCHAR(50) PRIMARY KEY,
    student_name VARCHAR(150),
    branch VARCHAR(100) NOT NULL,
    github_url VARCHAR(255),
    leetcode_url VARCHAR(255),
    codeforces_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Create Leetcode Profiles Table
CREATE TABLE IF NOT EXISTS leetcode_profiles (
    username VARCHAR(100) PRIMARY KEY,
    profile_url VARCHAR(255),
    primary_language VARCHAR(50),
    contest_rating NUMERIC DEFAULT 0.0,
    global_ranking INT DEFAULT 0,
    total_solved INT DEFAULT 0,
    easy_solved INT DEFAULT 0,
    medium_solved INT DEFAULT 0,
    hard_solved INT DEFAULT 0,
    acceptance_rate_pct NUMERIC DEFAULT 0.0,
    lang_python3 INT DEFAULT 0,
    lang_cpp INT DEFAULT 0,
    lang_java INT DEFAULT 0,
    lang_mysql INT DEFAULT 0,
    skill_fundamental_total INT DEFAULT 0,
    skill_intermediate_total INT DEFAULT 0,
    skill_advanced_total INT DEFAULT 0,
    
    -- DSA Topic tags
    tag_array INT DEFAULT 0,
    tag_backtracking INT DEFAULT 0,
    tag_binary_indexed_tree INT DEFAULT 0,
    tag_binary_search INT DEFAULT 0,
    tag_binary_tree INT DEFAULT 0,
    tag_bit_manipulation INT DEFAULT 0,
    tag_bitmask INT DEFAULT 0,
    tag_brainteaser INT DEFAULT 0,
    tag_breadth_first_search INT DEFAULT 0,
    tag_data_stream INT DEFAULT 0,
    tag_database INT DEFAULT 0,
    tag_depth_first_search INT DEFAULT 0,
    tag_design INT DEFAULT 0,
    tag_divide_and_conquer INT DEFAULT 0,
    tag_dynamic_programming INT DEFAULT 0,
    tag_enumeration INT DEFAULT 0,
    tag_game_theory INT DEFAULT 0,
    tag_graph INT DEFAULT 0,
    tag_greedy INT DEFAULT 0,
    tag_hash_table INT DEFAULT 0,
    tag_iterator INT DEFAULT 0,
    tag_line_sweep INT DEFAULT 0,
    tag_linked_list INT DEFAULT 0,
    tag_math INT DEFAULT 0,
    tag_matrix INT DEFAULT 0,
    tag_monotonic_queue INT DEFAULT 0,
    tag_monotonic_stack INT DEFAULT 0,
    tag_ordered_set INT DEFAULT 0,
    tag_queue INT DEFAULT 0,
    tag_quickselect INT DEFAULT 0,
    tag_randomized INT DEFAULT 0,
    tag_recursion INT DEFAULT 0,
    tag_rolling_hash INT DEFAULT 0,
    tag_segment_tree INT DEFAULT 0,
    tag_shortest_path INT DEFAULT 0,
    tag_simulation INT DEFAULT 0,
    tag_sliding_window INT DEFAULT 0,
    tag_sorting INT DEFAULT 0,
    tag_stack INT DEFAULT 0,
    tag_string INT DEFAULT 0,
    tag_suffix_array INT DEFAULT 0,
    tag_topological_sort INT DEFAULT 0,
    tag_tree INT DEFAULT 0,
    tag_trie INT DEFAULT 0,
    tag_two_pointers INT DEFAULT 0,
    tag_union_find INT DEFAULT 0,
    
    -- Dynamic extra columns can be stored in this JSONB field to avoid alter errors
    additional_metadata JSONB DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Create Codeforces Profiles Table
CREATE TABLE IF NOT EXISTS codeforces_profiles (
    username VARCHAR(100) PRIMARY KEY,
    profile_url VARCHAR(255),
    primary_language VARCHAR(50),
    contest_rating NUMERIC DEFAULT 0.0,
    global_ranking INT DEFAULT 0,
    total_solved INT DEFAULT 0,
    easy_solved INT DEFAULT 0,
    medium_solved INT DEFAULT 0,
    hard_solved INT DEFAULT 0,
    acceptance_rate_pct NUMERIC DEFAULT 0.0,
    lang_python3 INT DEFAULT 0,
    lang_cpp INT DEFAULT 0,
    lang_java INT DEFAULT 0,
    lang_mysql INT DEFAULT 0,
    skill_fundamental_total INT DEFAULT 0,
    skill_intermediate_total INT DEFAULT 0,
    skill_advanced_total INT DEFAULT 0,
    
    -- Dynamic extra columns
    additional_metadata JSONB DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);
