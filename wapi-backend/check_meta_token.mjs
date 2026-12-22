import https from 'https';

const token = "EAAKIquWih0kBSZCcuxMyaS4IoRqL54lKz4DDMUVmN7JU1YVZCWrEgxs7pHDuq7ixAD9qJ2v3xLAv3fhoAYI0JZCqcixL92Jw4NyXrdCU6yeGPwO1W1LEmWmiYzQtuX3wvotSrVf4VMUsELozCEkBS2Ohde6poZCqiNShVhTbBXkErlX8eugSZCGKwlXsM75jwcLXQ616eYFClMZB5Cftspo6JyIWhpjU0whEXkxztikayxZCHmSyKWOi1nZA0PrqeVX2M1vE2hC3ZBuIAY7yOZAZBdSbDhDq75u0qCqFd5fm9QgjDKm2rlmkZCa7FMaR8qTQVQBZAmuBcMtDXH80ZD";

function get(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    });
  });
}

// 1. Check /me
const me = await get(`https://graph.facebook.com/v21.0/me?access_token=${token}`);
console.log('/me:', me);

// 2. Check /me/permissions
const perms = await get(`https://graph.facebook.com/v21.0/me/permissions?access_token=${token}`);
console.log('/me/permissions:', perms);

// 3. Check system token or app token
const appToken = "713217531873097|1b777a82b9dc3c48f2b186b404d9b4b0"; // or get from .env
const debug = await get(`https://graph.facebook.com/v21.0/debug_token?input_token=${token}&access_token=${token}`);
console.log('debug_token with user token:', debug);

process.exit(0);
