const path = require('path');
const fs = require('fs');
const youtubedl = require('youtube-dl-exec');

const downloadTikTokMp4 = async (tiktokURL) => {
    const videoDir = path.join(__dirname, '..', 'videos');
    if (!fs.existsSync(videoDir)) {
        fs.mkdirSync(videoDir);
    }

    const filename = `tiktok_${Date.now()}.mp4`;
    const outputPath = path.join(videoDir, filename);

    await youtubedl(tiktokURL, {
        output: outputPath,
        format: 'mp4',
    });

    return filename;
};

module.exports = { downloadTikTokMp4 };