# WAPI SaaS — Complete Installation Guide (Ubuntu 22.04 / 24.04 LTS)

## 1. Package Contents
- `wapi-backend/` — Node.js (Express 5 + Socket.IO + BullMQ + Mongoose) API & Webhook Server (Port `5000`)
- `wapi-frontend/` — Next.js 16 Customer SaaS Dashboard (Port `3000`)
- `wapi-admin/` — Next.js 16 Super Admin Panel (Port `3001`)
- `ecosystem.config.example.js` — PM2 process manager template

---

## 2. Server Requirements
| Scale | vCPU | RAM | Storage |
|---|---|---|---|
| Up to 100 tenants | 4 vCPU | 8 GB RAM | 80 GB NVMe |
| Up to 500 tenants | 8 vCPU | 16 GB RAM | 160 GB NVMe |
| Up to 1,000 tenants | 16 vCPU | 32 GB RAM | 320 GB NVMe |

Required services:
- **Node.js** `v20+` or `v22+`
- **MongoDB** `v7.0+`
- **Redis** `v7.0+` (for BullMQ queues)
- **Nginx** + **Certbot** (HTTPS / SSL)
- **PM2** (`npm install -g pm2`)

---

## 3. Install System Dependencies
```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx redis-server certbot python3-certbot-nginx
sudo npm install -g pm2
```
Install MongoDB 7.0+ (following official MongoDB Ubuntu instructions) and enable both `mongod` and `redis-server`.

---

## 4. Deploy Applications
Upload `wapi-backend`, `wapi-frontend`, and `wapi-admin` to `/var/www/`.

### 4.1 Backend (`wapi-backend`)
```bash
cd /var/www/wapi-backend
cp .env.example .env
# Edit .env with your MongoDB URI, Redis, domain URLs, JWT/SESSION secrets, SMTP, and Meta Verify Token
npm install --omit=dev
npm run seed
```

### 4.2 Frontend (`wapi-frontend`)
```bash
cd /var/www/wapi-frontend
cp .env.example .env
# Edit .env with your api.yourdomain.com & app.yourdomain.com URLs
npm install
npm run build
```

### 4.3 Admin Panel (`wapi-admin`)
```bash
cd /var/www/wapi-admin
cp .env.example .env
# Edit .env with your api.yourdomain.com & admin.yourdomain.com URLs
npm install
npm run build
```

---

## 5. Start All Services with PM2
```bash
cp /var/www/ecosystem.config.example.js /var/www/ecosystem.config.js
pm2 start /var/www/ecosystem.config.js
pm2 save
pm2 startup
```

---

## 6. Configure Nginx Reverse Proxy + SSL
Create 3 Nginx server blocks and run `certbot --nginx`:
1. `api.yourdomain.com` -> `proxy_pass http://127.0.0.1:5000;` (ensure `Upgrade` & `Connection "upgrade"` headers are set for `/socket.io/`)
2. `app.yourdomain.com` -> `proxy_pass http://127.0.0.1:3000;` (also proxy `/api`, `/socket.io/`, and `/uploads/` to `http://127.0.0.1:5000` if sharing API paths)
3. `admin.yourdomain.com` -> `proxy_pass http://127.0.0.1:3001;`

---

## 7. Meta WhatsApp Cloud API Setup
1. In **Meta for Developers -> Your App -> WhatsApp -> Configuration**:
   - **Callback URL:** `https://api.yourdomain.com/webhook/whatsapp`
   - **Verify Token:** Must match `WHATSAPP_VERIFY_TOKEN` in `wapi-backend/.env`
   - Subscribe to `messages`, `message_template_status_update`, `account_update`, `calls`, etc.
2. In **Admin Panel -> Settings**, configure your Meta App ID, App Secret, Razorpay/Stripe keys, and SMTP details.
