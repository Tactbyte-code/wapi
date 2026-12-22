
import jwt from 'jsonwebtoken';
import http from 'http';

// Create a JWT for user 6a8ef2b2ad61cf63fffe2d9a
// We need the JWT_SECRET from backend .env
import dotenv from 'dotenv';
dotenv.config({ path: '/var/www/wapi-backend/.env' });

const token = jwt.sign(
  {
    id: '6a8ef2b2ad61cf63fffe2d9a',
    owner_id: '6a8ef2b2ad61cf63fffe2d9a',
    role: 'user',
    email: 'test@profiterasoft.com'
  },
  process.env.JWT_SECRET || 'secret'
);

const url = 'http://127.0.0.1:5000/api/appointments/configs?page=1&limit=10&search=&sort_by=created_at&sort_order=desc&waba_id=6a8fd365572e106f662d918a';

fetch(url, {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
.then(r => r.json())
.then(data => {
  console.log('GET CONFIGS RESPONSE:');
  console.log(JSON.stringify(data, null, 2));
  process.exit(0);
})
.catch(err => {
  console.error('FETCH ERROR:', err);
  process.exit(1);
});
