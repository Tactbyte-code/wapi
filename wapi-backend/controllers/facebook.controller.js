import mongoose from 'mongoose';
import { Setting, FacebookConnection, InstagramConnection, FacebookPage, FacebookAdAccount, WhatsappPhoneNumber, FacebookLeadForm, FacebookLead } from '../models/index.js';
import facebookProvider from '../services/messaging/providers/facebook.provider.js';
import instagramProvider from '../services/messaging/providers/instagram.provider.js';
import crypto from 'crypto';
import axios from 'axios';

const FB_API_VERSION = 'v22.0';


export const fetchAllFacebookPages = async (accessToken, fbUserId, userId) => {
  let allPages = [];

  // 1. Fetch personal / direct pages
  let pagesUrl = `https://graph.facebook.com/${FB_API_VERSION}/me/accounts?access_token=${accessToken}&fields=id,name,access_token,category,picture.type(large),is_verified,instagram_business_account{id,username,name}&limit=100`;
  while (pagesUrl) {
    try {
      const response = await axios.get(pagesUrl);
      const batch = response.data.data || [];
      allPages = [...allPages, ...batch];
      pagesUrl = response.data.paging?.next || null;
    } catch (error) {
      console.error('Error fetching personal pages:', error?.response?.data || error.message);
      break;
    }
  }

  // 2. Fetch pages via granular scopes if me/accounts is empty or missing pages
  try {
    const permRes = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/debug_token`, {
      params: {
        input_token: accessToken,
        access_token: `${process.env.FACEBOOK_APP_ID || '713217531873097'}|${process.env.FACEBOOK_APP_SECRET || 'f5765684665cf8993acd723055cc743b'}`
      }
    });
    const granularScopes = permRes.data?.data?.granular_scopes || [];
    const targetPageIds = new Set();
    for (const gs of granularScopes) {
      if (gs.scope?.startsWith('pages_') && Array.isArray(gs.target_ids)) {
        for (const tid of gs.target_ids) {
          targetPageIds.add(tid);
        }
      }
    }

    for (const pid of targetPageIds) {
      if (!allPages.some(p => p.id === pid)) {
        try {
          const directPageRes = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/${pid}`, {
            params: {
              fields: 'id,name,access_token,category,picture.type(large),is_verified,instagram_business_account{id,username,name}',
              access_token: accessToken
            }
          });
          if (directPageRes.data?.id) {
            allPages.push(directPageRes.data);
          }
        } catch (dpErr) {
          console.warn(`Failed to fetch direct page ${pid}:`, dpErr.response?.data?.error?.message || dpErr.message);
        }
      }
    }
  } catch (permErr) {
    console.warn('Could not inspect granular scopes for target pages:', permErr.message);
  }

  // 3. Fetch pages via businesses
  let businessesUrl = `https://graph.facebook.com/${FB_API_VERSION}/me/businesses?access_token=${accessToken}&fields=id,name&limit=100`;
  let businesses = [];
  while (businessesUrl) {
    try {
      const resp = await axios.get(businessesUrl);
      businesses = [...businesses, ...(resp.data.data || [])];
      businessesUrl = resp.data.paging?.next || null;
    } catch (error) {
      break;
    }
  }

  for (const biz of businesses) {
    let bizPagesUrl = `https://graph.facebook.com/${FB_API_VERSION}/${biz.id}/owned_pages?access_token=${accessToken}&fields=id,name,access_token,category,picture.type(large),is_verified,business,instagram_business_account{id,username,name}&limit=100`;
    while (bizPagesUrl) {
      try {
        const bizResp = await axios.get(bizPagesUrl);
        allPages = [...allPages, ...(bizResp.data.data || [])];
        bizPagesUrl = bizResp.data.paging?.next || null;
      } catch (error) {
        break;
      }
    }
  }

  let foundWabaNo = false;
  try {
    const wabaRes = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/me/whatsapp_business_accounts`, {
      params: { fields: 'id', access_token: accessToken }
    });
    const wabas = wabaRes.data.data || [];
    foundWabaNo = (wabas.length > 0);
  } catch (err) {
  }

  if (!foundWabaNo && userId) {
    const localWaba = await WhatsappPhoneNumber.findOne({ user_id: userId, is_active: true, deleted_at: null }).lean();
    foundWabaNo = !!localWaba;
  }

  const uniquePages = [];
  const pageIds = new Set();

  for (const page of allPages) {
    if (!pageIds.has(page.id)) {
      page.is_whatsapp_connected = foundWabaNo;
      uniquePages.push(page);
      pageIds.add(page.id);
    }
  }

  return uniquePages;
};


export const handleFacebookCallback = async (req, res) => {
  try {
    const { access_token } = req.body;
    const workspaceId = req.body.workspace_id || req.query.workspace_id || req.headers['x-workspace-id'];
    const userId = req.user.owner_id || req.user.id;

    if (!access_token) {
      return res.status(400).json({ success: false, error: 'Access token is required from FB SDK' });
    }

    const metaSettings = await Setting.findOne().lean();
    if (!metaSettings?.app_id || !metaSettings?.app_secret) {
      return res.status(500).json({
        success: false,
        error: 'Meta app configuration not found. Please update App ID and App Secret in Settings.'
      });
    }

    const { app_id, app_secret } = metaSettings;

    let accessToken = access_token;
    console.log("accessToken", accessToken);
    try {
      const longLivedTokenRes = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/oauth/access_token`, {
        params: {
          grant_type: 'fb_exchange_token',
          client_id: app_id,
          client_secret: app_secret,
          fb_exchange_token: accessToken
        }
      });
      accessToken = longLivedTokenRes.data.access_token || accessToken;
    } catch (e) {
      console.warn('Could not exchange for long lived token:', e.message);
    }

    try {
      const appToken = `${app_id}|${app_secret}`;
      const debugRes = await axios.get(`https://graph.facebook.com/debug_token`, {
        params: { input_token: accessToken, access_token: appToken }
      });
      console.log("Granted Scopes:", debugRes.data?.data?.scopes);
      console.log("Granular Scopes:", debugRes.data?.data?.granular_scopes);
      console.log("Token Data Access:", debugRes.data?.data?.data_access_expires_at ? new Date(debugRes.data?.data?.data_access_expires_at * 1000) : "N/A");
    } catch (debugErr) {
      console.warn('Could not debug token:', debugErr?.response?.data || debugErr.message);
    }

    const meRes = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/me`, {
      params: { access_token: accessToken, fields: 'id,name,email' }
    });
    const fbUser = meRes.data;

    const hasValidWorkspace = workspaceId && mongoose.Types.ObjectId.isValid(workspaceId);
    const connQuery = hasValidWorkspace ? { workspace_id: workspaceId } : { workspace_id: null, user_id: userId };

    const connection = await FacebookConnection.findOneAndUpdate(
      connQuery,
      {
        user_id: userId,
        workspace_id: workspaceId || null,
        is_active: true,
        fb_user_id: fbUser.id,
        name: fbUser.name,
        email: fbUser.email,
        long_lived_access_token: accessToken
      },
      { upsert: true, new: true }
    );

    let pages = [];
    let adAccounts = [];
    try {
      pages = await fetchAllFacebookPages(accessToken, fbUser.id, userId);

      let accountsUrl = `https://graph.facebook.com/${FB_API_VERSION}/me/adaccounts?access_token=${accessToken}&fields=id,name,account_id,currency,account_status,funding_source_details,is_prepay_account,balance&limit=100`;
      while (accountsUrl) {
        try {
          const accResp = await axios.get(accountsUrl);
          adAccounts = [...adAccounts, ...(accResp.data.data || [])];
          accountsUrl = accResp.data.paging?.next || null;
        } catch (accErr) {
          console.error('Error fetching ad accounts during callback:', accErr?.response?.data || accErr.message);
          break;
        }
      }

      const validPages = pages.filter(p => !!p.access_token);
      const skippedCount = pages.length - validPages.length;
      if (skippedCount > 0) {
        console.warn(`Skipped ${skippedCount} pages because they were missing access_tokens.`);
      }

      if (validPages.length > 0) {
        await FacebookPage.deleteMany({ connection_id: connection._id });

        const pageDocs = validPages.map(p => ({
          user_id: userId,
          workspace_id: workspaceId || null,
          connection_id: connection._id,
          page_id: p.id,
          page_name: p.name,
          page_access_token: p.access_token,
          category: p.category,
          picture_url: p.picture?.data?.url,
          is_meta_verified: p.is_verified || false,
          business_id: p.business?.id || null,
          is_whatsapp_connected: !!p.is_whatsapp_connected,
          is_instagram_connected: !!p.instagram_business_account?.id,
          instagram_username: p.instagram_business_account?.username || null,
          instagram_account_id: p.instagram_business_account?.id || null,
          is_active: true
        }));

        await FacebookPage.insertMany(pageDocs);

        for (const p of validPages) {
          try {
            await facebookProvider.subscribePageToWebhook(p.id, p.access_token);
            console.log(`[Facebook Callback] Subscribed Page ${p.name} (ID: ${p.id}) to webhooks`);
          } catch (subErr) {
            console.error(`[Facebook Callback] Failed to subscribe Page ${p.name} (ID: ${p.id}):`, subErr.message);
          }
        }

        const instagramPages = validPages.filter(p => !!p.instagram_business_account?.id);
        if (instagramPages.length > 0) {
          for (const p of instagramPages) {
            try {
              await instagramProvider.subscribePageToWebhook(p.id, p.access_token);
              console.log(`[Facebook Callback] Subscribed Instagram linked Page ${p.name} (ID: ${p.id}) to webhooks`);
            } catch (subErr) {
              console.error(`[Facebook Callback] Failed to subscribe Instagram Page ${p.name} (ID: ${p.id}):`, subErr.message);
            }
          }
        }

        connection.pages = validPages.map(p => ({
          page_id: p.id,
          page_name: p.name,
          page_access_token: p.access_token,
          is_active: true
        }));
        await connection.save();
      }

      if (adAccounts.length > 0) {
        const adAccountStatusMap = {
          1: 'Active', 2: 'Disabled', 3: 'Unsettled', 7: 'Pending Review',
          9: 'In Grace Period', 100: 'Pending Closure', 101: 'Test Account', 201: 'Closed'
        };

        const adDocs = adAccounts.map(acc => {
          const hasPaymentMethod = !!(acc.funding_source_details?.id);
          return {
            user_id: userId,
            workspace_id: workspaceId || null,
            connection_id: connection._id,
            ad_account_id: acc.id,
            name: acc.name,
            currency: acc.currency,
            account_status: acc.account_status,
            status_label: adAccountStatusMap[acc.account_status] || 'Unknown',
            has_payment_method: hasPaymentMethod,
            can_create_ads: acc.account_status === 1 && hasPaymentMethod,
            balance: acc.balance,
            is_active: true
          };
        });

        for (const doc of adDocs) {
          try {
            await FacebookAdAccount.findOneAndUpdate(
              { ad_account_id: doc.ad_account_id },
              { $set: doc },
              { upsert: true, new: true }
            );
          } catch (upsertErr) {
            console.error(`Failed to upsert FacebookAdAccount ${doc.ad_account_id}:`, upsertErr.message);
          }
        }
      }
    } catch (pageErr) {
      console.warn('Failed to fetch Facebook pages during connection:', pageErr.message);
    }

    return res.status(200).json({
      success: true,
      message: 'Facebook account linked successfully!',
      pages: pages.length || 0,
      data: pages
    });

  } catch (error) {
    console.error('Error handling Facebook callback:', error?.response?.data || error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Integration Conflict',
        details: 'An active Facebook connection already exists for this account. Please disconnect the current integration before setting up a new one.'
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Failed to complete Facebook setup',
      details: error?.response?.data?.error?.message || error.message
    });
  }
};

