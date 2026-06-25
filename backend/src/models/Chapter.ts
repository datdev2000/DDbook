import mongoose, { Schema, Document } from 'mongoose';

export interface IChapter extends Document {
  storyId:       mongoose.Types.ObjectId;
  chapterNumber: number;
  title:         string;
  slug:          string;
  content:       string;
  wordCount:     number;
  isVipOnly:     boolean;
  views:         number;
  sourceUrl:     string;
  createdAt:     Date;
  updatedAt:     Date;
}

const ChapterSchema = new Schema<IChapter>(
  {
    storyId:       { type: Schema.Types.ObjectId, ref: 'Story', required: true },
    chapterNumber: { type: Number, required: true },
    title:         { type: String, required: true, trim: true },
    slug:          { type: String, required: true },
    content:       { type: String, required: true },
    wordCount:     { type: Number, default: 0 },
    isVipOnly:     { type: Boolean, default: false },
    views:         { type: Number, default: 0 },
    sourceUrl:     { type: String, default: '' },
  },
  { timestamps: true }
);

// Indexes
ChapterSchema.index({ storyId: 1, chapterNumber: 1 }, { unique: true }); // 1 truyện ko có 2 chương cùng số
ChapterSchema.index({ storyId: 1, slug: 1 }, { unique: true });
ChapterSchema.index({ storyId: 1, isVipOnly: 1 });

// Tự tính wordCount trước khi lưu
ChapterSchema.pre('save', function (next) {
  if (this.isModified('content')) {
    this.wordCount = this.content
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
  }
});

export default mongoose.model<IChapter>('Chapter', ChapterSchema);