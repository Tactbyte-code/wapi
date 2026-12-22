import mongoose from 'mongoose';

const courseAffiliateReferralSchema = new mongoose.Schema({
  affiliate_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CourseAffiliate',
    required: true,
    index: true
  },
  course_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true
  },
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contact',
    default: null
  },
  student_name: {
    type: String,
    default: ''
  },
  student_phone: {
    type: String,
    default: ''
  },
  order_amount: {
    type: Number,
    default: 0
  },
  commission_amount: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'paid'],
    default: 'approved'
  },
  paid_at: {
    type: Date,
    default: null
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'course_affiliate_referrals'
});

courseAffiliateReferralSchema.index({ affiliate_id: 1, createdAt: -1 });

export default mongoose.model('CourseAffiliateReferral', courseAffiliateReferralSchema);
