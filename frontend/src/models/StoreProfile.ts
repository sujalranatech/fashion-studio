import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
  _id: String, companyName: String, email: String, mobileNumber: String, gstNumber: String,
  countryId: String, stateId: String, cityId: String, address: String, pincode: String,
  logo: String, favicon: String, loginBanner: String, website: String,
}, { timestamps: true });
export default mongoose.models.StoreProfile || mongoose.model('StoreProfile', schema);
