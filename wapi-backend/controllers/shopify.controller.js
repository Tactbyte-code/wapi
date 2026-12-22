import { ShopifyConfiguration, EcommerceProduct, EcommerceCatalog, WhatsappWaba } from '../models/index.js';
import shopifyService from '../services/shopify.service.js';
import { createProductInCatalogFromAPI } from '../utils/ecommerce-catalog-service.js';
import mongoose from 'mongoose';

const maskSecret = (secret) => {
  if (!secret) return '';
  if (secret.length <= 8) return '*'.repeat(secret.length);
  return secret.slice(0, 6) + '*'.repeat(secret.length - 10) + secret.slice(-4);
};

const sanitizeConfig = (config) => {
  const sanitized = config.toObject ? config.toObject() : { ...config };
  sanitized.admin_api_access_token = maskSecret(sanitized.admin_api_access_token);
  if (sanitized.client_secret) {
    sanitized.client_secret = maskSecret(sanitized.client_secret);
  }
  return sanitized;
};


export const getShopifyConfig = async (req, res) => {
  try {
    const userId = req.user.owner_id;

    const config = await ShopifyConfiguration.findOne({
      user_id: new mongoose.Types.ObjectId(userId),
      deleted_at: null
    });

    if (!config) {
      return res.status(200).json({
        success: true,
        config: null
      });
    }

    return res.status(200).json({
      success: true,
      config: sanitizeConfig(config)
    });
  } catch (error) {
    console.error('Error fetching Shopify configuration:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve Shopify configuration',
      error: error.message
    });
  }
};

/**
 * Create or update Shopify configuration
 */
export const saveShopifyConfig = async (req, res) => {
  try {
    const userId = req.user.owner_id;
    const { shop_domain, admin_api_access_token, client_id, client_secret, is_active } = req.body;

    if (!shop_domain) {
      return res.status(400).json({
        success: false,
        message: 'Shop domain is required'
      });
    }

    const normalizedDomain = shopifyService.normalizeDomain(shop_domain);

    let config = await ShopifyConfiguration.findOne({
      user_id: new mongoose.Types.ObjectId(userId),
      deleted_at: null
    });

    let token = admin_api_access_token;
    let secret = client_secret || '';

    if (config) {
      if (token && token.includes('*')) {
        token = config.admin_api_access_token;
      }
      if (secret && secret.includes('*')) {
        secret = config.client_secret;
      }
    }

    let cid = client_id || (config ? config.client_id : '');
    let csecret = secret || (config ? config.client_secret : '');

    if (!token && cid && csecret) {
      console.log(`[Shopify Controller] Using cid:`, cid, `csecret:`, csecret ? csecret.substring(0, 4) + '...' : 'empty'); console.log(`[Shopify Controller] Generating Access Token via Client Credentials for ${normalizedDomain}`);
      try {
        token = await shopifyService.getAccessTokenFromClientCredentials(normalizedDomain, cid, csecret);
      } catch (authErr) {
        return res.status(400).json({
          success: false,
          message: 'Failed to authenticate with Shopify using Client ID & Secret.',
          details: authErr.message
        });
      }
    }

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Either Admin API Access Token OR (Client ID & Client Secret) are required.'
      });
    }

    console.log(`[Shopify Controller] Validating connection to ${normalizedDomain}`);
    try {
      await shopifyService.validateConfig(normalizedDomain, token);
    } catch (valError) {
      return res.status(400).json({
        success: false,
        message: 'Failed to connect to Shopify store. Please verify your shop domain and access token.',
        details: valError.message
      });
    }

    console.log(`[Shopify Controller] Hard-deleting existing Shopify products for user: ${userId}`);
    await EcommerceProduct.deleteMany({
      user_id: new mongoose.Types.ObjectId(userId),
      type: 'shopify'
    });

    if (config) {
      config.shop_domain = normalizedDomain;
      config.admin_api_access_token = token;
      config.client_id = client_id || '';
      config.client_secret = secret;
      if (is_active !== undefined) {
        config.is_active = is_active;
      }
      await config.save();
    } else {
      config = await ShopifyConfiguration.create({
        user_id: new mongoose.Types.ObjectId(userId),
        shop_domain: normalizedDomain,
        admin_api_access_token: token,
        client_id: client_id || '',
        client_secret: secret,
        is_active: is_active !== false,
        sync_status: 'idle'
      });
    }

    shopifyService.syncProducts(userId).catch(err => {
      console.error(`[Shopify Sync Background Error] Sync failed for user ${userId}:`, err);
    });

    return res.status(200).json({
      success: true,
      message: 'Shopify configuration saved and product synchronization started.',
      config: sanitizeConfig(config)
    });

  } catch (error) {
    console.error('Error saving Shopify configuration:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to save Shopify configuration',
      error: error.message
    });
  }
};

