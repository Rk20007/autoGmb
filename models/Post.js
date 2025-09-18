// models/Post.js
import mongoose from 'mongoose';
const PostSchema = new mongoose.Schema({
  userId: mongoose.Types.ObjectId,
  listingId: String,
  text: String,
  mediaUrls: [String],
  scheduledAt: Date,
  status: { type: String, enum: ['draft','scheduled','published','failed'], default: 'draft' },
  gbpResponse: Object
},{ timestamps:true });

export default mongoose.models.Post || mongoose.model('Post', PostSchema);
