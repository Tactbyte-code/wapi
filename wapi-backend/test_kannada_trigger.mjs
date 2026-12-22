import axios from 'axios';

async function run() {
  const payload = {
    object: 'instagram',
    entry: [
      {
        id: '17841422593010049',
        time: Math.floor(Date.now() / 1000),
        messaging: [
          {
            sender: { id: '2178890309638709' },
            recipient: { id: '17841422593010049' },
            timestamp: Date.now(),
            message: {
              mid: 'test_kannada_' + Date.now(),
              text: 'ನಮಸ್ಕಾರ'
            }
          }
        ]
      }
    ]
  };

  try {
    const res = await axios.post('http://localhost:5000/api/webhook/instagram', payload);
    console.log('Webhook Response:', res.status, res.data);
  } catch (err) {
    console.log('Webhook Error:', err.response ? err.response.data : err.message);
  }
}
run();
