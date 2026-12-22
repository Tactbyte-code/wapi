import fs from 'fs';

try {
  let content = fs.readFileSync('/var/www/wapi-backend/utils/upload.js', 'utf-8');
  const oldBlock = `      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'File is too large.' });
      } else if (err) {
        return res.status(400).json({ message: err.message || 'File upload failed' });
      }`;

  const newBlock = `      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ message: 'File is too large.' });
        }
        return res.status(400).json({ message: err.message || 'File upload error', error: err.message });
      } else if (err) {
        return res.status(400).json({ message: err.message || 'File upload failed', error: err.message });
      }`;

  if (content.includes(oldBlock)) {
    content = content.replace(oldBlock, newBlock);
    fs.writeFileSync('/var/www/wapi-backend/utils/upload.js', content, 'utf-8');
    console.log("utils/upload.js patched successfully!");
  } else {
    console.log("Could not find target block in utils/upload.js or already patched");
  }

  let routeContent = fs.readFileSync('/var/www/wapi-backend/routes/campaign.routes.js', 'utf-8');
  if (routeContent.includes("{ name: 'carousel_files' }")) {
    routeContent = routeContent.replace("{ name: 'carousel_files' }", "{ name: 'carousel_files', maxCount: 10 }");
    fs.writeFileSync('/var/www/wapi-backend/routes/campaign.routes.js', routeContent, 'utf-8');
    console.log("routes/campaign.routes.js patched successfully!");
  } else {
    console.log("routes/campaign.routes.js already has maxCount or not matched");
  }
} catch (e) {
  console.error("Patch error:", e);
}