/**
 * Manually trigger product synchronization
 */
export const syncShopifyProducts = async (req, res) => {
  try {
    const userId = req.user.owner_id;

    const config = await ShopifyConfiguration.findOne({
      user_id: new mongoose.Types.ObjectId(userId),
      deleted_at: null
    });

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Shopify store not connected. Please configure your shop connection first.'
      });
    }

    if (!config.is_active) {
      return res.status(400).json({
        success: false,
        message: 'Shopify integration is currently disabled.'
      });
    }

    if (config.sync_status === 'syncing') {
      return res.status(400).json({
        success: false,
        message: 'Synchronization is already in progress.'
      });
    }

    shopifyService.syncProducts(userId).catch(err => {
      console.error(`[Shopify Sync Background Error] Sync failed for user ${userId}:`, err);
    });

    return res.status(200).json({
      success: true,
      message: 'Product synchronization started.'
    });

  } catch (error) {
    console.error('Error triggering Shopify product sync:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to start product synchronization',
      error: error.message
    });
  }
};

/**
 * Disconnect Shopify configuration and delete imported products
 */
export const disconnectShopify = async (req, res) => {
  try {
    const userId = req.user.owner_id;

    const config = await ShopifyConfiguration.findOne({
      user_id: new mongoose.Types.ObjectId(userId),
      deleted_at: null
    });

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Shopify configuration not found'
      });
    }

    config.deleted_at = new Date();
    config.is_active = false;
    await config.save();

    console.log(`[Shopify Controller] Hard-deleting Shopify products for user: ${userId}`);
    await EcommerceProduct.deleteMany({
      user_id: new mongoose.Types.ObjectId(userId),
      type: 'shopify'
    });

    return res.status(200).json({
      success: true,
      message: 'Shopify store disconnected and products removed successfully.'
    });

  } catch (error) {
    console.error('Error disconnecting Shopify store:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to disconnect Shopify store',
      error: error.message
    });
  }
};

/**
 * Fetch imported Shopify products
 */
export const getShopifyProducts = async (req, res) => {
  try {
    const userId = req.user.owner_id;
    const { page = 1, limit = 10, search = '' } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const filter = {
      user_id: new mongoose.Types.ObjectId(userId),
      type: 'shopify',
      deleted_at: null,
      parent_product_external_id: null
    };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { retailer_id: { $regex: search, $options: 'i' } }
      ];
    }

    const totalCount = await EcommerceProduct.countDocuments(filter);
    const products = await EcommerceProduct.find(filter)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const productsWithVariants = await Promise.all(
      products.map(async (product) => {
        const variants = await EcommerceProduct.find({
          user_id: new mongoose.Types.ObjectId(userId),
          type: 'shopify',
          parent_product_external_id: product.product_external_id,
          deleted_at: null
        }).lean();

        return {
          ...product,
          variants
        };
      })
    );

    return res.status(200).json({
      success: true,
      data: {
        products: productsWithVariants,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / parseInt(limit)),
          totalItems: totalCount,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching Shopify products:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve Shopify products',
      error: error.message
    });
  }
};

/**
 * Push selected Shopify products to a WhatsApp/WABA catalog
 */
