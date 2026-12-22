import axios from 'axios';

async function run() {
  const payload = {
    object: 'instagram',
    entry: [
      {
        id: '17841432150912789',
        time: Math.floor(Date.now() / 1000),
        messaging: [
          {
            sender: { id: '17841432150912789' },
            recipient: { id: '1800904671164038' },
            timestamp: Date.now(),
            message: {
              mid: 'test_mirror_' + Date.now(),
              text: 'this dummy message.',
              is_echo: true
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
