
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');
const userId = "6ac4d5f0314a929c4556375f";

const phoneDocs = await mongoose.connection.db.collection('whatsapp_phone_numbers').find({
  user_id: new mongoose.Types.ObjectId(userId),
  deleted_at: null
}).toArray();

const myPhoneNumbers = [];
for (const p of phoneDocs) {
  if (p.display_phone_number) myPhoneNumbers.push(p.display_phone_number);
  const clean = (p.display_phone_number || '').replace(/[^0-9]/g, '');
  if (clean) myPhoneNumbers.push(clean);
}
console.log("MY PHONE NUMBERS:", myPhoneNumbers);

const matchQuery = {
  user_id: new mongoose.Types.ObjectId(userId),
  message_type: { $ne: 'reaction' },
  deleted_at: null,
  $or: [
    { sender_number: { $in: myPhoneNumbers } },
    { recipient_number: { $in: myPhoneNumbers } }
  ]
};

const result = await mongoose.connection.db.collection('messages').aggregate([
  { $match: matchQuery },
  { $sort: { wa_timestamp: -1 } },
  {
    $group: {
      _id: {
        $cond: [
          { $in: ["$sender_number", myPhoneNumbers] },
          "$recipient_number",
          "$sender_number"
        ]
      },
      lastMessage: { $first: "$$ROOT" }
    }
  },
  {
    $lookup: {
      from: 'contacts',
      let: { contactNum: "$_id", cId: "$lastMessage.contact_id" },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ["$created_by", new mongoose.Types.ObjectId(userId)] },
                { $eq: ["$deleted_at", null] },
                {
                  $or: [
                    { $eq: ["$_id", "$$cId"] },
                    { $eq: ["$phone_number", "$$contactNum"] },
                    { $eq: ["$whatsapp_bsuid", "$$contactNum"] }
                  ]
                }
              ]
            }
          }
        }
      ],
      as: 'contact'
    }
  },
  { $unwind: { path: "$contact", preserveNullAndEmptyArrays: true } },
  { $sort: { "lastMessage.wa_timestamp": -1 } }
]).toArray();

console.log("TOTAL CHATS FOUND:", result.length);
for (const r of result) {
  console.log("CHAT ID:", r._id, "| NAME:", r.contact?.name, "| NUMBER:", r.contact?.phone_number, "| LAST_MSG:", r.lastMessage?.content?.slice(0, 50));
}
process.exit(0);