export const getFacebookPages = async (req, res) => {
  try {
    const userId = req.user.owner_id || req.user.id;
    const workspaceId = req.query.workspace_id || req.headers['x-workspace-id'];
    const hasValidWorkspace = workspaceId && mongoose.Types.ObjectId.isValid(workspaceId);

    const query = hasValidWorkspace ? { workspace_id: workspaceId, is_active: true } : { user_id: userId, workspace_id: null, is_active: true };
    const connection = await FacebookConnection.findOne(query).lean();

    const pageQuery = hasValidWorkspace ? { workspace_id: workspaceId, is_active: true } : (connection ? { connection_id: connection._id, is_active: true } : { user_id: userId, is_active: true });
    let pages = await FacebookPage.find(pageQuery).select('-page_access_token').lean();

    if (connection?.default_page_id) {
      pages = pages.map(page => ({
        ...page,
        is_default: page._id.toString() === connection.default_page_id.toString()
      }));
    }

    return res.status(200).json({
      success: true,
      isConnected: !!connection,
      data: pages
    });
  } catch (error) {
    console.error('Error fetching Facebook pages:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch Facebook pages',
      details: error.message
    });
  }
};

export const syncFacebookPages = async (req, res) => {
  try {
    const userId = req.user.owner_id || req.user.id;
    const workspaceId = req.body.workspace_id || req.query.workspace_id || req.headers['x-workspace-id'];
    const hasValidWorkspace = workspaceId && mongoose.Types.ObjectId.isValid(workspaceId);

    const query = hasValidWorkspace ? { workspace_id: workspaceId, is_active: true } : { user_id: userId, workspace_id: null, is_active: true };
    const connection = await FacebookConnection.findOne(query);
    if (!connection) {
      return res.status(404).json({ success: false, error: 'No active Facebook connection found' });
    }

    const pages = await fetchAllFacebookPages(connection.long_lived_access_token, connection.fb_user_id, userId);
    const validPages = pages.filter(p => !!p.access_token);

    if (validPages.length > 0) {
      await FacebookPage.deleteMany({ connection_id: connection._id });

      const pageDocs = validPages.map(p => ({
        user_id: userId,
        workspace_id: connection.workspace_id || workspaceId || null,
        connection_id: connection._id,
        page_id: p.id,
        page_name: p.name,
        page_access_token: p.access_token,
        category: p.category,
        picture_url: p.picture?.data?.url,
        is_meta_verified: p.is_verified || false,
        business_id: p.business?.id || null,
        is_whatsapp_connected: !!p.is_whatsapp_connected,
        is_instagram_connected: !!p.instagram_business_account?.id,
        instagram_username: p.instagram_business_account?.username || null,
        instagram_account_id: p.instagram_business_account?.id || null,
        is_active: true
      }));

      await FacebookPage.insertMany(pageDocs);

      for (const p of validPages) {
        try {
          await facebookProvider.subscribePageToWebhook(p.id, p.access_token);
          console.log(`[Facebook Sync] Subscribed Page ${p.name} (ID: ${p.id}) to webhooks`);
        } catch (subErr) {
          console.error(`[Facebook Sync] Failed to subscribe Page ${p.name} (ID: ${p.id}):`, subErr.message);
        }
      }

      const instagramPages = validPages.filter(p => !!p.instagram_business_account?.id);
      if (instagramPages.length > 0) {
        for (const p of instagramPages) {
          try {
            await instagramProvider.subscribePageToWebhook(p.id, p.access_token);
            console.log(`[Facebook Sync] Subscribed Instagram Page ${p.name} (ID: ${p.id}) to webhooks`);
          } catch (subErr) {
            console.error(`[Facebook Sync] Failed to subscribe Instagram Page ${p.name} (ID: ${p.id}):`, subErr.message);
          }
        }
      }

      connection.pages = validPages.map(p => ({
        page_id: p.id,
        page_name: p.name,
        page_access_token: p.access_token,
        is_active: true
      }));
      await connection.save();
    } else {
      await FacebookPage.deleteMany({ connection_id: connection._id });
      connection.pages = [];
      await connection.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Facebook pages synchronized successfully!',
      count: pages.length
    });

  } catch (error) {
    console.error('Error synchronizing Facebook pages:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to synchronize Facebook pages',
      details: error.message
    });
  }
};

