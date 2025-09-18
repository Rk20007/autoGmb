import fetch from "node-fetch";
import dbConnect from "../lib/mongodb";
import User from "../models/User";

const TOKEN_URL = "https://oauth2.googleapis.com/token";

export async function refreshAccessTokenForUser(userId){
  await dbConnect();
  const user = await User.findById(userId);
  if(!user || !user.refreshToken) throw new Error("No refresh token");

  const params = new URLSearchParams();
  params.append('client_id', process.env.GOOGLE_CLIENT_ID);
  params.append('client_secret', process.env.GOOGLE_CLIENT_SECRET);
  params.append('refresh_token', user.refreshToken);
  params.append('grant_type', 'refresh_token');

  const res = await fetch(TOKEN_URL, { method: 'POST', body: params });
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));

  user.accessToken = data.access_token;
  if (data.expires_in) user.tokenExpiry = new Date(Date.now() + data.expires_in * 1000);
  await user.save();
  return user.accessToken;
}

export async function callGBP(apiPath, method="GET", body=null, accessToken){
  const url = `https://mybusiness.googleapis.com/v4/${apiPath}`;
  const opts = {
    method,
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" }
  };
  if (body) opts.body = JSON.stringify(body);
  const r = await fetch(url, opts);
  return r.json();
}
