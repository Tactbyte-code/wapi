
import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/wapi');

const renderedText = `Hi Ritam Bhowmick,

Thank you for shopping with us! Your COD order #1600 has been received successfully. 💚

Order Amount: ₹419.00  
Items: Ishita Veda “Nature’s Glow” 3-in-1 Essential Skincare Combo (x1)  
Payment Method: Cash on Delivery (COD)

Please confirm that you would like to receive this order.`;

const res = await mongoose.connection.db.collection('messages').updateMany(
  {
    contact_id: new mongoose.Types.ObjectId("6ac73fbde9589d43dc731f4a"),
    message_type: 'template'
  },
  {
    $set: {
      content: renderedText,
      "metadata.variables": {
        "1": "Ritam Bhowmick",
        "2": "#1600",
        "3": "419.00",
        "4": "Ishita Veda “Nature’s Glow” 3-in-1 Essential Skincare Combo (x1)"
      }
    }
  }
);
console.log("Updated existing messages for Ritam Bhowmick:", res);
process.exit(0);
