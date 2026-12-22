import mongoose from 'mongoose';

const StageAutomationSchema = new mongoose.Schema({
  enabled: { type: Boolean, default: false },
  actionType: { type: String, enum: ['template', 'text'], default: 'template' },
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Template', default: null },
  templateName: { type: String, default: '' },
  messageText: { type: String, default: '' },
  wabaPhoneNumberId: { type: String, default: '' }
}, { _id: false });

const KanbanFunnelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  funnelType: {
    type: String,
    enum: [
      'contact',
      'form_submission',
      'agent',
      'ecommerce_product'
    ],
    required: true,
    index: true
  },

  stages: [{
    _id: { type: mongoose.Schema.Types.ObjectId, default: () => new mongoose.Types.ObjectId() },
    name: { type: String, required: true },
    color: { type: String, default: '#cbd5e0' },
    order: { type: Number, required: true },
    automation: { type: StageAutomationSchema, default: () => ({ enabled: false, actionType: 'template' }) }
  }],

  deletedAt: { type: Date, default: null },
  sort_order: {
    type: Number,
    default: 0
  }

}, { timestamps: true });

KanbanFunnelSchema.index({ userId: 1, funnelType: 1 });

export default mongoose.model('KanbanFunnel', KanbanFunnelSchema);