export const syncLinkedSocialAccounts = async (req, res) => {
  try {
    const userId = req.user.owner_id || req.user.id;
    const workspaceId = req.query.workspace_id || req.headers['x-workspace-id'];
    const hasValidWorkspace = workspaceId && mongoose.Types.ObjectId.isValid(workspaceId);

    const query = hasValidWorkspace ? { workspace_id: workspaceId, is_active: true } : { user_id: userId, workspace_id: null, is_active: true };
    const connection = await FacebookConnection.findOne(query);
    if (!connection) {
      return res.status(404).json({ success: false, error: 'No active Facebook connection found' });
    }

    const localPages = await FacebookPage.find({ connection_id: connection._id, is_active: true });
    if (localPages.length === 0) {
      return res.status(404).json({ success: false, error: 'No Facebook pages found to sync.' });
    }

    let updatedPages = 0;
    const activeWaba = await WhatsappPhoneNumber.findOne({ user_id: userId, is_active: true, deleted_at: null }).lean();

    let globalWhatsappConnected = false;
    try {
      const wabaRes = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/me/whatsapp_business_accounts`, {
        params: { fields: 'id', access_token: connection.long_lived_access_token }
      });
      globalWhatsappConnected = (wabaRes.data.data || []).length > 0;
    } catch (e) {
    }

    if (!globalWhatsappConnected && activeWaba) {
      globalWhatsappConnected = true;
    }

    const instagramPages = [];

    for (const page of localPages) {
      try {
        const response = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/${page.page_id}`, {
          params: {
            fields: 'business,instagram_business_account{id,username}',
            access_token: page.page_access_token || connection.long_lived_access_token
          }
        });

        const pageData = response.data;
        const businessId = pageData.business?.id;
        const hasInstagram = !!pageData.instagram_business_account?.id;
        const instagramUsername = pageData.instagram_business_account?.username || null;
        const instagramAccountId = pageData.instagram_business_account?.id || null;

        await FacebookPage.findByIdAndUpdate(page._id, {
          is_instagram_connected: hasInstagram,
          instagram_username: instagramUsername,
          instagram_account_id: instagramAccountId,
          is_whatsapp_connected: globalWhatsappConnected,
          business_id: businessId
        });

        if (hasInstagram) {
          instagramPages.push({
            page_id: page.page_id,
            page_name: page.page_name,
            page_access_token: page.page_access_token || connection.long_lived_access_token,
            instagram_account_id: instagramAccountId,
            instagram_username: instagramUsername || 'instagram_user',
            is_active: true
          });
        }

        updatedPages++;
      } catch (err) {
        console.warn(`Failed to sync Instagram/Business for page ${page.page_id}:`, err?.response?.data || err.message);
      }
    }

    if (instagramPages.length > 0) {
      for (const p of instagramPages) {
        try {
          await instagramProvider.subscribePageToWebhook(p.page_id, p.page_access_token);
          console.log(`[Facebook Sync] Subscribed Instagram Page ${p.page_name} (ID: ${p.page_id}) to webhooks`);
        } catch (subErr) {
          console.error(`[Facebook Sync] Failed to subscribe Instagram Page ${p.page_name} (ID: ${p.page_id}):`, subErr.message);
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Linked social accounts synced successfully',
      pages_checked: localPages.length,
      pages_updated: updatedPages
    });

  } catch (error) {
    console.error('Error syncing linked social accounts:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to sync linked social accounts',
      details: error.message
    });
  }
};

