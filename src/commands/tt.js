const axios = require('axios');

// Helper function to format numbers with Indonesian locale
const formatNumber = (num) => {
  return Number(num || 0).toLocaleString('id-ID');
};

// Helper function to get file size from HEAD request
const getFileSizeMB = async (url) => {
  try {
    const response = await axios.head(url, { timeout: 10000 });
    const contentLength = response.headers['content-length'];

    if (contentLength) {
      const bytes = parseInt(contentLength);
      const mb = (bytes / (1024 * 1024)).toFixed(1);
      return `${mb} MB`;
    }
    return 'Unknown';
  } catch (error) {
    console.error('Error getting file size:', error.message);
    return 'Unknown';
  }
};

// Helper function to format date
const formatDate = (timestamp) => {
  try {
    if (!timestamp) return 'Unknown';

    // Handle different timestamp formats
    const date = new Date(timestamp * 1000 || timestamp);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (error) {
    return 'Unknown';
  }
};

module.exports = {
  name: 'tiktok',
  alias: ['tt'],
  category: 'Download',
  description: 'Download TikTok video tanpa watermark',
  hidden: true, // Tidak muncul di menu

  async execute(sock, msg, args) {
    const from = msg.key.remoteJid;

    if (args.length === 0) {
      return sock.sendMessage(from, {
        text: `❌ Please provide a URL!\nExample: !tt https://www.tiktok.com/@username/video/123456789`,
      });
    }

    // Join all args and extract URL using regex
    const fullText = args.join(' ');
    const urlRegex = /(https?:\/\/(?:www\.)?(?:tiktok\.com|vt\.tiktok\.com)\/[^\s]+)/i;
    const urlMatch = fullText.match(urlRegex);

    if (!urlMatch) {
      return sock.sendMessage(from, {
        text: `❌ No valid TikTok URL found!\nPlease include a valid TikTok link in your message.\nExample: !tt https://vt.tiktok.com/ZSxDfLuvP/`,
      });
    }

    const url = urlMatch[1];

    // Send loading message
    await sock.sendMessage(from, {
      text: '📥 Sabar ya, San San download dulu',
    });

    try {
      // Fetch metadata from RapidAPI
      const options = {
        method: 'GET',
        url: 'https://tiktok-video-no-watermark2.p.rapidapi.com/',
        params: {
          url: url,
          hd: '1'
        },
        headers: {
          'x-rapidapi-key': '276257d44cmsh0ecb3c8c1cea108p16acfbjsn07d94ddb80d3',
          'x-rapidapi-host': 'tiktok-video-no-watermark2.p.rapidapi.com'
        }
      };

      const response = await axios.request(options);
      const data = response.data?.data || response.data || {};

      // Extract video URL
      const videoUrl = data.play || data.downloadUrl || data.video_url || '';

      if (!videoUrl) {
        return sock.sendMessage(from, {
          text: '❌ Failed to download. The content may be private or the URL is invalid.',
        });
      }

      // Extract metadata with fallbacks
      const title = data.title || data.caption || data.desc || 'TikTok Video';
      const authorName = data.author?.nickname || data.author?.name || 'Unknown Author';
      const authorUsername = data.author?.unique_id || data.author?.username || '';
      const uploadDate = formatDate(data.create_time || data.upload_date || data.created_at);
      const duration = data.duration || data.video?.duration || 0;

      // Extract statistics
      const stats = data.stats || {};
      const views = formatNumber(stats.play_count || stats.playCount || stats.views || 0);
      const likes = formatNumber(stats.digg_count || stats.diggCount || stats.likes || 0);
      const comments = formatNumber(stats.comment_count || stats.commentCount || stats.comments || 0);
      const shares = formatNumber(stats.share_count || stats.shareCount || stats.shares || 0);
      const downloads = formatNumber(stats.download_count || stats.downloadCount || stats.downloads || 0);

      // Extract music information
      const musicInfo = data.music || data.audio || {};
      const musicTitle = musicInfo.title || musicInfo.name || 'Original Sound';
      const musicArtist = musicInfo.author || musicInfo.artist || 'Unknown Artist';

      // Download video buffer
      const videoResponse = await axios.get(videoUrl, {
        responseType: 'arraybuffer',
        timeout: 30000
      });

      // Get file size using HEAD request
      const fileSize = await getFileSizeMB(videoUrl);

      // Format caption exactly as specified
      let caption = `📝 *Judul:* ${title}\n`;
      caption += `👤 *Author:* ${authorName}${authorUsername ? ` (@${authorUsername})` : ''}\n`;
      caption += `📅 *Upload:* ${uploadDate}\n`;
      caption += `⏱️ *Durasi:* ${duration}s\n\n`;

      caption += `▶️ *Views:* ${views}\n`;
      caption += `❤️ *Likes:* ${likes}\n`;
      caption += `💬 *Komentar:* ${comments}\n`;
      caption += `🔁 *Shares:* ${shares}\n`;
      caption += `📥 *Downloads:* ${downloads}\n\n`;

      caption += `🎵 *Musik:* ${musicTitle} — ${musicArtist}\n`;
      caption += `📦 *Ukuran:* ${fileSize}`;

      // Send video with formatted caption
      await sock.sendMessage(from, {
        video: videoResponse.data,
        caption: caption,
      });

    } catch (error) {
      console.error('TikTok error:', error.message);
      sock.sendMessage(from, {
        text: '⚠️ Something went wrong, please try again.',
      });
    }
  }
};
