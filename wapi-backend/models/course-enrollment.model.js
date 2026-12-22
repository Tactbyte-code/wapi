import mongoose from 'mongoose';

const courseEnrollmentSchema = new mongoose.Schema({
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
    index: true
  },
  course_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true
  },
  workspace_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    index: true
  },
  creator_user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  payment_status: {
    type: String,
    enum: ['free', 'paid', 'pending'],
    default: 'free'
  },
  payment_transaction_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PaymentTransaction',
    default: null
  },
  payment_method: {
    type: String,
    enum: ['free', 'upi_qr', 'razorpay', 'cashfree', 'manual'],
    default: 'free'
  },
  utr_number: {
    type: String,
    default: ''
  },
  referral_code: {
    type: String,
    default: ''
  },
  amount_paid: {
    type: Number,
    default: 0
  },
  progress_percentage: {
    type: Number,
    default: 0
  },
  is_completed: {
    type: Boolean,
    default: false,
    index: true
  },
  completed_at: {
    type: Date,
    default: null
  },
  certificate_url: {
    type: String,
    default: null
  },
  certificate_issued_at: {
    type: Date,
    default: null
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'course_enrollments'
});

courseEnrollmentSchema.index({ student_id: 1, course_id: 1 }, { unique: true });

export default mongoose.model('CourseEnrollment', courseEnrollmentSchema);
