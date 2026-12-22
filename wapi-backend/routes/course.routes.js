import {
  getCourseWebinars,
  createWebinar,
  updateWebinar,
  deleteWebinar,
  sendWebinarReminder,
  getWebinarById,
  updateWebinarWatchRoom,
  getPublicWatchRoom,
  postWebinarChatMessage
,
  getWebinarAnalytics,
  exportWebinarRegistrants,
  resetWebinarAnalytics,
  addWebinarRegistrant,
  updateRegistrantCallStatus,
  deleteWebinarRegistrant,
  publicRegisterWebinar,
  publicTrackAttendancePing,
  publicSubmitPoll
} from '../controllers/webinar.controller.js';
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
  limits: { fileSize: 2 * 1024 * 1024 * 1024 } // 2GB
});

// Multer storage for webinar pre-recorded video uploads
const webinarVideoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = '/var/www/wapi-backend/uploads/webinars/videos';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `webinar_${Date.now()}_${Math.random().toString(36).substring(2, 8)}${ext}`);
  }
});

const uploadWebinarVideo = multer({
  storage: webinarVideoStorage,
  limits: { fileSize: 2 * 1024 * 1024 * 1024 }, // 2GB
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['video/mp4', 'video/webm', 'video/avi', 'video/mov', 'video/x-msvideo', 'video/quicktime', 'video/x-matroska'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only video files (MP4, WebM, AVI, MOV, MKV) are allowed'));
    }
  }
});

// Video file upload (Course Lesson)
router.post('/upload-video', uploadVideo.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No video file uploaded' });
  }
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://api.profiterasoft.com';
  const publicUrl = `${apiBase}/uploads/courses/videos/${req.file.filename}`;
  return res.status(200).json({
    success: true,
    message: 'Video uploaded successfully',
    url: publicUrl,
    filename: req.file.filename,
    size: req.file.size
  });
});

// Webinar pre-recorded video upload endpoint
router.post('/upload-webinar-video', uploadWebinarVideo.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No video file uploaded' });
  }
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://api.profiterasoft.com';
  const publicUrl = `${apiBase}/uploads/webinars/videos/${req.file.filename}`;
  return res.status(200).json({
    success: true,
    message: 'Webinar video uploaded successfully',
    url: publicUrl,
    data: {
      video_url: publicUrl,
      filename: req.file.filename,
      size: req.file.size
    },
    filename: req.file.filename,
    size: req.file.size
  });
});

// Webinar direct video upload from Webinar Builder (matches /api/courses/webinars/:webinarId/upload-video)
router.post('/webinars/:webinarId/upload-video', uploadWebinarVideo.single('video'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No video file uploaded' });
  }
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://api.profiterasoft.com';
  const publicUrl = `${apiBase}/uploads/webinars/videos/${req.file.filename}`;

  try {
    const { default: Webinar } = await import('../models/course-webinar.model.js');
    const webinar = await Webinar.findById(req.params.webinarId);
    if (webinar) {
      webinar.video_type = 'upload';
      webinar.video_url = publicUrl;
      webinar.video_filename = req.file.originalname || req.file.filename;
      await webinar.save();
    }
  } catch (err) {
    console.error('Error updating webinar with uploaded video:', err.message);
  }

  return res.status(200).json({
    success: true,
    message: 'Webinar video uploaded successfully',
    data: {
      video_url: publicUrl,
      filename: req.file.filename,
      size: req.file.size
    },
    url: publicUrl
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
  }
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://api.profiterasoft.com';
  const publicUrl = `${apiBase}/uploads/courses/thumbnails/${req.file.filename}`;
  return res.status(200).json({
    success: true,
    message: 'Thumbnail uploaded successfully',
    url: publicUrl,
    filename: req.file.filename,
    size: req.file.size
  });
});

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


// Public Watch Room routes (Attendees - No Login Required)
router.get('/public/webinars/:webinarId/room', getPublicWatchRoom);
router.post('/public/webinars/:webinarId/chat', postWebinarChatMessage);
router.post('/public/webinars/:webinarId/register', publicRegisterWebinar);
router.post('/public/webinars/:webinarId/track', publicTrackAttendancePing);
router.post('/public/webinars/:webinarId/poll-response', publicSubmitPoll);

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


// Live Webinars Management (Instructor)
router.get('/:courseId/webinars', authenticate, getCourseWebinars);
router.post('/:courseId/webinars', authenticate, uploadWebinarVideo.single('video'), createWebinar);
router.put('/:courseId/webinars/:webinarId', authenticate, uploadWebinarVideo.single('video'), updateWebinar);
router.delete('/:courseId/webinars/:webinarId', authenticate, deleteWebinar);
router.post('/:courseId/webinars/:webinarId/send-reminder', authenticate, sendWebinarReminder);

// Watch Room Builder Endpoints (Instructor)
router.get('/webinars/:webinarId', authenticate, getWebinarById);
router.put('/webinars/:webinarId/watch-room', authenticate, updateWebinarWatchRoom);

// Webinar Analytics & Leads Tracking (Instructor)
router.get('/webinars/:webinarId/analytics', authenticate, getWebinarAnalytics);
router.get('/webinars/:webinarId/registrants/export', authenticate, exportWebinarRegistrants);
router.post('/webinars/:webinarId/registrants', authenticate, addWebinarRegistrant);
router.delete('/webinars/:webinarId/analytics/reset', authenticate, resetWebinarAnalytics);
router.put('/webinars/registrants/:registrantId/call-status', authenticate, updateRegistrantCallStatus);
router.delete('/webinars/registrants/:registrantId', authenticate, deleteWebinarRegistrant);

export default router;

