// pages/api/ai/generate-reply.js
import { NextApiRequest, NextApiResponse } from "next";
import { getSession } from "next-auth/react";
import dbConnect from "../../../lib/mongodb";
import User from "../../../models/User";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export default async function handler(req,res){
  const session = await getSession({ req });
  if (!session) return res.status(401).json({ error: "Not authenticated" });

  const { reviewText, tone = "professional" } = req.body;
  // Prompt engineering: include review, desired tone, length
  const prompt = `You are an assistant that writes short (1-3 sentences), helpful responses to customer reviews for a local business. Review: "${reviewText}". Tone: ${tone}. Include thanks and one action step if appropriate.`;

  try{
    const gptResp = await client.chat.completions.create({
      model: "gpt-4.1", // prefer latest available model; if not available fall back to gpt-4o/gpt-4o-mini
      messages: [{ role: "user", content: prompt }],
      max_tokens: 200
    });
    const reply = gptResp.choices?.[0]?.message?.content || gptResp.choices?.[0]?.text;
    res.json({ reply });
  }catch(e){
    console.error(e);
    res.status(500).json({ error: e.message });
  }
}