export const updateFacebookDefaults = async (req, res) => {
  try {
    const userId = req.user.owner_id || req.user.id;
    const { default_page_id, workspace_id } = req.body;
    const hasValidWorkspace = workspace_id && mongoose.Types.ObjectId.isValid(workspace_id);

    const query = hasValidWorkspace ? { workspace_id, is_active: true } : { user_id: userId, workspace_id: null, is_active: true };
    const connection = await FacebookConnection.findOneAndUpdate(
      query,
      {
        $set: {
          default_page_id: default_page_id || null
        }
      },
      { new: true }
    );

    if (!connection) {
      return res.status(404).json({ success: false, error: 'No active Facebook connection found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Facebook defaults updated successfully',
      data: {
        default_page_id: connection.default_page_id
      }
    });

  } catch (error) {
    console.error('Error updating Facebook defaults:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update Facebook defaults',
      details: error.message
    });
  }
};

export const disconnectFacebookPage = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.owner_id || req.user.id;
    const workspaceId = req.query.workspace_id || req.headers['x-workspace-id'];
    const hasValidWorkspace = workspaceId && mongoose.Types.ObjectId.isValid(workspaceId);

    const query = { _id: id, user_id: userId };
    if (hasValidWorkspace) {
      query.workspace_id = workspaceId;
    }

    const page = await FacebookPage.findOne(query);
    if (!page) {
      return res.status(404).json({ success: false, error: 'Facebook page not found or unauthorized' });
    }

    if (page.page_access_token) {
      try {
        await facebookProvider.unsubscribePageToWebhook(page.page_id, page.page_access_token);
      } catch (err) {
        console.warn('Could not unsubscribe webhook from facebook page:', err.message);
      }
    }

    const formDocs = await FacebookLeadForm.find({ facebook_page_id: id });
    const formIds = formDocs.map(f => f._id);

    await FacebookLead.deleteMany({ lead_form_id: { $in: formIds } });
    await FacebookLeadForm.deleteMany({ facebook_page_id: id });

    const connection = await FacebookConnection.findById(page.connection_id);

    await FacebookPage.findByIdAndDelete(id);

    res.status(200).json({ success: true, message: 'Facebook page disconnected successfully' });
  } catch (error) {
    console.error('Error disconnecting facebook page:', error);
    res.status(500).json({ success: false, error: 'Failed to disconnect facebook page' });
  }
};


