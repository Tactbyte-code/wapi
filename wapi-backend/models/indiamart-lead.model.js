import mongoose from 'mongoose';

const indiamartLeadSchema = new mongoose.Schema({
  workspace_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true,
    index: true
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  query_id: {
    type: String,
    required: true,
    index: true
  },
  sender_name: {
    type: String,
    default: 'IndiaMart Buyer'
  },
  sender_mobile: {
    type: String,
    required: true
  },
  sender_email: {
    type: String,
    default: null
  },
  subject: {
    type: String,
    default: null
  },
  product_name: {
    type: String,
    default: null
  },
  query_message: {
    type: String,
    default: null
  },
  city: {
    type: String,
    default: null
  },
  state: {
    type: String,
    default: null
  },
  raw_payload: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  contact_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contact',
    default: null
  },
  template_sent: {
    type: Boolean,
    default: false
  },
  template_name: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ['received', 'processed', 'duplicate', 'failed'],
    default: 'received'
  },
  error_message: {
    type: String,
    default: null
  }
}, { timestamps: true });

indiamartLeadSchema.index({ workspace_id: 1, query_id: 1 }, { unique: true });

const IndiamartLead = mongoose.models.IndiamartLead || mongoose.model('IndiamartLead', indiamartLeadSchema);
export default IndiamartLead;
