import { Schema, model, Document, Types } from 'mongoose';

export interface IComment extends Document {
  storyId: Types.ObjectId;
  userId: Types.ObjectId;
  content: string;
  status: 'pending' | 'approved' | 'spam'; // Trạng thái kiểm duyệt
  createdAt: Date;
}

const CommentSchema = new Schema<IComment>({
  storyId: { type: Schema.Types.ObjectId, ref: 'Story', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, trim: true },
  status: { type: String, enum: ['pending', 'approved', 'spam'], default: 'pending' }
}, { timestamps: true });

export default model<IComment>('Comment', CommentSchema);