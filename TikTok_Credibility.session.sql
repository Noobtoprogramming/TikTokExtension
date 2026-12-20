CREATE TABLE video_analyses (
    analysis_id SERIAL PRIMARY KEY,
    video_url TEXT NOT NULL,
    overall_status VARCHAR(50) NOT NULL,        -- e.g., 'Potentially Misleading'
    headline TEXT NOT NULL,                     -- e.g., 'This video may contain misleading information.'
    subheadline TEXT,                           -- e.g., 'Some claims are not supported by credible sources...'
    ai_feedback TEXT,                           -- Content for the 'AI Feedback' card
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE video_claims (
    claim_id SERIAL PRIMARY KEY,
    analysis_id INT NOT NULL REFERENCES video_analyses(analysis_id) ON DELETE CASCADE,
    claim_text TEXT NOT NULL,                   -- e.g., 'Green spaces will be removed next year.'
    verdict VARCHAR(30) NOT NULL,               -- e.g., 'Misleading', 'Supported', 'Unverified'
    display_order INT DEFAULT 1
);

CREATE TABLE evidence_sources (
    source_id SERIAL PRIMARY KEY,
    analysis_id INT NOT NULL REFERENCES video_analyses(analysis_id) ON DELETE CASCADE,
    publisher_name VARCHAR(150) NOT NULL,       -- e.g., 'Straits Times'
    summary_snippet TEXT NOT NULL,              -- e.g., 'No evidence of park closures in 2025'
    published_date DATE,                        -- e.g., '2025-12-10'
    article_url TEXT,
    thumbnail_url TEXT
);

CREATE TABLE credibility_checks (
    check_id SERIAL PRIMARY KEY,
    analysis_id INT NOT NULL REFERENCES video_analyses(analysis_id) ON DELETE CASCADE,
    current_step INT DEFAULT 1 CHECK (current_step BETWEEN 1 AND 7),
    is_completed BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


SELECT * from credibility_checks, evidence_sources, video_analyses, video_claims;
SELECT * from video_claims;

ALTER TABLE video_claims
ADD COLUMN timestamp_label TEXT;

TRUNCATE TABLE 
    credibility_checks, 
    evidence_sources, 
    video_claims, 
    video_analyses 
RESTART IDENTITY CASCADE;
