import https from 'https';

const token = "EAAKIquWih0kBSZCcuxMyaS4IoRqL54lKz4DDMUVmN7JU1YVZCWrEgxs7pHDuq7ixAD9qJ2v3xLAv3fhoAYI0JZCqcixL92Jw4NyXrdCU6yeGPwO1W1LEmWmiYzQtuX3wvotSrVf4VMUsELozCEkBS2Ohde6poZCqiNShVhTbBXkErlX8eugSZCGKwlXsM75jwcLXQ616eYFClMZB5Cftspo6JyIWhpjU0whEXkxztikayxZCHmSyKWOi1nZA0PrqeVX2M1vE2hC3ZBuIAY7yOZAZBdSbDhDq75u0qCqFd5fm9QgjDKm2rlmkZCa7FMaR8qTQVQBZAmuBcMtDXH80ZD";
const phoneId = "1296281593558520";

function fetchMeta(path) {
  return new Promise((resolve, reject) => {
    https.get(`https://graph.facebook.com/v21.0/${path}&access_token=${token}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

const phoneData = await fetchMeta(`${phoneId}?fields=id,display_phone_number,verified_name,code_verification_status,quality_rating,status,name_status,messaging_limit_tier,is_official_business_account`);
console.log('Phone details from Meta:', JSON.stringify(phoneData, null, 2));

const wabaData = await fetchMeta(`3934107386754870?fields=id,name,currency,timezone_id,message_template_namespace,on_behalf_of_business_info`);
console.log('WABA details from Meta:', JSON.stringify(wabaData, null, 2));

process.exit(0);