const PAGE_DETAIL_FIELDS = 'id,name,category,picture.type(large),is_verified,instagram_business_account{id,username,name}';
const PAGE_WITH_TOKEN_FIELDS = 'id,name,access_token,category,picture.type(large),is_verified,instagram_business_account{id,username,name}';
const IG_ACCOUNT_FIELDS = 'id,username,name,profile_picture_url';

/**
 * Normalizes a direct Instagram Graph account node into the shape expected by connectManualFacebookPage.
 */
const buildInstagramOnlyPageData = (igNode) => ({
  id: igNode.user_id || igNode.id,
  name: igNode.name || igNode.username || 'Instagram Account',
  category: 'Instagram Business',
  picture: igNode.profile_picture_url ? { data: { url: igNode.profile_picture_url } } : undefined,
  is_verified: false,
  instagram_business_account: {
    id: igNode.user_id || igNode.id,
    username: igNode.username,
    name: igNode.name
  }
});

/**
 * Checks whether a Meta Graph API error indicates querying a Page-only field
 * (like `category`) on a non-Page node such as a User, System User, or IG User.
 */
const isNonPageNodeFieldError = (graphErr) => {
  const errData = graphErr?.response?.data?.error;
  if (!errData) return false;
  const msg = String(errData.message || '');
  return errData.code === 100 && (
    msg.includes('nonexisting field (category)') ||
    msg.includes('nonexisting field (instagram_business_account)')
  );
};

