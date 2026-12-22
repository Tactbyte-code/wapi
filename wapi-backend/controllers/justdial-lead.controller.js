import crypto from 'crypto';
import mongoose from 'mongoose';
import JustdialConfiguration from '../models/justdial-configuration.model.js';
import JustdialLead from '../models/justdial-lead.model.js';
import { Contact, Template, User, Workspace } from '../models/index.js';
import UnifiedWhatsAppService from '../services/whatsapp/unified-whatsapp.service.js';

const normalizePhone = (phone) => {
  if (!phone) return null;
  let digits = String(phone).replace(/\D/g, '');
  if (digits.length === 10) {
    digits = '91' + digits;
  } else if (digits.length === 12 && digits.startsWith('91')) {
    // already 91...
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = '91' + digits.substring(1);
  }
  return digits;
};

export const getConfig = async (req, res) => {
  try {
    let workspaceId = req.headers['x-workspace-id'] || req.user.current_workspace_id || req.user.workspace_id;
    if (!workspaceId) {
      const ws = await Workspace.findOne({ $or: [{ owner_id: req.user._id }, { 'members.user_id': req.user._id }] });
      if (ws) workspaceId = ws._id;
    }
    let config = await JustdialConfiguration.findOne({ workspace_id: workspaceId });

    if (!config) {
      const token = crypto.randomBytes(16).toString('hex');
      config = await JustdialConfiguration.create({
        workspace_id: workspaceId,
        user_id: req.user._id,
        webhook_token: token,
        is_active: true
      });
    }

    const templates = await Template.find({
      workspace_id: workspaceId,
      status: 'APPROVED'
    }).select('_id template_name language category').lean();

    const agents = await User.find({
      $or: [{ current_workspace_id: workspaceId }, { _id: req.user._id }]
    }).select('_id name email').lean();

    const totalLeads = await JustdialLead.countDocuments({ workspace_id: workspaceId });
    const webhookUrl = `https://api.profiterasoft.com/api/justdial/webhook/${config.webhook_token}`;

    return res.json({
      success: true,
      config,
      webhookUrl,
      templates,
      agents,
      totalLeads
    });
  } catch (err) {
    console.error('Error fetching Justdial config:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const saveConfig = async (req, res) => {
  try {
    let workspaceId = req.headers['x-workspace-id'] || req.user.current_workspace_id || req.user.workspace_id;
    if (!workspaceId) {
      const ws = await Workspace.findOne({ $or: [{ owner_id: req.user._id }, { 'members.user_id': req.user._id }] });
      if (ws) workspaceId = ws._id;
    }
    const { is_active, auto_send_template, template_id, assigned_agent_id, tag_name } = req.body;

    const config = await JustdialConfiguration.findOneAndUpdate(
      { workspace_id: workspaceId },
      {
        is_active: is_active ?? true,
        auto_send_template: auto_send_template ?? false,
        template_id: template_id || null,
        assigned_agent_id: assigned_agent_id || null,
        tag_name: tag_name || 'Justdial Lead',
        user_id: req.user._id
      },
      { new: true }
    );

    return res.json({ success: true, message: 'Justdial settings saved successfully', config });
  } catch (err) {
    console.error('Error saving Justdial config:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const handleWebhook = async (req, res) => {
  try {
    const { token } = req.params;
    const config = await JustdialConfiguration.findOne({ webhook_token: token, is_active: true });

    if (!config) {
      console.warn(`[Justdial Webhook] Token ${token} not found or inactive`);
      return res.status(404).json({ status: 'ERROR', message: 'Invalid or inactive webhook URL' });
    }

    const payload = req.method === 'POST' ? req.body : req.query;
    console.log(`[Justdial Webhook] Ingestion:`, JSON.stringify(payload));

    const rawMobile = payload.mobile || payload.caller_mobile || payload.phone || payload.contact || payload.lead_mobile;
    const phone = normalizePhone(rawMobile);
    if (!phone) {
      return res.status(400).json({ status: 'ERROR', message: 'Valid mobile number not found in payload' });
    }

    const callerName = payload.name || payload.caller_name || payload.customer_name || 'Justdial Caller';
    const category = payload.category || payload.service || payload.lead_category || 'Inquiry';
    const city = payload.city || payload.caller_city || '';
    const area = payload.area || payload.location || '';
    const leadId = payload.leadid || payload.id || payload.lead_id || `JD_${Date.now()}`;

    // 1. Upsert Contact
    let contact = await Contact.findOne({
      workspace_id: config.workspace_id,
      phone_number: phone
    });

    if (!contact) {
      contact = await Contact.create({
        workspace_id: config.workspace_id,
        user_id: config.user_id,
        created_by: config.user_id,
        name: callerName,
        phone_number: phone,
        source: 'justdial',
        status: 'lead',
        type: 'lead',
        custom_fields: {
          city: city,
          service_category: category
        }
      });
    }

    // 2. Fire Auto-Reply WhatsApp Template if enabled
    let templateSent = false;
    let templateName = null;

    if (config.auto_send_template && config.template_id) {
      try {
        const template = await Template.findById(config.template_id).lean();
        if (template) {
          templateName = template.template_name;
          const variables = {
            '1': callerName,
            '2': category
          };

          console.log(`[Justdial] 🚀 Sending WhatsApp template "${templateName}" to ${phone}`);
          await UnifiedWhatsAppService.sendMessage(config.user_id, {
            recipientNumber: phone,
            messageType: 'template',
            templateName: template.template_name,
            templateId: template._id,
            templateVariables: variables,
            languageCode: template.language || 'en_US'
          });
          templateSent = true;
        }
      } catch (sendErr) {
        console.error(`[Justdial] ❌ WhatsApp send failed:`, sendErr.message);
      }
    }

    // 3. Save Lead Log
    await JustdialLead.create({
      workspace_id: config.workspace_id,
      user_id: config.user_id,
      lead_id: String(leadId),
      caller_name: callerName,
      caller_mobile: phone,
      category: category,
      city: city,
      area: area,
      raw_payload: payload,
      contact_id: contact._id,
      template_sent: templateSent,
      template_name: templateName,
      status: 'processed'
    });

    return res.json({ status: 'SUCCESS', message: 'Lead captured and processed' });
  } catch (err) {
    console.error('Error in Justdial webhook handler:', err);
    return res.status(500).json({ status: 'ERROR', message: err.message });
  }
};

export const getLeads = async (req, res) => {
  try {
    let workspaceId = req.headers['x-workspace-id'] || req.user.current_workspace_id || req.user.workspace_id;
    if (!workspaceId) {
      const ws = await Workspace.findOne({ $or: [{ owner_id: req.user._id }, { 'members.user_id': req.user._id }] });
      if (ws) workspaceId = ws._id;
    }
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [leads, total] = await Promise.all([
      JustdialLead.find({ workspace_id: workspaceId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      JustdialLead.countDocuments({ workspace_id: workspaceId })
    ]);

    return res.json({
      success: true,
      leads,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Error fetching Justdial leads:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
