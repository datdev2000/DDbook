import { Schema, model, Document } from 'mongoose';

export interface IStory extends Document {
  title: string;
  slug: string;
  author: string;
  description: string;
  coverImage: string;
  genres: string[];
  status: 'Đang ra' | 'Full';
  isVip: boolean;
  views: number;
  crawlerSource?: string;
  createdAt: Date;
  updatedAt: Date;
  // Virtual
  chaptersCount?: number;
}

const StorySchema = new Schema<IStory>(
  {
    title:        { type: String, required: true, trim: true },
    slug:         { type: String, required: true, unique: true },
    author:       { type: String, required: true, default: 'Ẩn danh' },
    description:  { type: String, default: 'Chưa có mô tả' },
    coverImage:   { type: String, default: '' },
    genres:       [{ type: String }],
    status:       { type: String, enum: ['Đang ra', 'Full'], default: 'Đang ra' },
    isVip:        { type: Boolean, default: false },
    views:        { type: Number, default: 0 },
    crawlerSource:{ type: String, default: null },
  },
  {
    timestamps: true,
    toJSON:   { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
StorySchema.index({ slug: 1 });
StorySchema.index({ status: 1 });
StorySchema.index({ genres: 1 });
StorySchema.index({ views: -1 });
StorySchema.index({ updatedAt: -1 });
StorySchema.index({ title: 'text', author: 'text' }); // Full-text search

// Virtual: đếm số chương liên kết
StorySchema.virtual('chaptersCount', {
  ref:        'Chapter',
  localField: '_id',
  foreignField:'storyId',
  count:      true,
});

export default model<IStory>('Story', StorySchema);