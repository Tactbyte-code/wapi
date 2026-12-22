import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addSection,
  updateSection,
  deleteSection,
  addLesson,
  updateLesson,
  deleteLesson,
  getCourseStudents,
  getAllStudents,
  enrollStudentManual,
  getCourseAffiliates,
  payoutCourseAffiliate
} from '../controllers/course.controller.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

// Multer storage for direct video uploads
const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = '/var/www/wapi-backend/uploads/courses/videos';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `video_${Date.now()}_${Math.random().toString(36).substring(2, 8)}${ext}`);
  }
});

const uploadVideo = multer({
  storage: videoStorage,
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB
});

// Video file upload
router.post('/upload-video', uploadVideo.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No video file uploaded' });
  }
  const publicUrl = `https://api.profiterasoft.com/uploads/courses/videos/${req.file.filename}`;
  return res.status(200).json({
    success: true,
    message: 'Video uploaded successfully',
    url: publicUrl,
    filename: req.file.filename,
    size: req.file.size
  });
});

// Multer storage for course thumbnails
const thumbnailStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = '/var/www/wapi-backend/uploads/courses/thumbnails';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    cb(null, `thumb_${Date.now()}_${Math.random().toString(36).substring(2, 8)}${ext}`);
  }
});

const uploadThumbnail = multer({
  storage: thumbnailStorage,
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB
});

// Course Thumbnail image upload
router.post('/upload-thumbnail', uploadThumbnail.single('thumbnail'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No thumbnail image uploaded' });

// Multer storage for certificate assets (custom background and signature)
const certStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = '/var/www/wapi-backend/uploads/courses/certificates';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    cb(null, `cert_${Date.now()}_${Math.random().toString(36).substring(2, 8)}${ext}`);
  }
});

const uploadCertAsset = multer({
  storage: certStorage,
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB
});

router.post('/upload-certificate-asset', uploadCertAsset.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  const host = req.headers['host'] || 'api.profiterasoft.com';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const publicUrl = `${proto}://${host}/uploads/courses/certificates/${req.file.filename}`;
  return res.status(200).json({
    success: true,
    message: 'Certificate asset uploaded successfully',
    url: publicUrl,
    filename: req.file.filename,
    size: req.file.size
  });
});
  }
  const publicUrl = `https://api.profiterasoft.com/uploads/courses/thumbnails/${req.file.filename}`;
  return res.status(200).json({
    success: true,
    message: 'Thumbnail uploaded successfully',
    url: publicUrl,
    filename: req.file.filename,
    size: req.file.size
  });
});

router.use(authenticate);



// Course CRUD
router.get('/', getCourses);
router.post('/', createCourse);

// Students roster (must be before /:id)
router.get('/students/all', getAllStudents);

router.get('/:id', getCourseById);
router.put('/:id', updateCourse);
router.delete('/:id', deleteCourse);

// Section CRUD
router.post('/:courseId/sections', addSection);
router.put('/sections/:sectionId', updateSection);
router.delete('/sections/:sectionId', deleteSection);

// Lesson CRUD
router.post('/:courseId/sections/:sectionId/lessons', addLesson);
router.put('/lessons/:lessonId', updateLesson);
router.delete('/lessons/:lessonId', deleteLesson);

// Course specific students & manual enrollment
router.get('/:courseId/students', getCourseStudents);
router.post('/:courseId/students/enroll', enrollStudentManual);

// Course affiliate management (Creator)
router.get('/:courseId/affiliates', getCourseAffiliates);
router.put('/:courseId/affiliates/:affiliateId/payout', payoutCourseAffiliate);

export default router;