/**
 * Resolves accessible Facebook Pages from a User or System User token,
 * including `/me/assigned_pages` for Meta Business System Users.
 */
const discoverPagesFromToken = async (cleanToken, userId) => {
  const pages = await fetchAllFacebookPages(cleanToken, null, userId);
  if (pages.length > 0) return pages;

  // System User tokens often expose pages via `/me/assigned_pages`
  try {
    const assignedRes = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/me/assigned_pages`, {
      params: {
        access_token: cleanToken,
        fields: PAGE_DETAIL_FIELDS,
        limit: 100
      }
    });
    const assigned = assignedRes.data?.data || [];
    for (const p of assigned) {
      try {
        const tokenRes = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/${p.id}`, {
          params: { access_token: cleanToken, fields: 'access_token' }
        });
        if (tokenRes.data?.access_token) {
          p.access_token = tokenRes.data.access_token;
        }
      } catch {
        // Keep cleanToken if page access_token field is unavailable
      }
      pages.push(p);
    }
  } catch {
    // Ignore if token is a regular User token or lacks assigned_pages
  }

  return pages;
};

/**
 * Discovers Instagram accounts directly assigned to a Business System User token
 * (used when the token has `instagram_*` permissions without `pages_*` permissions).
 */
const discoverAssignedInstagramAccounts = async (cleanToken) => {
  try {
    const igRes = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/me/assigned_instagram_accounts`, {
      params: {
        access_token: cleanToken,
        fields: IG_ACCOUNT_FIELDS,
        limit: 100
      }
    });
    return igRes.data?.data || [];
  } catch {
    return [];
  }
};

/**
 * Resolves a Facebook Page (or direct assigned Instagram Business account) from
 * a Page Access Token, User Access Token, or System User Token.
 */
const resolveManualFacebookPage = async (cleanToken, cleanPageId, userId) => {
  // Case 1: Specific ID was provided (could be Facebook Page ID or IG Business ID)
  if (cleanPageId) {
    try {
      const response = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/${cleanPageId}`, {
        params: { access_token: cleanToken, fields: PAGE_WITH_TOKEN_FIELDS }
      });
      const data = response.data;
      return { pageData: data, resolvedToken: data.access_token || cleanToken, isInstagramOnly: false };
    } catch (graphErr) {
      const errMsg = String(graphErr?.response?.data?.error?.message || '');

      // Retry without `access_token` if that specific field is not readable by the supplied token
      if (errMsg.includes('access_token') || errMsg.includes('(#10)') || errMsg.includes('permission')) {
        try {
          const fallbackResp = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/${cleanPageId}`, {
            params: { access_token: cleanToken, fields: PAGE_DETAIL_FIELDS }
          });
          return { pageData: fallbackResp.data, resolvedToken: cleanToken, isInstagramOnly: false };
        } catch (innerErr) {
          if (!isNonPageNodeFieldError(innerErr)) {
            throw innerErr;
          }
        }
      } else if (!isNonPageNodeFieldError(graphErr)) {
        throw graphErr;
      }

      // Check accessible Facebook Pages first (handles IG Account ID entered for a Page-linked IG)
      const pages = await discoverPagesFromToken(cleanToken, userId);
      const matched = pages.find(
        (p) => p.id === cleanPageId || p.instagram_business_account?.id === cleanPageId
      );
      if (matched) {
        return { pageData: matched, resolvedToken: matched.access_token || cleanToken, isInstagramOnly: false };
      }

      // Check direct Instagram Business node (for IG-only System User tokens)
      try {
        const igNodeResp = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/${cleanPageId}`, {
          params: { access_token: cleanToken, fields: IG_ACCOUNT_FIELDS }
        });
        if (igNodeResp.data?.username || igNodeResp.data?.id) {
          return {
            pageData: buildInstagramOnlyPageData(igNodeResp.data),
            resolvedToken: cleanToken,
            isInstagramOnly: true
          };
        }
      } catch {
        // Ignore and throw clear message below
      }

      const err = new Error(
        'The entered ID could not be resolved as a Facebook Page or assigned Instagram Business Account with this token. Please check the ID or leave it blank to auto-detect.'
      );
      err.statusCode = 400;
      throw err;
    }
  }

  // Case 2: Page ID omitted -> first try `/me` directly (works for Page Access Tokens)
  try {
    const response = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/me`, {
      params: { access_token: cleanToken, fields: PAGE_DETAIL_FIELDS }
    });
    return { pageData: response.data, resolvedToken: cleanToken, isInstagramOnly: false };
  } catch (graphErr) {
    if (!isNonPageNodeFieldError(graphErr)) {
      throw graphErr;
    }

    // `/me` is a User or System User node (no `category` field); auto-detect accessible Pages
    const pages = await discoverPagesFromToken(cleanToken, userId);

    if (pages.length === 1) {
      const page = pages[0];
      return { pageData: page, resolvedToken: page.access_token || cleanToken, isInstagramOnly: false };
    }

    if (pages.length > 1) {
      const igPages = pages.filter((p) => p.instagram_business_account?.id);
      if (igPages.length === 1) {
        const page = igPages[0];
        return { pageData: page, resolvedToken: page.access_token || cleanToken, isInstagramOnly: false };
      }

      const pageList = pages
        .slice(0, 5)
        .map((p) => `${p.name} (ID: ${p.id})`)
        .join(', ');
      const err = new Error(
        `Multiple Facebook Pages found for this token: ${pageList}. Please enter the specific Facebook Page ID you want to connect.`
      );
      err.statusCode = 400;
      throw err;
    }

    // No Facebook Pages found -> check directly assigned Instagram Business Accounts (IG-only System User tokens)
    const assignedIgs = await discoverAssignedInstagramAccounts(cleanToken);
    if (assignedIgs.length === 1) {
      return {
        pageData: buildInstagramOnlyPageData(assignedIgs[0]),
        resolvedToken: cleanToken,
        isInstagramOnly: true
      };
    }

    if (assignedIgs.length > 1) {
      const igList = assignedIgs
        .slice(0, 5)
        .map((ig) => `@${ig.username || ig.name} (ID: ${ig.id})`)
        .join(', ');
      const err = new Error(
        `Multiple Instagram accounts found for this token: ${igList}. Please enter the specific Instagram Account ID in the Page ID field.`
      );
      err.statusCode = 400;
      throw err;
    }

    // Verify if token is a valid User / System User token that simply has no pages/IG assets assigned
    let isValidUserToken = false;
    try {
      const meResp = await axios.get(`https://graph.facebook.com/${FB_API_VERSION}/me`, {
        params: { access_token: cleanToken, fields: 'id,name' }
      });
      isValidUserToken = !!meResp.data?.id;
    } catch {
      isValidUserToken = false;
    }

    if (isValidUserToken) {
      const err = new Error(
        "This is a User or System User token, not a Page Access Token, and no Facebook Pages or assigned Instagram accounts were accessible with it. Please check asset assignments/permissions or enter the Page/Instagram ID."
      );
      err.statusCode = 400;
      throw err;
    }

    throw graphErr;
  }
};

