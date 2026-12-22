import fs from 'fs';

// 1. Patch shopify.service.js
const servicePath = '/var/www/wapi-backend/services/shopify.service.js';
let serviceCode = fs.readFileSync(servicePath, 'utf8');

if (!serviceCode.includes('getAccessTokenFromClientCredentials')) {
  const helperFunction = `
export const getAccessTokenFromClientCredentials = async (shopDomain, clientId, clientSecret) => {
  const normalizedDomain = normalizeDomain(shopDomain);
  const url = \`https://\${normalizedDomain}/admin/oauth/access_token\`;
  try {
    const response = await axios.post(url, {
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'client_credentials'
    }, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000
    });
    return response.data?.access_token;
  } catch (error) {
    console.error('Failed to get access token from client credentials:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error_description || error.response?.data?.errors || error.message || 'Failed to exchange Client Credentials for Access Token');
  }
};
`;
  serviceCode = serviceCode.replace('export const validateConfig = async', helperFunction + '\nexport const validateConfig = async');
  fs.writeFileSync(servicePath, serviceCode);
  console.log('shopify.service.js successfully patched!');
}

// 2. Patch shopify.controller.js
const controllerPath = '/var/www/wapi-backend/controllers/shopify.controller.js';
let controllerCode = fs.readFileSync(controllerPath, 'utf8');

const oldCheck = `    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Admin API Access Token is required'
      });
    }`;

const newCheck = `    let cid = client_id || (config ? config.client_id : '');
    let csecret = secret || (config ? config.client_secret : '');

    if (!token && cid && csecret) {
      console.log(\`[Shopify Controller] Generating Access Token via Client Credentials for \${normalizedDomain}\`);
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
    }`;

if (controllerCode.includes(oldCheck)) {
  controllerCode = controllerCode.replace(oldCheck, newCheck);
  fs.writeFileSync(controllerPath, controllerCode);
  console.log('shopify.controller.js successfully patched!');
}
