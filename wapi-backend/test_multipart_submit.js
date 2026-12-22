import jwt from 'jsonwebtoken';
import fs from 'fs';

const JWT_SECRET = 'your-super-secret-jwt-key-change-in-production';
// Let's get real JWT_SECRET from /var/www/wapi-backend/.env
const env = fs.readFileSync('/var/www/wapi-backend/.env', 'utf-8');
const secretMatch = env.match(/JWT_SECRET=(.*)/);
const secret = secretMatch ? secretMatch[1].trim() : JWT_SECRET;

const token = jwt.sign({
  id: '6a8ef2b2ad61cf63fffe2d9a',
  owner_id: '6a8ef2b2ad61cf63fffe2d9a',
  role: 'admin',
  email: 'profitera.software@gmail.com'
}, secret, { expiresIn: '1h' });

async function testMultipart() {
  const form = new FormData();
  form.append('name', 'Test Carousel Campaign');
  form.append('template_id', '6ad63b078d296f200097f02b');
  form.append('platform', 'instagram');
  form.append('recipient_type', 'specific_contacts');
  form.append('specific_contacts', JSON.stringify(['6a9bcbef463661adf6133a4c']));
  form.append('is_published', 'true');
  form.append('carousel_cards_data', JSON.stringify([
    { header: { link: '{{LOCAL_FILE}}', type: 'image' } },
    { header: { link: '{{LOCAL_FILE}}', type: 'image' } }
  ]));

  const blob1 = new Blob(['fake image content 1'], { type: 'image/jpeg' });
  const blob2 = new Blob(['fake image content 2'], { type: 'image/jpeg' });
  form.append('carousel_files', blob1, 'test1.jpg');
  form.append('carousel_files', blob2, 'test2.jpg');

  console.log('Sending multipart request to http://127.0.0.1:5000/api/campaigns...');
  const start = Date.now();
  try {
    const res = await fetch('http://127.0.0.1:5000/api/campaigns', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: form
    });
    const text = await res.text();
    console.log(`Response in ${Date.now() - start}ms:`, res.status, text);
  } catch (err) {
    console.error(`Error after ${Date.now() - start}ms:`, err);
  }
}

testMultipart();
