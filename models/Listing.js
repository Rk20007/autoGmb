// models/Listing.js
import mongoose from 'mongoose';
const ListingSchema = new mongoose.Schema({
  userId: mongoose.Types.ObjectId,
  locationName: String,
  locationId: String, // google location resource name like accounts/{accountId}/locations/{locationId}
  raw: Object
},{ timestamps:true });

export default mongoose.models.Listing || mongoose.model('Listing', ListingSchema);
