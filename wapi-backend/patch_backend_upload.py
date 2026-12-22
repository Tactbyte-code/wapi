import re

with open('/var/www/wapi-backend/utils/upload.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix MulterError handling in handleUpload
old_block = '''      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'File is too large.' });
      } else if (err) {
        return res.status(400).json({ message: err.message || 'File upload failed' });
      }'''

new_block = '''      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ message: 'File is too large.' });
        }
        return res.status(400).json({ message: err.message || 'File upload error', error: err.message });
      } else if (err) {
        return res.status(400).json({ message: err.message || 'File upload failed', error: err.message });
      }'''

if old_block in content:
    content = content.replace(old_block, new_block)
    with open('/var/www/wapi-backend/utils/upload.js', 'w', encoding='utf-8') as f:
        f.write(content)
    print("utils/upload.js patched successfully!")
else:
    print("Could not find exact block in utils/upload.js")

# Fix routes/campaign.routes.js maxCount
with open('/var/www/wapi-backend/routes/campaign.routes.js', 'r', encoding='utf-8') as f:
    routes_content = f.read()

old_route = "{ name: 'carousel_files' }"
new_route = "{ name: 'carousel_files', maxCount: 10 }"

if old_route in routes_content:
    routes_content = routes_content.replace(old_route, new_route)
    with open('/var/www/wapi-backend/routes/campaign.routes.js', 'w', encoding='utf-8') as f:
        f.write(routes_content)
    print("routes/campaign.routes.js patched successfully!")
else:
    print("Could not find carousel_files in routes/campaign.routes.js or already patched")
