import dbConnect from "../../../lib/mongodb";
import User from "../../../models/User";
import PostModel from "../../../models/Post";
import Listing from "../../../models/Listing";
import { refreshAccessTokenForUser, callGBP } from "../../../utils/googleClient";
import { getSession } from "next-auth/react";

export default async function handler(req,res){
  if (req.method !== 'POST') return res.status(405).end();
  const session = await getSession({ req });
  if (!session) return res.status(401).json({ error: "Not authenticated" });

  const { listingId, text, mediaUrls } = req.body;
  await dbConnect();
  const user = await User.findOne({ email: session.user.email });
  if (!user) return res.status(404).json({ error:"user not found" });

  const accessToken = await refreshAccessTokenForUser(user._id);

  // Build LocalPost object per docs
  const localPost = {
    summary: text,
    media: mediaUrls ? mediaUrls.map(url => ({ sourceUrl: url })) : undefined,
    languageCode: "en-US"
  };

  try{
    const apiPath = `${listingId}/localPosts`; // listingId is accounts/../locations/{id}
    const resp = await callGBP(apiPath, 'POST', localPost, accessToken);
    // Save post in DB
    const saved = await PostModel.create({
      userId: user._id, listingId, text, mediaUrls, status: 'published', gbpResponse: resp
    });
    return res.json({ ok: true, resp, saved });
  }catch(err){
    console.error(err);
    return res.status(500).json({ error: err.message || 'failed' });
  }
}
