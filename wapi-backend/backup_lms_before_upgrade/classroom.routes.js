import express from 'express';
import jwt from 'jsonwebtoken';
import {
  getPublicCourse,
  sendStudentOtp,
  verifyStudentOtp,
  getClassroomPlayer,
  markLessonComplete,
  submitQuiz,
  getCertificate,
  joinAffiliate,
  getMyAffiliateStats,
  trackAffiliateClick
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

// Public course landing page / syllabus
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

export default router;
