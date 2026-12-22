import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  workspace_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    index: true
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    index: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  thumbnail: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: 'General'
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'all'],
    default: 'all'
  },
  pricing_type: {
    type: String,
    enum: ['free', 'one_time'],
    default: 'free'
  },
  price: {
    type: Number,
    default: 0
  },
  discount_price: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'INR'
  },
  payment_gateway_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PaymentGatewayConfig',
    default: null
  },
  upi_id: {
    type: String,
    default: ''
  },
  upi_qr_url: {
    type: String,
    default: ''
  },
  payment_mode: {
    type: String,
    enum: ['upi', 'gateway', 'both'],
    default: 'upi'
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft',
    index: true
  },
  certificate_enabled: {
    type: Boolean,
    default: true
  },
  certificate_template_type: {
    type: String,
    enum: ['navy_gold', 'ivory_bronze', 'minimal_light', 'custom'],
    default: 'navy_gold'
  },
  certificate_sample_student_name: {
    type: String,
    default: 'John Doe'
  },
  certificate_custom_bg: {
    type: String,
    default: ''
  },
  certificate_signatory_name: {
    type: String,
    default: 'Authorized Instructor'
  },
  certificate_signatory_title: {
    type: String,
    default: 'Certified Instructor'
  },
  certificate_academy_name: {
    type: String,
    default: ''
  },
  certificate_signature_url: {
    type: String,
    default: ''
  },
  certificate_custom_date: {
    type: String,
    default: ''
  },
  certificate_name_y: {
    type: Number,
    default: 320
  },
  certificate_name_size: {
    type: Number,
    default: 46
  },
  certificate_name_color: {
    type: String,
    default: '#111827'
  },
  certificate_date_y: {
    type: Number,
    default: 540
  },
  certificate_date_size: {
    type: Number,
    default: 16
  },
  certificate_date_color: {
    type: String,
    default: '#374151'
  },
  certificate_date_align: {
    type: String,
    default: 'center'
  },
  affiliate_settings: {
    enabled: {
      type: Boolean,
      default: false
    },
    commission_type: {
      type: String,
      enum: ['percentage', 'flat'],
      default: 'percentage'
    },
    commission_rate: {
      type: Number,
      default: 20
    },
    cookie_days: {
      type: Number,
      default: 30
    }
  },
  whatsapp_welcome_message: {
    type: String,
    default: ''
  },
  deleted_at: {
    type: Date,
    default: null,
    index: true
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'courses'
});

courseSchema.index({ user_id: 1, deleted_at: 1 });
courseSchema.index({ slug: 1, deleted_at: 1 });

export default mongoose.model('Course', courseSchema);
