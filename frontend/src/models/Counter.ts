import mongoose, { Schema } from 'mongoose';
const schema = new Schema({ _id: String, value: { type: Number, default: 0 } });
export default mongoose.models.Counter || mongoose.model('Counter', schema);
