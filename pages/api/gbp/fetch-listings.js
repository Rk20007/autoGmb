// pages/api/gbp/fetch-listings.js
import dbConnect from "../../../lib/mongodb";
import User from "../../../models/User";
import Listing from "../../../models/Listing";
import { refreshAccessTokenForUser, callGBP } from "../../../utils/googleClient";
import { getSession } from "next-auth/react";

export default async function handler(req,res){
  const session = await getSession({ req });
  if (!session) return res.status(401).json({error:"not authenticated"});

  await dbConnect();
  const user = await User.findOne({ email: session.user.email });
  if (!user) return res.status(404).json({error:"user not found"});

  const accessToken = await refreshAccessTokenForUser(user._id);
  // List accounts -> list locations. For simplicity: use accounts.listLocations style call
  // Example endpoint: accounts/{accountId}/locations
  // First list accounts
  const accountsResp = await callGBP(`accounts`, 'GET', null, accessToken);
  // pick first account
  const accountName = accountsResp.accounts?.[0]?.name; // like "accounts/12345"
  if (!accountName) return res.status(400).json({error:"no account found"});

  const locResp = await callGBP(`${accountName}/locations`, 'GET', null, accessToken);
  // save locations to DB
  const locations = locResp.locations || [];
  await Promise.all(locations.map(loc => Listing.findOneAndUpdate(
    { locationId: loc.name },
    { $set: { userId: user._id, locationName: loc.title || loc.locationName, raw: loc, locationId: loc.name }},
    { upsert: true, new: true }
  )));
  res.json({ locations });
}
