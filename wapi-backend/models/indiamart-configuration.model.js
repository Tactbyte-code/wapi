import mongoose from 'mongoose';

const indiamartConfigurationSchema = new mongoose.Schema({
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
  glusr_crm_key: {
    type: String,
    trim: true,
    default: null
  },
  mobile_number: {
    type: String,
    trim: true,
    default: null
  },
  is_active: {
    type: Boolean,
    default: true
  },
  auto_sync: {
    type: Boolean,
    default: true
  },
  auto_send_template: {
    type: Boolean,
    default: false
  },
  template_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Template',
    default: null
  },
  assigned_agent_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  tag_name: {
    type: String,
    default: 'IndiaMart Lead'
  },
  last_sync_time: {
    type: Date,
    default: null
  },
  last_sync_status: {
    type: String,
    enum: ['idle', 'success', 'error'],
    default: 'idle'
  },
  last_error_message: {
    type: String,
    default: null
  }
}, { timestamps: true });

const IndiamartConfiguration = mongoose.models.IndiamartConfiguration || mongoose.model('IndiamartConfiguration', indiamartConfigurationSchema);
export default IndiamartConfiguration;
