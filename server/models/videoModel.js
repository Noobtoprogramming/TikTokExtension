const pool = require('./db');
const fs = require('fs');
const path = require('path');


const formatSqlDate = (rawDate) => {
  if (!rawDate) return null;
  // If Gemini only gives a 4-digit year like "2024", turn it into "2024-01-01"
  if (/^\d{4}$/.test(String(rawDate).trim())) {
    return `${rawDate.trim()}-01-01`;
  }
  // Check if it's already a valid YYYY-MM-DD date
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(rawDate).trim())) {
    return rawDate.trim();
  }
  return null;
};


const saveAnalysis = async (videoUrl, analysis, mp4Filename = null) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

   const analysisRes = await client.query(
      `INSERT INTO video_analyses (video_url, mp4_filename, overall_status, headline, subheadline, ai_feedback)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING analysis_id`,
      [
        videoUrl,
        mp4Filename,
        analysis.overall_status,
        analysis.headline,
        analysis.subheadline,
        analysis.ai_feedback,
      ]
    );
    const analysisId = analysisRes.rows[0].analysis_id;

    for (const claim of analysis.claims) {
     await client.query(
        `INSERT INTO video_claims (analysis_id, claim_text, timestamp_label, verdict, display_order)
        VALUES ($1, $2, $3, $4, $5)`,
        [
        analysisId,
        claim.claim_text,
        claim.timestamp_label || null,
        claim.verdict,
        claim.display_order,
        ]
    );
    }

    for (const source of analysis.sources) {
      await client.query(
        `INSERT INTO evidence_sources (analysis_id, publisher_name, summary_snippet, published_date, article_url)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          analysisId,
          source.publisher_name,
          source.summary_snippet,
          formatSqlDate(source.published_date) || null,
          source.article_url || null,
        ]
      );
    }

    await client.query(
      `INSERT INTO credibility_checks (analysis_id, current_step, is_completed)
       VALUES ($1, 1, FALSE)`,
      [analysisId]
    );

    await client.query('COMMIT');
    return analysisId;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};


const VIDEOS_DIR = path.join(__dirname, '..', 'videos');

const getAnalysisById = async (analysisId) => {
  const analysisRes = await pool.query(
    `SELECT analysis_id, video_url, mp4_filename, overall_status, headline, subheadline, ai_feedback
     FROM video_analyses
     WHERE analysis_id = $1`,
    [analysisId]
  );

  if (analysisRes.rows.length === 0) return null;

  const claimsRes = await pool.query(
    `SELECT claim_text, timestamp_label, verdict, display_order
    FROM video_claims
    WHERE analysis_id = $1
    ORDER BY display_order ASC`,
    [analysisId]
    );

  const sourcesRes = await pool.query(
    `SELECT publisher_name, summary_snippet, published_date, article_url
     FROM evidence_sources
     WHERE analysis_id = $1`,
    [analysisId]
  );

  const row = analysisRes.rows[0];
  const safeFileName = row.mp4_filename ? path.basename(row.mp4_filename) : null;
  const hasFile = safeFileName && fs.existsSync(path.join(VIDEOS_DIR, safeFileName));

  return {
    analysisId: row.analysis_id,
    videoUrl: row.video_url,
    mp4Url: hasFile ? `http://localhost:5000/videos/${safeFileName}` : null,
    analysis: {
      overall_status: row.overall_status,
      headline: row.headline,
      subheadline: row.subheadline,
      ai_feedback: row.ai_feedback,
      claims: claimsRes.rows,
      sources: sourcesRes.rows,
    },
  };
};

module.exports = { saveAnalysis, getAnalysisById };
