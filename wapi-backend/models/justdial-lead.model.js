import mongoose from 'mongoose';

const justdialLeadSchema = new mongoose.Schema({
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
  lead_id: {
    type: String,
    default: null,
    index: true
  },
  caller_name: {
    type: String,
    default: 'Justdial Caller'
  },
  caller_mobile: {
    type: String,
    required: true
  },
  caller_email: {
    type: String,
    default: null
  },
  category: {
    type: String,
    default: null
  },
  city: {
    type: String,
    default: null
  },
  area: {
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

const JustdialLead = mongoose.models.JustdialLead || mongoose.model('JustdialLead', justdialLeadSchema);
export default JustdialLead;
