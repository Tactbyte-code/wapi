import https from "https";
import mongoose from "mongoose";

async function fixWaba() {
  await mongoose.connect("mongodb://127.0.0.1:27017/wapi");
  const db = mongoose.connection.db;

  const waba = await db.collection("whatsapp_wabas").findOne({ user_id: new mongoose.Types.ObjectId("6aa65332ce0ef52bbaa2cfdb") });
  const phone = await db.collection("whatsapp_phone_numbers").findOne({ user_id: new mongoose.Types.ObjectId("6aa65332ce0ef52bbaa2cfdb") });

  if (!waba || !waba.access_token) {
    console.log("No token found!");
    process.exit(1);
  }

  const token = waba.access_token;
  const phoneId = phone.phone_number_id;

  console.log("1. Querying Meta for WABA ID of Phone ID:", phoneId);

  const debugUrl = `https://graph.facebook.com/v22.0/debug_token?input_token=${token}&access_token=${token}`;
  https.get(debugUrl, (res) => {
    let data = "";
    res.on("data", chunk => data += chunk);
    res.on("end", async () => {
      try {
        const json = JSON.parse(data);
        console.log("Meta Token App ID:", json.data?.app_id);
        const granularScopes = json.data?.granular_scopes || [];
        let realWabaId = "";

        for (const s of granularScopes) {
          if (s.scope === "whatsapp_business_management" && s.target_ids && s.target_ids.length > 0) {
            realWabaId = s.target_ids[0];
          }
        }

        if (!realWabaId) {
          // Fallback query directly on phone number
          const pUrl = `https://graph.facebook.com/v22.0/${phoneId}?fields=whatsapp_business_account&access_token=${token}`;
          https.get(pUrl, (pRes) => {
            let pData = "";
            pRes.on("data", chunk => pData += chunk);
            pRes.on("end", async () => {
              const pJson = JSON.parse(pData);
              realWabaId = pJson.whatsapp_business_account?.id;
              await applyWaba(db, waba, realWabaId, token);
            });
          });
        } else {
          await applyWaba(db, waba, realWabaId, token);
        }
      } catch (err) {
        console.error("Parse error:", err);
        process.exit(1);
      }
    });
  });
}

async function applyWaba(db, waba, realWabaId, token) {
  if (!realWabaId) {
    console.log("Could not find WABA ID from Meta!");
    process.exit(1);
  }

  console.log("\nFOUND REAL WABA ID FROM META:", realWabaId);

  // Update in database
  await db.collection("whatsapp_wabas").updateOne(
    { _id: waba._id },
    { $set: { waba_id: realWabaId } }
  );
  console.log("Database updated successfully with WABA ID:", realWabaId);

  // Subscribe WABA to Webhook
  const req = https.request({
    hostname: "graph.facebook.com",
    path: `/v22.0/${realWabaId}/subscribed_apps?access_token=${token}`,
    method: "POST",
    headers: { "Content-Length": 0 }
  }, (res) => {
    let resData = "";
    res.on("data", chunk => resData += chunk);
    res.on("end", () => {
      console.log("\n=== META WEBHOOK SUBSCRIPTION RESULT ===");
      console.log(resData);
      console.log("=========================================");
      process.exit(0);
    });
  });
  req.end();
}

fixWaba();
