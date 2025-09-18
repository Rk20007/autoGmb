// worker/scheduler.js
import cron from 'node-cron';
import dbConnect from '../lib/mongodb';
import Post from '../models/Post';
import User from '../models/User';
import { refreshAccessTokenForUser, callGBP } from '../utils/googleClient';

cron.schedule('* * * * *', async () => { // runs every minute
  await dbConnect();
  const now = new Date();
  const due = await Post.find({ status: 'scheduled', scheduledAt: { $lte: now }});
  for (const p of due) {
    try {
      const accessToken = await refreshAccessTokenForUser(p.userId);
      const localPost = { summary: p.text, media: p.mediaUrls?.map(u=>({sourceUrl:u})) };
      const resp = await callGBP(`${p.listingId}/localPosts`, 'POST', localPost, accessToken);
      p.status = 'published';
      p.gbpResponse = resp;
      await p.save();
    } catch(err) {
      console.error('post publish failed', err);
      p.status = 'failed';
      await p.save();
    }
  }
});
