import axios from 'axios';
import mongoose from 'mongoose';
import IndiamartConfiguration from '../models/indiamart-configuration.model.js';
import IndiamartLead from '../models/indiamart-lead.model.js';
import { Contact, Template, User, Workspace } from '../models/index.js';
import UnifiedWhatsAppService from '../services/whatsapp/unified-whatsapp.service.js';

// Helper: Normalize Indian phone numbers to E.164 (without +)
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

// Helper: Process single inquiry from IndiaMart
export const processIndiaMartQuery = async (query, config, workspaceId, userId) => {
  const queryId = query.UNIQUE_QUERY_ID || query.QUERY_ID || query.unique_query_id;
  if (!queryId) return { success: false, reason: 'missing_query_id' };

  // Check duplicate
  const existing = await IndiamartLead.findOne({ workspace_id: workspaceId, query_id: String(queryId) });
  if (existing) return { success: false, reason: 'duplicate', lead: existing };

  const rawPhone = query.SENDER_MOBILE || query.SENDER_PHONE || query.sender_mobile || query.mobile;
  const phone = normalizePhone(rawPhone);
  if (!phone) return { success: false, reason: 'invalid_phone' };

  const senderName = query.SENDER_NAME || query.sender_name || 'IndiaMart Buyer';
  const productName = query.QUERY_PRODUCT_NAME || query.SUBJECT || query.subject || query.product_name || 'General Inquiry';
  const queryMessage = query.QUERY_MESSAGE || query.message || '';
  const city = query.SENDER_CITY || query.city || '';
  const state = query.SENDER_STATE || query.state || '';
  const email = query.SENDER_EMAIL || query.email || null;

  // 1. Upsert Contact
  let contact = await Contact.findOne({
    workspace_id: workspaceId,
    phone_number: phone
  });

  if (!contact) {
    contact = await Contact.create({
      workspace_id: workspaceId,
      user_id: userId,
      created_by: userId,
      name: senderName,
      phone_number: phone,
      email: email,
      source: 'indiamart',
      status: 'lead',
      type: 'lead',
      custom_fields: {
        city: city,
        product_inquired: productName
      }
    });
  } else {
    contact.name = senderName || contact.name;
    if (email && !contact.email) contact.email = email;
    contact.status = 'lead';
    await contact.save();
  }

  // 2. Fire Auto-Reply Template if configured
  let templateSent = false;
  let templateName = null;

  if (config.auto_send_template && config.template_id) {
    try {
      const template = await Template.findById(config.template_id).lean();
      if (template) {
        templateName = template.template_name;
        const variables = {
          '1': senderName,
          '2': productName
        };

        console.log(`[IndiaMart] 🚀 Sending WhatsApp template "${templateName}" to ${phone}`);
        await UnifiedWhatsAppService.sendMessage(userId, {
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
      console.error(`[IndiaMart] ❌ WhatsApp send failed:`, sendErr.message);
    }
  }

  // 3. Save Lead record
  const leadLog = await IndiamartLead.create({
    workspace_id: workspaceId,
    user_id: userId,
    query_id: String(queryId),
    sender_name: senderName,
    sender_mobile: phone,
    sender_email: email,
    subject: query.SUBJECT || '',
    product_name: productName,
    query_message: queryMessage,
    city: city,
    state: state,
    raw_payload: query,
    contact_id: contact._id,
    template_sent: templateSent,
    template_name: templateName,
    status: 'processed'
  });

  return { success: true, lead: leadLog };
};

export const getConfig = async (req, res) => {
  try {
    let workspaceId = req.headers['x-workspace-id'] || req.user.current_workspace_id || req.user.workspace_id;
    if (!workspaceId) {
      const ws = await Workspace.findOne({ $or: [{ owner_id: req.user._id }, { 'members.user_id': req.user._id }] });
      if (ws) workspaceId = ws._id;
    }
    let config = await IndiamartConfiguration.findOne({ workspace_id: workspaceId });
    if (!config) {
      config = await IndiamartConfiguration.create({
        workspace_id: workspaceId,
        user_id: req.user._id,
        is_active: false
      });
    }

    const templates = await Template.find({
      workspace_id: workspaceId,
      status: 'APPROVED'
    }).select('_id template_name language category').lean();

    const agents = await User.find({
      $or: [{ current_workspace_id: workspaceId }, { _id: req.user._id }]
    }).select('_id name email').lean();

    const totalLeads = await IndiamartLead.countDocuments({ workspace_id: workspaceId });

    const pushWebhookUrl = `https://api.profiterasoft.com/api/indiamart/webhook/${workspaceId}`;
    return res.json({
      success: true,
      config,
      pushWebhookUrl,
      templates,
      agents,
      totalLeads
    });
  } catch (err) {
    console.error('Error fetching IndiaMart config:', err);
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
    const { glusr_crm_key, mobile_number, is_active, auto_sync, auto_send_template, template_id, assigned_agent_id, tag_name } = req.body;

    const config = await IndiamartConfiguration.findOneAndUpdate(
      { workspace_id: workspaceId },
      {
        glusr_crm_key,
        mobile_number,
        is_active: is_active ?? true,
        auto_sync: auto_sync ?? true,
        auto_send_template: auto_send_template ?? false,
        template_id: template_id || null,
        assigned_agent_id: assigned_agent_id || null,
        tag_name: tag_name || 'IndiaMart Lead',
        user_id: req.user._id
      },
      { upsert: true, new: true }
    );

    return res.json({ success: true, message: 'IndiaMart configuration saved successfully', config });
  } catch (err) {
    console.error('Error saving IndiaMart config:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const syncNow = async (req, res) => {
  try {
    let workspaceId = req.headers['x-workspace-id'] || req.user.current_workspace_id || req.user.workspace_id;
    if (!workspaceId) {
      const ws = await Workspace.findOne({ $or: [{ owner_id: req.user._id }, { 'members.user_id': req.user._id }] });
      if (ws) workspaceId = ws._id;
    }
    const config = await IndiamartConfiguration.findOne({ workspace_id: workspaceId });

    if (!config || !config.glusr_crm_key) {
      return res.status(400).json({ success: false, message: 'Please enter and save your IndiaMart CRM Key first' });
    }

    const crmKey = config.glusr_crm_key.trim();
    // Official IndiaMART v2 Pull API endpoint with v1 fallback
    const v2Url = `https://mapi.indiamart.com/wservce/crm/crmListing/v2/?glusr_crm_key=${crmKey}`;
    const v1Url = `https://mapi.indiamart.com/wservce/enquiry/listing/GLUSR_MOBILE_KEY/${crmKey}/`;

    console.log(`[IndiaMart Sync] Calling Official v2 API for workspace ${workspaceId}...`);
    let apiResp;
    try {
      apiResp = await axios.get(v2Url, { timeout: 15000 });
      // If v2 returns error or empty, try v1
      if (!apiResp.data || (apiResp.data.STATUS !== 'SUCCESS' && apiResp.data.CODE !== 200 && apiResp.data.CODE !== '200')) {
        console.log(`[IndiaMart Sync] v2 returned status ${apiResp.data?.STATUS}, trying v1 fallback...`);
        apiResp = await axios.get(v1Url, { timeout: 15000 });
      }
    } catch (apiErr) {
      try {
        console.log(`[IndiaMart Sync] v2 error (${apiErr.message}), trying v1 fallback...`);
        apiResp = await axios.get(v1Url, { timeout: 15000 });
      } catch (fallbackErr) {
        config.last_sync_status = 'error';
        config.last_error_message = fallbackErr.message;
        await config.save();
        return res.status(502).json({ success: false, message: `IndiaMart API error: ${fallbackErr.message}` });
      }
    }

    const data = apiResp.data;
    if (!data || (data.STATUS !== 'SUCCESS' && data.CODE !== 200 && data.CODE !== '200')) {
      config.last_sync_status = 'error';
      config.last_error_message = data?.MESSAGE || 'Failed response from IndiaMart';
      await config.save();
      return res.status(400).json({ success: false, message: config.last_error_message, raw: data });
    }

    const records = Array.isArray(data.RESPONSE) ? data.RESPONSE : [];
    let syncedCount = 0;
    let duplicateCount = 0;

    for (const record of records) {
      const resItem = await processIndiaMartQuery(record, config, workspaceId, req.user._id);
      if (resItem.success) syncedCount++;
      else if (resItem.reason === 'duplicate') duplicateCount++;
    }

    config.last_sync_time = new Date();
    config.last_sync_status = 'success';
    config.last_error_message = null;
    await config.save();

    return res.json({
      success: true,
      message: `Sync complete! ${syncedCount} new leads imported, ${duplicateCount} already existed.`,
      syncedCount,
      duplicateCount,
      totalFetched: records.length
    });
  } catch (err) {
    console.error('Error during IndiaMart sync:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const handlePushWebhook = async (req, res) => {
  try {
    const { workspace_id } = req.params;
    const config = await IndiamartConfiguration.findOne({ workspace_id, is_active: true });
    if (!config) {
      return res.status(404).json({ error: 'Active IndiaMart configuration not found for this workspace' });
    }

    const payload = req.body || req.query;
    console.log(`[IndiaMart Push] Received for workspace ${workspace_id}:`, JSON.stringify(payload));

    const queries = Array.isArray(payload) ? payload : (payload.RESPONSE || [payload]);
    for (const q of queries) {
      await processIndiaMartQuery(q, config, workspace_id, config.user_id);
    }

    return res.json({ status: 'SUCCESS', message: 'Inquiries processed' });
  } catch (err) {
    console.error('Error in IndiaMart push webhook:', err);
    return res.status(500).json({ error: err.message });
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
      IndiamartLead.find({ workspace_id: workspaceId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      IndiamartLead.countDocuments({ workspace_id: workspaceId })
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
    console.error('Error fetching IndiaMart leads:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
