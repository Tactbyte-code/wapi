import {
  getPublicCourseWebinars,
  postWebinarChatMessage
} from '../controllers/webinar.controller.js';
import express from 'express';
import jwt from 'jsonwebtoken';
import { uploader } from '../utils/upload.js';
import {
  getPublicCoursesList,
  getPublicCourse,
  enrollWithUpi,
  sendStudentOtp,
  verifyStudentOtp,
  getClassroomPlayer,
  markLessonComplete,
  submitQuiz,
  getCertificate,
  joinAffiliate,
  getMyAffiliateStats,
  trackAffiliateClick,
  askLessonAiAssistant,
  getCourseDiscussions,
  createCourseDiscussion,
  replyCourseDiscussion,
  toggleDiscussionLike,
  uploadDiscussionVoice,
  createGatewayOrder,
  verifyGatewayPayment
} from '../controllers/classroom.controller.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'wapi_super_secret_jwt_key_2026';

// Student Auth Middleware
const authenticateStudent = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Student authorization required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded.student_id) {
      return res.status(401).json({ success: false, message: 'Invalid student token' });
    }
    req.student = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
  }
};

// Optional Student or User Auth Middleware (for Discussions & AI doubts)
const optionalStudentOrUser = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded.student_id) {
        req.student = decoded;
      } else if (decoded.id || decoded.userId || decoded._id) {
        req.user = decoded;
      }
    } catch (err) {
      // Ignore invalid token in optional auth
    }
  }
  next();
};

// Public courses directory & single course
router.get('/courses', getPublicCoursesList);
router.get('/course/:slug', getPublicCourse);

// Student OTP Auth
router.post('/auth/send-otp', sendStudentOtp);
router.post('/auth/verify-otp', verifyStudentOtp);

// Affiliate Public Click Tracking
router.post('/course/:slug/affiliate/track-click', trackAffiliateClick);

// Authenticated Student Classroom
router.get('/course/:slug/player', authenticateStudent, getClassroomPlayer);
router.post('/lessons/:lessonId/complete', authenticateStudent, markLessonComplete);

// Quiz Submission
router.post('/lessons/:lessonId/submit-quiz', authenticateStudent, submitQuiz);

// Certificate Generation
router.get('/course/:slug/certificate', authenticateStudent, getCertificate);

// Affiliate Registration & Stats for Student
router.post('/course/:slug/affiliate/join', authenticateStudent, joinAffiliate);
router.get('/course/:slug/affiliate/my-stats', authenticateStudent, getMyAffiliateStats);

// Live Webinars for Student Classroom
router.get('/course/:slug/webinars', getPublicCourseWebinars);
router.post('/webinars/:webinarId/chat', postWebinarChatMessage);

// ==========================================
// AI DOUBT SOLVER ASSISTANT
// ==========================================
router.post('/course/:slug/doubt-solver', optionalStudentOrUser, askLessonAiAssistant);
router.post('/course/:slug/ai-assistant', optionalStudentOrUser, askLessonAiAssistant);

// ==========================================
// STUDENT COMMUNITY / DISCUSSIONS
// ==========================================
router.get('/course/:slug/discussions', optionalStudentOrUser, getCourseDiscussions);
router.post('/course/:slug/discussions', optionalStudentOrUser, createCourseDiscussion);
router.post('/course/:slug/discussions/:id/reply', optionalStudentOrUser, replyCourseDiscussion);
router.post('/course/:slug/discussions/:id/like', optionalStudentOrUser, toggleDiscussionLike);

// Voice Note Upload
router.post(
  '/course/:slug/discussions/upload-voice',
  optionalStudentOrUser,
  uploader('discussions').single('audio'),
  uploadDiscussionVoice
);

// UPI Enrollment & Payment Verification
router.post('/course/:slug/enroll-upi', enrollWithUpi);
router.post('/course/:slug/create-gateway-order', createGatewayOrder);
router.post('/course/:slug/verify-gateway-payment', verifyGatewayPayment);

export default router;
