
const mongoose = require("mongoose");
mongoose.connect("mongodb://localhost:27017/wapi").then(async () => {
  const db = mongoose.connection.db;
  const userId = new mongoose.Types.ObjectId("6a8ef2b2ad61cf63fffe2d9a");
  const wabaId = new mongoose.Types.ObjectId("6a8fd365572e106f662d918a");

  const t1 = {"name": "lead_alert_utility", "parameter_format": "POSITIONAL", "components": [{"type": "BODY", "text": "Hello {{1}}, we have received your request regarding {{2}}. Our representative will contact you shortly.", "example": {"body_text": [["Customer", "your inquiry"]]}}], "language": "en_US", "status": "APPROVED", "category": "UTILITY", "disable_ios_autofill": false, "is_primary_device_delivery_only": false, "id": "1795999231550552"};
  const t2 = {"name": "owner_lead_notification", "parameter_format": "POSITIONAL", "components": [{"type": "BODY", "text": "New lead alert: You have received a new inquiry from {{1}} (Phone: {{2}}). Query: {{3}}. Please follow up.", "example": {"body_text": [["Rahul Sharma", "919876543210", "Need consultation"]]}}], "language": "en_US", "status": "PENDING", "category": "UTILITY", "disable_ios_autofill": false, "is_primary_device_delivery_only": false, "id": "1789366495607659"};

  for (const meta of [t1, t2]) {
    if (!meta) continue;
    let bodyText = "";
    const bodyVars = [];
    if (meta.components) {
      for (const comp of meta.components) {
        if (comp.type === "BODY") {
          bodyText = comp.text || "";
          const matches = bodyText.match(/\{(\d+)\}/g) || [];
          matches.forEach(m => {
            const key = m.replace(/[\{}]/g, '');
            if (!bodyVars.find(v => v.key === key)) {
              bodyVars.push({ key: key, fallback: "" });
            }
          });
        }
      }
    }

    const doc = {
      user_id: userId,
      waba_id: wabaId,
      template_name: meta.name,
      language: meta.language,
      category: meta.category,
      status: meta.status.toLowerCase(),
      header: null,
      message_body: bodyText,
      body_variables: bodyVars,
      footer_text: null,
      buttons: [],
      meta_template_id: String(meta.id),
      parameter_format: "positional",
      is_admin_template: false,
      template_type: "standard",
      platform: "whatsapp",
      rejection_reason: "NONE",
      deleted_at: null,
      updated_at: new Date()
    };

    const res = await db.collection("templates").updateOne(
      { template_name: meta.name, user_id: userId },
      { $set: doc, $setOnInsert: { created_at: new Date() } },
      { upsert: true }
    );
    console.log("Upserted template in MongoDB:", meta.name, "Matched:", res.matchedCount, "UpsertedId:", res.upsertedId);
  }
  process.exit(0);
});