export const pushProductsToWhatsapp = async (req, res) => {
  try {
    const userId = req.user.owner_id;
    const { waba_id, product_ids } = req.body;

    if (!waba_id || !product_ids || !Array.isArray(product_ids) || product_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'waba_id and product_ids (non-empty array) are required'
      });
    }

    const waba = await WhatsappWaba.findOne({
      _id: new mongoose.Types.ObjectId(waba_id),
      user_id: new mongoose.Types.ObjectId(userId),
      deleted_at: null
    });

    if (!waba) {
      return res.status(404).json({
        success: false,
        message: 'WhatsApp Business Account not found or does not belong to user'
      });
    }

    const catalog = await EcommerceCatalog.findOne({
      waba_id: waba._id,
      user_id: new mongoose.Types.ObjectId(userId),
      deleted_at: null
    });

    if (!catalog) {
      return res.status(404).json({
        success: false,
        message: 'No active WhatsApp Catalog found linked to the provided WhatsApp Business Account'
      });
    }

    const objectIds = product_ids.map(id => new mongoose.Types.ObjectId(id));

    const shopifyProducts = await EcommerceProduct.find({
      _id: { $in: objectIds },
      user_id: new mongoose.Types.ObjectId(userId),
      type: 'shopify',
      deleted_at: null
    });

    if (shopifyProducts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No matching Shopify products found for the provided IDs'
      });
    }

    const pushedProducts = [];
    const errors = [];

    for (const product of shopifyProducts) {
      try {
        const payload = {
          name: product.name,
          description: product.description || product.name,
          retailer_id: product.retailer_id,
          price: parseFloat(product.price) || 0.00,
          currency: product.currency || 'USD',
          image_url: product.image_urls?.[0] || '',
          url: product.url || '',
          availability: product.availability || 'in stock',
          condition: product.condition || 'new',
          brand: product.brand || 'Shopify',
          category: product.category || ''
        };

        if (product.retailer_product_group_id) {
          payload.retailer_product_group_id = product.retailer_product_group_id;
        }

        const response = await createProductInCatalogFromAPI(catalog.catalog_id, payload, waba.access_token);

        const wabaProduct = await EcommerceProduct.create({
          user_id: new mongoose.Types.ObjectId(userId),
          catalog_id: catalog._id,
          product_external_id: response.id || product.product_external_id,
          name: product.name,
          description: product.description || '',
          price: product.price,
          sale_price: product.sale_price,
          currency: product.currency || 'USD',
          availability: product.availability || 'in stock',
          condition: product.condition || 'new',
          image_urls: product.image_urls || [],
          url: product.url || '',
          category: product.category || '',
          brand: product.brand || 'Shopify',
          retailer_id: product.retailer_id,
          is_active: product.is_active,
          is_variant: product.is_variant,
          retailer_product_group_id: product.retailer_product_group_id,
          parent_product_external_id: product.parent_product_external_id,
          type: 'whatsapp',
          meta_data: response
        });

        pushedProducts.push({
          shopify_product_id: product._id,
          waba_product_db_id: wabaProduct._id,
          facebook_product_id: response.id
        });
      } catch (err) {
        console.error(`Error pushing product ${product._id} to Facebook:`, err.response?.data || err.message);
        errors.push({
          product_id: product._id,
          name: product.name,
          error: err.response?.data?.error?.message || err.message
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: `Successfully pushed ${pushedProducts.length} products to WhatsApp catalog.`,
      pushed: pushedProducts,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error('Error pushing products to WhatsApp catalog:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to push products to WhatsApp catalog',
      error: error.message
    });
  }
};

export default {
  getShopifyConfig,
  saveShopifyConfig,
  syncShopifyProducts,
  disconnectShopify,
  getShopifyProducts,
  pushProductsToWhatsapp
};


export const handleShopifyCheckoutWebhook = async (req, res) => {
  try {
    const payload = req.body;
    console.log("[Shopify Webhook] Checkout payload received:", payload?.id, payload?.abandoned_checkout_url);

    const phone =
      payload?.phone ||
      payload?.customer?.phone ||
      payload?.shipping_address?.phone ||
      payload?.billing_address?.phone;

    if (!phone) {
      console.log("[Shopify Webhook] No phone number in checkout payload, skipping.");
      return res.status(200).json({ status: "skipped", reason: "no_phone" });
    }

    let cleanPhone = String(phone).replace(/[^0-9]/g, "");
    if (cleanPhone.startsWith("0")) {
      cleanPhone = cleanPhone.replace(/^0+/, "");
    }
    if (cleanPhone.length === 10) {
      cleanPhone = "91" + cleanPhone;
    }

    const customerName =
      [payload?.customer?.first_name, payload?.customer?.last_name].filter(Boolean).join(" ") ||
      payload?.shipping_address?.name ||
      payload?.billing_address?.name ||
      "Valued Customer";

    const rawTotal = payload?.total_price || payload?.subtotal_price || "0";
    const currency = payload?.currency || "INR";
    const formattedTotal = `${currency} ${rawTotal}`;
    const checkoutUrl = payload?.abandoned_checkout_url || "";

    // Extract relative path + query for Meta Dynamic URL buttons (https://store.com/{{1}})
    let checkoutPath = "";
    if (checkoutUrl) {
      try {
        const parsedUrl = new URL(checkoutUrl);
        checkoutPath = `${parsedUrl.pathname}${parsedUrl.search}`.replace(/^\/+/, "");
      } catch {
        checkoutPath = checkoutUrl.replace(/^https?:\/\/[^/]+\/?/, "");
      }
    }

    const lineItems = Array.isArray(payload?.line_items) ? payload.line_items : [];
    const items = lineItems
      .map(item => `${item.title}${Number(item.quantity) > 1 ? ` (x${item.quantity})` : ""}`)
      .join(", ") || "Cart Items";

    const firstTitle = lineItems[0]?.title || "Your selected item";
    const itemsSummary =
      lineItems.length > 1
        ? `${firstTitle} + ${lineItems.length - 1} more item${lineItems.length - 1 > 1 ? "s" : ""}`
        : firstTitle;

    const ShopifyConfig = (await import("../models/shopify-configuration.model.js")).default;
    const shopDomain = req.headers["x-shopify-shop-domain"];
    let configs = [];
    if (shopDomain) {
      configs = await ShopifyConfig.find({
        deleted_at: null,
        $or: [
          { shop_domain: shopDomain },
          { myshopify_domain: shopDomain },
          { shop_domain: shopDomain.replace(/\.myshopify\.com$/, "") },
          { shop_domain: { $regex: new RegExp(shopDomain.split(".")[0], "i") } }
        ]
      });
    }
    if (!configs || configs.length === 0) {
      configs = await ShopifyConfig.find({ deleted_at: null, is_active: true });
    }

    const { default: automationEngine } = await import("../utils/automation-engine.js");
    const { Contact, EcommerceProduct, WhatsappPhoneNumber, AutomationExecution } = await import("../models/index.js");

    for (const config of configs) {
      const phoneDoc = await WhatsappPhoneNumber.findOne({
        user_id: config.user_id,
        deleted_at: null
      }).populate("waba_id");

      const workspaceId = phoneDoc?.waba_id?.workspace_id?.toString() || null;
      const whatsappPhoneNumberId = phoneDoc?._id?.toString() || null;
      const recipientNumber = phoneDoc?.display_phone_number || null;

      // Resolve first cart item product image from payload or synced EcommerceProduct catalog
      let productImage =
        lineItems[0]?.image_url ||
        lineItems[0]?.image?.src ||
        "";

      if (!productImage && lineItems[0]?.product_id) {
        const syncedProd = await EcommerceProduct.findOne({
          user_id: config.user_id,
          type: "shopify",
          deleted_at: null,
          $or: [
            { product_external_id: String(lineItems[0].product_id) },
            { parent_product_external_id: String(lineItems[0].product_id) }
          ]
        }).lean();

        if (syncedProd?.image_urls?.length > 0) {
          productImage = syncedProd.image_urls[0];
        }
      }

      // Upsert Contact so Delay & Inbox always link to contactId
      let contactDoc = await Contact.findOne({
        created_by: config.user_id,
        phone_number: cleanPhone,
        deleted_at: null
      });
      if (!contactDoc) {
        try {
          contactDoc = await Contact.create({
            created_by: config.user_id,
            user_id: config.user_id,
            phone_number: cleanPhone,
            name: customerName,
            status: "active",
            email: payload?.customer?.email || payload?.email || null
          });
        } catch (cErr) {
          console.warn("[Shopify Webhook] Could not create checkout contact:", cErr.message);
        }
      }

      const eventPayload = {
        platform: "shopify",
        checkout_id: String(payload.id || ""),
        checkout_url: checkoutUrl,
        checkout_path: checkoutPath,
        product_image: productImage,
        media_url: productImage,
        customer_name: customerName,
        total_price: formattedTotal,
        raw_total_price: String(rawTotal),
        currency,
        items,
        items_summary: itemsSummary,
        items_count: lineItems.length,
        senderNumber: cleanPhone,
        phone_number: cleanPhone,
        userId: config.user_id?.toString(),
        workspaceId,
        whatsappPhoneNumberId,
        recipientNumber,
        contactId: contactDoc?._id?.toString(),
        timestamp: new Date()
      };

      // Deduplicate Shopify checkouts/update: refresh waiting flow data instead of triggering duplicates
      if (payload?.id) {
        const existingWaiting = await AutomationExecution.findOne({
          status: "waiting",
          "input_data.event_type": "cart_abandoned",
          "input_data.checkout_id": String(payload.id)
        });
        if (existingWaiting) {
          await AutomationExecution.updateOne(
            { _id: existingWaiting._id },
            {
              $set: {
                "input_data.checkout_url": checkoutUrl,
                "input_data.checkout_path": checkoutPath,
                "input_data.product_image": productImage,
                "input_data.media_url": productImage,
                "input_data.customer_name": customerName,
                "input_data.total_price": formattedTotal,
                "input_data.raw_total_price": String(rawTotal),
                "input_data.items": items,
                "input_data.items_summary": itemsSummary,
                "input_data.items_count": lineItems.length
              }
            }
          );
          console.log("[Shopify Webhook] Refreshed waiting cart_abandoned execution for checkout:", payload.id);
          continue;
        }
      }

      await automationEngine.triggerEvent("cart_abandoned", eventPayload);
      console.log("[Shopify Webhook] Triggered cart_abandoned for user: " + config.user_id + " to phone: " + cleanPhone);
    }

    return res.status(200).json({ status: "success" });
  } catch (error) {
    console.error("[Shopify Webhook] Error processing checkout webhook:", error);
    return res.status(500).json({ status: "error", message: error.message });
  }
};


export const handleShopifyOrderWebhook = async (req, res) => {
  try {
    const payload = req.body;
    const topic = (req.headers["x-shopify-topic"] || "").toLowerCase();
    const shopDomain = req.headers["x-shopify-shop-domain"];
    console.log(`[Shopify Webhook] Event received. Topic: '${topic}', Order/Fulfillment ID: ${payload?.id}, Name: ${payload?.name}`);

    // Detect Event Type: prioritize topic from Shopify header
    let eventType = "create";
    if (topic) {
      if (topic.includes("cancel")) {
        eventType = "cancelled";
      } else if (topic.includes("fulfill")) {
        eventType = "fulfilled";
      } else if (topic.includes("create")) {
        eventType = "create";
      }
    } else {
      if (payload?.cancelled_at) {
        eventType = "cancelled";
      } else if (payload?.tracking_number || payload?.tracking_company) {
        eventType = "fulfilled";
      } else {
        eventType = "create";
      }
    }

    // 1. Phone number extraction
    let phone = payload?.phone ||
                payload?.customer?.phone ||
                payload?.shipping_address?.phone ||
                payload?.billing_address?.phone ||
                payload?.destination?.phone;

    // If fulfillment webhook and phone not in destination, look up previously saved EcommerceOrder
    const { Contact, EcommerceOrder } = await import("../models/index.js");
    let prevOrderDoc = null;
    if (!phone && payload?.order_id) {
      prevOrderDoc = await EcommerceOrder.findOne({
        "raw_payload.id": payload.order_id,
        deleted_at: null
      }).populate("contact_id");

      if (prevOrderDoc?.contact_id?.phone_number) {
        phone = prevOrderDoc.contact_id.phone_number;
      }
    }

    if (!phone) {
      console.log(`[Shopify Webhook (${eventType})] No phone number found in payload, skipping message dispatch.`);
      return res.status(200).json({ status: "skipped", reason: "no_phone" });
    }

    // 2. Sanitize & format phone (strip non-digits, prepend 91 if 10-digit Indian number)
    let cleanPhone = phone.replace(/[^0-9]/g, "");
    if (cleanPhone.startsWith("0")) {
      cleanPhone = cleanPhone.replace(/^0+/, "");
    }
    if (cleanPhone.length === 10) {
      cleanPhone = "91" + cleanPhone;
    }

    // Extract Order & Customer Details
    const customerName = [payload?.customer?.first_name, payload?.customer?.last_name].filter(Boolean).join(" ")
      || payload?.shipping_address?.name
      || payload?.destination?.name
      || payload?.customer?.name
      || prevOrderDoc?.contact_id?.name
      || "Valued Customer";

    const orderNumber = payload?.name 
      || (payload?.order_number ? `#${payload.order_number}` : null)
      || prevOrderDoc?.order_number 
      || `#${payload?.order_id || payload?.id}`;

    const rawTotal = payload?.total_price || payload?.current_total_price || prevOrderDoc?.total_price || "0";
    const currency = payload?.currency || prevOrderDoc?.currency || "INR";
    const totalPrice = `${currency} ${rawTotal}`;

    const lineItems = Array.isArray(payload?.line_items) ? payload.line_items : [];
    const itemsSummary = lineItems.map(item => `${item.title} (x${item.quantity})`).join(", ") 
      || (prevOrderDoc?.items ? prevOrderDoc.items.map(i => `${i.name} (x${i.quantity})`).join(", ") : "Ordered Items");

    // Fulfillment Details
    const trackingCompany = payload?.tracking_company || payload?.tracking_companies?.[0] || "Courier Partner";
    const trackingNumber = payload?.tracking_number || payload?.tracking_numbers?.[0] || "Available on link";
    const trackingUrl = payload?.tracking_url || payload?.tracking_urls?.[0] || "https://shopify.com";

    // Cancellation Details
    const cancelReason = payload?.cancel_reason || "Customer Request";

    // 3. Match Shopify Config by header or domain
    const ShopifyConfig = (await import("../models/shopify-configuration.model.js")).default;
    let configs = [];
    if (shopDomain) {
      configs = await ShopifyConfig.find({
        deleted_at: null,
        $or: [
          { shop_domain: shopDomain },
          { myshopify_domain: shopDomain },
          { shop_domain: shopDomain.replace(/\.myshopify\.com$/, "") },
          { shop_domain: { $regex: new RegExp(shopDomain.split(".")[0], "i") } }
        ]
      });
    }
    if (!configs || configs.length === 0) {
      console.log("[Shopify Webhook] No exact match for domain " + shopDomain + ", finding active configs");
      configs = await ShopifyConfig.find({ deleted_at: null, is_active: true });
    }

    if (!configs || configs.length === 0) {
      console.warn("[Shopify Webhook] No matching Shopify config found for domain:", shopDomain);
      return res.status(200).json({ status: "skipped", reason: "config_not_found" });
    }

    const WhatsappPhoneNumber = (await import("../models/whatsapp-phone-number.model.js")).default;
    const { default: automationEngine } = await import("../utils/automation-engine.js");
    const { default: unifiedService } = await import("../services/whatsapp/unified-whatsapp.service.js");
    const Template = (await import("../models/template.model.js")).default;

    for (const config of configs) {
      const phoneDoc = await WhatsappPhoneNumber.findOne({
        user_id: config.user_id,
        deleted_at: null
      }).populate("waba_id");

      if (!phoneDoc) {
        console.warn(`[Shopify Webhook] No WhatsApp phone number found for user ${config.user_id}`);
        continue;
      }

      // Upsert Contact
      let contactDoc = await Contact.findOne({
        created_by: config.user_id,
        phone_number: cleanPhone,
        deleted_at: null
      });

      if (!contactDoc) {
        try {
          contactDoc = await Contact.create({
            created_by: config.user_id,
            user_id: config.user_id,
            phone_number: cleanPhone,
            name: customerName,
            status: "active",
            email: payload?.customer?.email || payload?.email || null
          });
        } catch (cErr) {
          console.warn("[Shopify Webhook] Could not create contact:", cErr.message);
        }
      }

      // Detect payment method (Prepaid vs COD)
      const financialStatus = (payload?.financial_status || "").toLowerCase();
      const gatewayList = Array.isArray(payload?.payment_gateway_names)
        ? payload.payment_gateway_names
        : (payload?.gateway ? [payload.gateway] : []);

      const isCodGateway = gatewayList.some(g => /cash|cod|manual|delivery/i.test(String(g)));
      const isPrepaidGateway = gatewayList.some(g => /upi|card|razorpay|paytm|phonepe|online|netbanking|stripe|gokwik/i.test(String(g)));
      const isPrepaid = financialStatus === "paid" || (!isCodGateway && (isPrepaidGateway || (financialStatus !== "pending" && financialStatus !== "")));
      const detectedPaymentStatus = isPrepaid ? "paid" : "unpaid";

      // Deduplication check: prevent duplicate WhatsApp message if order was already processed
      const existingOrder = await EcommerceOrder.findOne({
        $or: [
          { "raw_payload.id": payload.id },
          { wa_message_id: `shopify_${payload.id}` },
          { order_number: orderNumber, user_id: config.user_id }
        ],
        deleted_at: null
      });

      if (existingOrder && eventType === "create") {
        console.log(`[Shopify Webhook] Order ${orderNumber} (ID: ${payload.id}) was already processed. Skipping duplicate message.`);
        continue;
      }

      // Upsert / Record Order in EcommerceOrder
      let createdOrder = null;
      if (eventType === "create") {
        try {
          createdOrder = await EcommerceOrder.create({
            user_id: config.user_id,
            phone_no_id: phoneDoc._id,
            contact_id: contactDoc?._id,
            wa_message_id: `shopify_${payload?.id || Date.now()}`,
            order_number: orderNumber,
            currency,
            total_price: Number(rawTotal) || 0,
            status: "pending",
            payment_status: detectedPaymentStatus,
            items: lineItems.map(item => ({
              name: item.title,
              quantity: Number(item.quantity) || 1,
              price: Number(item.price) || 0
            })),
            raw_payload: payload
          });
        } catch (ordErr) {
          console.warn("[Shopify Webhook] EcommerceOrder creation notice:", ordErr.message);
        }
      } else if (eventType === "fulfilled" && prevOrderDoc) {
        await EcommerceOrder.updateOne(
          { _id: prevOrderDoc._id },
          { $set: { status: "shipped", tracking_number: trackingNumber, tracking_url: trackingUrl } }
        );
      } else if (eventType === "cancelled" && prevOrderDoc) {
        await EcommerceOrder.updateOne(
          { _id: prevOrderDoc._id },
          { $set: { status: "cancelled", cancel_reason: cancelReason } }
        );
      }

      // Cancel any pending cart_abandoned delay executions when the customer completes an order
      if (eventType === "create") {
        try {
          const { AutomationExecution } = await import("../models/index.js");
          const checkoutMatchId = payload?.checkout_id ? String(payload.checkout_id) : null;
          const phoneLast10 = cleanPhone.slice(-10);
          const cancelConditions = [
            { contact_identifier: { $regex: phoneLast10 + "$" } },
            { "input_data.senderNumber": { $regex: phoneLast10 + "$" } }
          ];
          if (checkoutMatchId) {
            cancelConditions.push({ "input_data.checkout_id": checkoutMatchId });
          }
          const cancelRes = await AutomationExecution.updateMany(
            {
              status: "waiting",
              "input_data.event_type": "cart_abandoned",
              $or: cancelConditions
            },
            {
              $set: {
                status: "cancelled",
                completed_at: new Date(),
                "output_data.cancel_reason": "order_completed"
              }
            }
          );
          if (cancelRes.modifiedCount > 0) {
            console.log(`[Shopify Webhook] Cancelled ${cancelRes.modifiedCount} pending cart_abandoned reminder(s) for ${cleanPhone} (order completed).`);
          }
        } catch (cancelErr) {
          console.warn("[Shopify Webhook] Could not cancel pending cart_abandoned reminders:", cancelErr.message);
        }
      }

      // Trigger Automation Engine Events
      const workspaceId = phoneDoc?.waba_id?.workspace_id?.toString() || null;
      const whatsappPhoneNumberId = phoneDoc?._id?.toString() || null;
      const recipientNumber = phoneDoc?.display_phone_number || null;

      try {
        await automationEngine.triggerEvent(
          eventType === "create" ? "order_received" : (eventType === "fulfilled" ? "order_shipped" : "order_cancelled"),
          {
            platform: "shopify",
            event_type: eventType,
            order_id: createdOrder?._id?.toString() || prevOrderDoc?._id?.toString() || String(payload?.id),
            order_number: orderNumber,
            total_price: Number(rawTotal) || 0,
            currency,
            is_prepaid: isPrepaid,
            payment_status: detectedPaymentStatus,
            financial_status: financialStatus,
            payment_gateway: gatewayList.join(", ") || (isPrepaid ? "Prepaid" : "COD"),
            items: itemsSummary,
            items_count: lineItems.length,
            customer_name: customerName,
            tracking_company: trackingCompany,
            tracking_number: trackingNumber,
            tracking_url: trackingUrl,
            cancel_reason: cancelReason,
            senderNumber: cleanPhone,
            phone_number: cleanPhone,
            userId: config.user_id?.toString(),
            workspaceId,
            whatsappPhoneNumberId,
            recipientNumber,
            contactId: contactDoc?._id?.toString(),
            timestamp: new Date()
          }
        );
      } catch (autoErr) {
        console.error("[Shopify Webhook] Error triggering automation:", autoErr.message);
      }

      // Find Approved Template based on eventType
      const templateCandidates = await Template.find({
        user_id: config.user_id,
        status: { $regex: /^approved$/i },
        deleted_at: null
      }).lean();

      let targetTemplate = null;
      let templateVariables = {};

      if (eventType === "create") {
        if (isPrepaid) {
          // 1. MATCH PREPAID ORDER CONFIRMATION TEMPLATE:
          targetTemplate = templateCandidates.find(t => {
            const n = (t.template_name || "").toLowerCase();
            return n.includes("prepaid") && (n.includes("order") || n.includes("confirm") || n.includes("payment"));
          }) || templateCandidates.find(t => {
            const n = (t.template_name || "").toLowerCase();
            return n.includes("prepaid");
          }) || templateCandidates.find(t => {
            const n = (t.template_name || "").toLowerCase();
            return (n.includes("paid") || n.includes("payment")) && (n.includes("order") || n.includes("confirm"));
          });
        }

        // If not prepaid, or if no prepaid template found, match COD / General Order Confirmation:
        if (!targetTemplate) {
          targetTemplate = templateCandidates.find(t => {
            const n = (t.template_name || "").toLowerCase();
            return (n.includes("cod") || n.includes("cash")) && (n.includes("order") || n.includes("confirm"));
          }) || templateCandidates.find(t => {
            const n = (t.template_name || "").toLowerCase();
            return n.includes("shopify") && (n.includes("order") || n.includes("confirm") || n.includes("received"));
          }) || templateCandidates.find(t => {
            const n = (t.template_name || "").toLowerCase();
            return n.startsWith("shopify") || n.includes("shopify");
          }) || templateCandidates.find(t => {
            const n = (t.template_name || "").toLowerCase();
            return n.includes("order") && (n.includes("confirm") || n.includes("received"));
          }) || templateCandidates.find(t => {
            const n = (t.template_name || "").toLowerCase();
            return n.includes("order");
          });
        }

        if (targetTemplate) {
          const shippingAddr = payload?.shipping_address || payload?.customer?.default_address;
          const fullAddress = shippingAddr
            ? [shippingAddr.address1, shippingAddr.address2, shippingAddr.city, shippingAddr.province, shippingAddr.zip].filter(Boolean).join(", ")
            : (contactDoc?.custom_fields?.get?.("address") || contactDoc?.custom_fields?.address || "Address not provided");

          const varCount = (targetTemplate.body_variables || []).length;
          if (varCount === 1) {
            templateVariables = { "1": customerName };
          } else if (varCount === 2) {
            // E.g., prepaid_order_confirmation expects: {{1}} Customer Name, {{2}} Order Number
            templateVariables = {
              "1": customerName,
              "2": orderNumber
            };
          } else if (varCount === 3) {
            templateVariables = {
              "1": customerName,
              "2": orderNumber,
              "3": totalPrice
            };
          } else if (varCount === 4) {
            templateVariables = {
              "1": customerName,
              "2": orderNumber,
              "3": totalPrice,
              "4": itemsSummary
            };
          } else if (varCount === 5) {
            // E.g., shopify_order_confirmed expects: {{1}} Name, {{2}} Order No, {{3}} Total, {{4}} Items, {{5}} Address
            templateVariables = {
              "1": customerName,
              "2": orderNumber,
              "3": totalPrice,
              "4": itemsSummary,
              "5": fullAddress
            };
          } else if (varCount >= 6) {
            templateVariables = {
              "1": customerName,
              "2": orderNumber,
              "3": totalPrice,
              "4": itemsSummary,
              "5": fullAddress,
              "6": fullAddress
            };
          } else {
            templateVariables = {
              "1": customerName,
              "2": orderNumber,
              "3": totalPrice,
              "4": itemsSummary,
              "5": fullAddress
            };
          }
        }
      } else if (eventType === "fulfilled") {
        // MATCH ORDER DISPATCHED / SHIPPED TEMPLATE:
        // Priority: Any template containing (shopify or order) and (shipped or dispatch or track or fulfill)
        targetTemplate = templateCandidates.find(t => {
          const n = (t.template_name || "").toLowerCase();
          return (n.includes("shipped") || n.includes("dispatch") || n.includes("tracking") || n.includes("fulfill")) &&
                 (n.includes("shopify") || n.includes("order"));
        }) || templateCandidates.find(t => {
          const n = (t.template_name || "").toLowerCase();
          return n.includes("shipped") || n.includes("dispatch");
        });

        templateVariables = {
          "1": customerName,
          "2": orderNumber,
          "3": trackingCompany,
          "4": trackingUrl || trackingNumber
        };
      } else if (eventType === "cancelled") {
        // MATCH ORDER CANCELLED TEMPLATE:
        // Priority: Any template containing cancel and (shopify or order)
        targetTemplate = templateCandidates.find(t => {
          const n = (t.template_name || "").toLowerCase();
          return (n.includes("cancel") || n.includes("cancelled")) && (n.includes("shopify") || n.includes("order"));
        }) || templateCandidates.find(t => {
          const n = (t.template_name || "").toLowerCase();
          return n.includes("cancel") || n.includes("cancelled");
        });

        templateVariables = {
          "1": customerName,
          "2": orderNumber,
          "3": cancelReason
        };
      }

      if (targetTemplate) {
        try {
          await unifiedService.sendMessage(config.user_id, {
            whatsappPhoneNumber: phoneDoc,
            recipientNumber: cleanPhone,
            contactId: contactDoc?._id,
            messageType: "template",
            templateName: targetTemplate.template_name,
            languageCode: targetTemplate.language || "en_US",
            templateVariables
          });
          console.log(`[Shopify Webhook (${eventType})] Template '${targetTemplate.template_name}' sent to ${cleanPhone}`);
        } catch (sendErr) {
          console.error(`[Shopify Webhook (${eventType})] Failed to send template to ${cleanPhone}:`, sendErr.message);
        }
      } else {
        console.log(`[Shopify Webhook (${eventType})] No matching approved template found for user ${config.user_id}. Available templates:`, templateCandidates.map(t => t.template_name));
      }
    }

    return res.status(200).json({ status: "success", eventType });
  } catch (error) {
    console.error("[Shopify Webhook] Error processing webhook:", error);
    return res.status(500).json({ status: "error", message: error.message });
  }
};
