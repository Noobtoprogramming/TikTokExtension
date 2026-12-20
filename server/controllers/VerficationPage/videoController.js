const path = require('path');
const { downloadTikTokMp4 } = require('../../services/videoService');
const { analyzeTikTokVideo } = require('../../services/geminiService');
const { saveAnalysis, getAnalysisById } = require('../../models/videoModel');

const convertVideo = async (req, res) => {
  const { tiktokURL } = req.body;
  if (!tiktokURL) return res.status(400).json({ error: 'Please paste a TikTok URL first.' });

  try {
    const fileName = await downloadTikTokMp4(tiktokURL);
    const fullFilePath = path.join(__dirname, '..', '..', 'videos', fileName);

    const analysis = await analyzeTikTokVideo(fullFilePath);
    const analysisId = await saveAnalysis(tiktokURL, analysis, fileName);

    res.json({
      analysisId,
      mp4Url: `http://localhost:5000/videos/${fileName}`,
      analysis,
    });
  } catch (error) {
    console.error('Process failed:', error);
    res.status(500).json({ error: 'Failed to analyze and save video.' });
  }
};


const getAnalysis = async (req, res) => {
  const analysisId = Number(req.params.id);
  if (!Number.isInteger(analysisId) || analysisId <= 0) {
    return res.status(400).json({ error: 'Invalid analysis ID.' });
  }

  try {
    const record = await getAnalysisById(analysisId);
    if (!record) {
      return res.status(404).json({ error: 'Analysis not found.' });
    }
    res.json(record);
  } catch (error) {
    console.error('Failed to fetch analysis:', error);
    res.status(500).json({ error: 'Failed to fetch saved analysis.' });
  }
};

module.exports = { convertVideo, getAnalysis };