// Helper controller for manual connection via Page Access Token
export const connectManualFacebookPage = async (req, res) => {
  try {
    const { page_id, page_access_token } = req.body;
    const workspaceId = req.body.workspace_id || req.query.workspace_id || req.headers['x-workspace-id'];
    const userId = req.user.owner_id || req.user.id;

    const cleanToken = typeof page_access_token === 'string' ? page_access_token.trim() : '';
    const cleanPageId = page_id ? String(page_id).trim() : '';

    if (!cleanToken) {
      return res.status(400).json({ success: false, error: 'Page Access Token is required' });
    }

    // 1. Fetch Page / Instagram Details from Meta Graph API
    let pageData = null;
    let igData = null;
    let resolvedPageToken = cleanToken;
    let isInstagramOnly = false;
    const isInstagramToken = cleanToken.startsWith('IGA');

    if (isInstagramToken) {
      // Instagram Graph API Token (from Instagram App / Unified Login)
      try {
        const igResp = await axios.get('https://graph.instagram.com/v21.0/me', {
          params: {
            access_token: cleanToken,
            fields: 'id,user_id,username,name,profile_picture_url'
          }
        });
        igData = igResp.data;
        pageData = buildInstagramOnlyPageData(igData);
        isInstagramOnly = true;
      } catch (igErr) {
        console.error('Instagram Token verification failed:', igErr?.response?.data || igErr.message);
        const errMsg = igErr?.response?.data?.error?.message || 'Invalid or expired Instagram Access Token';
        return res.status(400).json({ success: false, error: errMsg });
      }
    } else {
      // Facebook Page / User / System User Token (EAA...)
      try {
        const resolved = await resolveManualFacebookPage(cleanToken, cleanPageId, userId);
        pageData = resolved.pageData;
        resolvedPageToken = resolved.resolvedToken || cleanToken;
        isInstagramOnly = !!resolved.isInstagramOnly;
      } catch (graphErr) {
        console.error('Meta verification failed for token:', graphErr?.response?.data || graphErr.message);
        const errMsg =
          graphErr?.response?.data?.error?.message ||
          graphErr?.message ||
          'Invalid or expired Page Access Token';
        return res.status(graphErr.statusCode || 400).json({ success: false, error: errMsg });
      }
    }

    const resolvedPageId = pageData.id;
    const resolvedPageName = pageData.name || (isInstagramOnly ? 'Instagram Account' : 'Facebook Page');
    const igAccount = pageData.instagram_business_account;

    const hasValidWorkspace = workspaceId && mongoose.Types.ObjectId.isValid(workspaceId);
    const connQuery = hasValidWorkspace ? { workspace_id: workspaceId } : { workspace_id: null, user_id: userId };

    let pageDoc = null;

    if (isInstagramOnly) {
      // ONLY register Instagram Connection (do NOT mark Facebook Page as connected)
      await InstagramConnection.findOneAndUpdate(
        connQuery,
        {
          user_id: userId,
          workspace_id: workspaceId || null,
          is_active: true,
          ig_user_id: igAccount?.id || resolvedPageId,
          instagram_id: igAccount?.id || resolvedPageId,
          username: igAccount?.username || resolvedPageName,
          name: igAccount?.name || resolvedPageName,
          access_token: resolvedPageToken,
          page_id: resolvedPageId,
          pages: [{
            page_id: resolvedPageId,
            page_name: resolvedPageName,
            page_access_token: resolvedPageToken,
            instagram_account_id: igAccount?.id || resolvedPageId,
            instagram_username: igAccount?.username || resolvedPageName,
            is_active: true
          }]
        },
        { upsert: true, new: true }
      );
    } else {
      // Standard Facebook Page Token: manage FacebookConnection & FacebookPage
      const connection = await FacebookConnection.findOneAndUpdate(
        connQuery,
        {
          user_id: userId,
          workspace_id: workspaceId || null,
          is_active: true,
          fb_user_id: resolvedPageId,
          name: resolvedPageName,
          long_lived_access_token: resolvedPageToken,
          pages: [{
            page_id: resolvedPageId,
            page_name: resolvedPageName,
            page_access_token: resolvedPageToken,
            is_active: true
          }]
        },
        { upsert: true, new: true }
      );

      pageDoc = {
        user_id: userId,
        workspace_id: workspaceId || null,
        connection_id: connection._id,
        page_id: resolvedPageId,
        page_name: resolvedPageName,
        page_access_token: resolvedPageToken,
        category: pageData.category,
        picture_url: pageData.picture?.data?.url,
        is_meta_verified: pageData.is_verified || false,
        is_whatsapp_connected: false,
        is_instagram_connected: !!igAccount?.id,
        instagram_username: igAccount?.username || null,
        instagram_account_id: igAccount?.id || null,
        is_active: true
      };

      await FacebookPage.findOneAndUpdate(
        { page_id: resolvedPageId, workspace_id: workspaceId || null },
        pageDoc,
        { upsert: true, new: true }
      );

      // If this Facebook Page also had a linked Instagram account, link it too
      if (igAccount?.id) {
        await InstagramConnection.findOneAndUpdate(
          connQuery,
          {
            user_id: userId,
            workspace_id: workspaceId || null,
            is_active: true,
            ig_user_id: igAccount.id,
            instagram_id: igAccount.id,
            username: igAccount.username,
            name: igAccount.name || igAccount.username,
            access_token: resolvedPageToken,
            page_id: resolvedPageId,
            pages: [{
              page_id: resolvedPageId,
              page_name: resolvedPageName,
              page_access_token: resolvedPageToken,
              instagram_account_id: igAccount.id,
              instagram_username: igAccount.username,
              is_active: true
            }]
          },
          { upsert: true, new: true }
        );
      }
    }

    // 5. Try subscribing Webhooks
    if (!isInstagramOnly) {
      try {
        await facebookProvider.subscribePageToWebhook(resolvedPageId, resolvedPageToken);
      } catch (subErr) {
        console.warn(`[Manual Connect] Webhook subscription for Facebook page:`, subErr.message);
      }
    }

    if (igAccount?.id) {
      try {
        await instagramProvider.subscribePageToWebhook(resolvedPageId, resolvedPageToken);
      } catch (subErr) {
        console.warn(`[Manual Connect] Webhook subscription for Instagram:`, subErr.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: isInstagramOnly
        ? `Instagram "@${igAccount?.username || resolvedPageName}" connected successfully!`
        : `Page "${resolvedPageName}" ${igAccount?.username ? `and Instagram "@${igAccount.username}"` : ''} connected successfully!`,
      data: {
        page: pageDoc,
        instagram: igAccount || null
      }
    });

  } catch (error) {
    console.error('Error connecting page manually:', error);
    return res.status(500).json({ success: false, error: 'Failed to connect page: ' + error.message });
  }
};
