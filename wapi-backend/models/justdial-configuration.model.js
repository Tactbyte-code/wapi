import mongoose from 'mongoose';

const justdialConfigurationSchema = new mongoose.Schema({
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
  webhook_token: {
    type: String,
    required: true,
    unique: true
  },
  is_active: {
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
    default: 'Justdial Lead'
  }
}, { timestamps: true });

const JustdialConfiguration = mongoose.models.JustdialConfiguration || mongoose.model('JustdialConfiguration', justdialConfigurationSchema);
export default JustdialConfiguration;
