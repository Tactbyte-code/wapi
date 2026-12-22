import mongoose from 'mongoose';

const courseAffiliateSchema = new mongoose.Schema({
  course_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true
  },
  creator_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  promoter_name: {
    type: String,
    required: true,
    trim: true
  },
  promoter_email: {
    type: String,
    trim: true,
    lowercase: true,
    default: ''
  },
  promoter_phone: {
    type: String,
    required: true,
    trim: true
  },
  affiliate_code: {
    type: String,
    required: true,
    uppercase: true,
    trim: true,
    index: true
  },
  clicks_count: {
    type: Number,
    default: 0
  },
  conversions_count: {
    type: Number,
    default: 0
  },
  total_earned: {
    type: Number,
    default: 0
  },
  paid_amount: {
    type: Number,
    default: 0
  },
  pending_amount: {
    type: Number,
    default: 0
  },
  payout_upi: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'paused'],
    default: 'active'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'course_affiliates'
});

courseAffiliateSchema.index({ course_id: 1, affiliate_code: 1 }, { unique: true });
courseAffiliateSchema.index({ promoter_phone: 1, course_id: 1 });

export default mongoose.model('CourseAffiliate', courseAffiliateSchema);
