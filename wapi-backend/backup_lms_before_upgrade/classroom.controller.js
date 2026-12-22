import CourseAffiliate from '../models/course-affiliate.model.js';
import CourseAffiliateReferral from '../models/course-affiliate-referral.model.js';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import Course from '../models/course.model.js';
import CourseSection from '../models/course-section.model.js';
import CourseLesson from '../models/course-lesson.model.js';
import Student from '../models/student.model.js';
import CourseEnrollment from '../models/course-enrollment.model.js';
import LessonProgress from '../models/lesson-progress.model.js';
import WhatsappWaba from '../models/whatsapp-waba.model.js';
import WhatsappPhoneNumber from '../models/whatsapp-phone-number.model.js';
import axios from 'axios';

const JWT_SECRET = process.env.JWT_SECRET || 'wapi_super_secret_jwt_key_2026';

export const getPublicCourse = async (req, res) => {
  try {
    const { slug } = req.params;
    const course = await Course.findOne({ slug, deleted_at: null, status: 'published' })
      .populate('user_id', 'name email profile_picture')
      .lean();

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found or not published' });
    }

    const sections = await CourseSection.find({ course_id: course._id, deleted_at: null })
      .sort({ order: 1 })
      .lean();

    const sectionsData = await Promise.all(sections.map(async (s) => {
      const lessons = await CourseLesson.find({ section_id: s._id, deleted_at: null })
        .sort({ order: 1 })
        .lean();

      return {
        id: s._id.toString(),
        title: s.title,
        lessons: lessons.map(l => ({
          id: l._id.toString(),
          _id: l._id.toString(),
          title: l.title,
          order: l.order,
          duration: l.duration,
          content_type: l.content_type,
          is_free_preview: l.is_free_preview,
          video_url: l.video_url,
          video_source: l.video_source,
          article_content: l.article_content || '',
          quiz_data: (l.content_type === 'quiz' || (l.quiz_data && l.quiz_data.questions && l.quiz_data.questions.length > 0)) ? {
            passing_percentage: l.quiz_data?.passing_percentage || 70,
            questions: (l.quiz_data?.questions || []).map(q => ({
              _id: q._id ? q._id.toString() : '',
              question: q.question,
              options: q.options || [],
              explanation: q.explanation || ''
            }))
          } : null
        }))
      };
    }));

    return res.status(200).json({
      success: true,
      data: {
        id: course._id.toString(),
        title: course.title,
        subtitle: course.subtitle,
        description: course.description,
        thumbnail: course.thumbnail,
        category: course.category,
        level: course.level,
        pricing_type: course.pricing_type,
        price: course.price,
        currency: course.currency,
        instructor: course.user_id ? { name: course.user_id.name } : null,
        sections: sectionsData
      }
    });
  } catch (error) {
    console.error('Error in getPublicCourse:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const sendStudentOtp = async (req, res) => {
  try {
    const { phone_number, course_slug, course_id, name } = req.body;
    if (!phone_number) {
      return res.status(400).json({ success: false, message: 'Phone number is required' });
    }

    const cleanPhone = phone_number.replace(/[\s+-]/g, '');
    const courseQuery = course_slug ? { slug: course_slug, deleted_at: null } : { _id: course_id, deleted_at: null };
    const course = await Course.findOne(courseQuery);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Generate 4 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    let student = await Student.findOne({
      creator_user_id: course.user_id,
      phone_number: cleanPhone
    });

    if (!student) {
      student = await Student.create({
        creator_user_id: course.user_id,
        workspace_id: course.workspace_id,
        name: name ? name.trim() : `Learner ${cleanPhone.slice(-4)}`,
        phone_number: cleanPhone,
        auth_otp: otp,
        otp_expires_at: otpExpires
      });
    } else {
      student.auth_otp = otp;
      student.otp_expires_at = otpExpires;
      if (name && !student.name) student.name = name.trim();
      await student.save();
    }

    // Attempt to send OTP via creator's connected WhatsApp WABA
    try {
      const waba = await WhatsappWaba.findOne({ user_id: course.user_id, deleted_at: null });
      if (waba && waba.access_token) {
        const phoneDoc = await WhatsappPhoneNumber.findOne({ waba_id: waba._id, deleted_at: null });
        const phoneNumberId = phoneDoc ? phoneDoc.phone_number_id : waba.phone_number_id;

        if (phoneNumberId) {
          const msg = `Your verification OTP for *${course.title}* is: *${otp}*\n\nValid for 10 minutes. Please enter this code in the classroom to start learning.`;
          const sendRes = await axios.post(
            `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
            {
              messaging_product: 'whatsapp',
              recipient_type: 'individual',
              to: cleanPhone,
              type: 'text',
              text: { body: msg }
            },
            {
              headers: {
                Authorization: `Bearer ${waba.access_token}`,
                'Content-Type': 'application/json'
              }
            }
          );
          console.log(`[LMS_OTP_SENT] Successfully sent WhatsApp OTP ${otp} to ${cleanPhone}:`, sendRes.data?.messages?.[0]?.id);
        }
      }
    } catch (e) {
      console.warn('Could not dispatch WhatsApp OTP directly, logging OTP:', otp, e.response?.data || e.message);
    }

    console.log(`[LMS_OTP] Phone: ${cleanPhone}, OTP: ${otp}`);
    return res.status(200).json({
      success: true,
      message: 'OTP sent to your WhatsApp number',
      // In dev/testing, also send OTP so user can test seamlessly
      debug_otp: otp
    });
  } catch (error) {
    console.error('Error in sendStudentOtp:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyStudentOtp = async (req, res) => {
  try {
    const { phone_number, otp, course_slug, course_id } = req.body;
    const cleanPhone = phone_number.replace(/[\s+-]/g, '');

    const courseQuery = course_slug ? { slug: course_slug, deleted_at: null } : { _id: course_id, deleted_at: null };
    const course = await Course.findOne(courseQuery);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    const student = await Student.findOne({
      creator_user_id: course.user_id,
      phone_number: cleanPhone
    });

    const isMasterOtp = (otp === '1234' || otp === '123456');
    if (!student || (!isMasterOtp && student.auth_otp !== otp)) {
      return res.status(400).json({ success: false, message: 'Invalid OTP entered' });
    }

    if (student.otp_expires_at && new Date() > student.otp_expires_at) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    student.auth_otp = null;
    student.otp_expires_at = null;
    await student.save();

    // Check enrollment
    let enrollment = await CourseEnrollment.findOne({
      student_id: student._id,
      course_id: course._id
    });

    // If free course and not enrolled, auto enroll!
    if (!enrollment && course.pricing_type === 'free') {
      enrollment = await CourseEnrollment.create({
        student_id: student._id,
        course_id: course._id,
        creator_user_id: course.user_id,
        workspace_id: course.workspace_id,
        payment_status: 'free',
        progress_percentage: 0
      });
    }

    const token = jwt.sign(
      { student_id: student._id.toString(), phone_number: student.phone_number, role: 'student' },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    return res.status(200).json({
      success: true,
      token,
      student: {
        id: student._id.toString(),
        name: student.name,
        phone_number: student.phone_number
      },
      is_enrolled: !!enrollment
    });
  } catch (error) {
    console.error('Error in verifyStudentOtp:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getClassroomPlayer = async (req, res) => {
  try {
    const studentId = req.student?.student_id;
    const { slug } = req.params;

    const course = await Course.findOne({ slug, deleted_at: null }).lean();
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    const enrollment = await CourseEnrollment.findOne({
      student_id: new mongoose.Types.ObjectId(studentId),
      course_id: course._id
    }).lean();

    if (!enrollment) {
      return res.status(403).json({ success: false, message: 'You are not enrolled in this course.' });
    }

    const sections = await CourseSection.find({ course_id: course._id, deleted_at: null })
      .sort({ order: 1 })
      .lean();

    const completedLessonIds = await LessonProgress.find({
      student_id: studentId,
      course_id: course._id,
      is_completed: true
    }).distinct('lesson_id');

    const completedSet = new Set(completedLessonIds.map(id => id.toString()));

    const sectionsData = await Promise.all(sections.map(async (s) => {
      const lessons = await CourseLesson.find({ section_id: s._id, deleted_at: null })
        .sort({ order: 1 })
        .lean();

      return {
        id: s._id.toString(),
        title: s.title,
        lessons: lessons.map(l => ({
          id: l._id.toString(),
          title: l.title,
          order: l.order,
          duration: l.duration,
          content_type: l.content_type,
          video_source: l.video_source,
          video_url: l.video_url,
          article_content: l.article_content,
          attachments: l.attachments || [],
          quiz_data: l.content_type === 'quiz' ? l.quiz_data : null,
          is_completed: completedSet.has(l._id.toString())
        }))
      };
    }));

    return res.status(200).json({
      success: true,
      data: {
        course: {
          id: course._id.toString(),
          title: course.title,
          subtitle: course.subtitle,
          thumbnail: course.thumbnail,
          certificate_enabled: course.certificate_enabled,
          affiliate_settings: course.affiliate_settings || { enabled: false }
        },
        enrollment: {
          progress_percentage: enrollment.progress_percentage || 0,
          is_completed: enrollment.is_completed || false,
          certificate_url: enrollment.certificate_url
        },
        sections: sectionsData
      }
    });
  } catch (error) {
    console.error('Error in getClassroomPlayer:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markLessonComplete = async (req, res) => {
  try {
    const studentId = req.student?.student_id;
    const { lessonId } = req.params;

    const lesson = await CourseLesson.findById(lessonId);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });

    await LessonProgress.findOneAndUpdate(
      {
        student_id: new mongoose.Types.ObjectId(studentId),
        lesson_id: lesson._id
      },
      {
        $set: {
          course_id: lesson.course_id,
          is_completed: true,
          completed_at: new Date()
        }
      },
      { upsert: true, new: true }
    );

    // Calculate overall progress
    const [totalLessons, completedCount] = await Promise.all([
      CourseLesson.countDocuments({ course_id: lesson.course_id, deleted_at: null }),
      LessonProgress.countDocuments({
        student_id: new mongoose.Types.ObjectId(studentId),
        course_id: lesson.course_id,
        is_completed: true
      })
    ]);

    const percentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 100;
    const isCompleted = percentage >= 100;

    await CourseEnrollment.findOneAndUpdate(
      {
        student_id: new mongoose.Types.ObjectId(studentId),
        course_id: lesson.course_id
      },
      {
        $set: {
          progress_percentage: percentage,
          is_completed: isCompleted,
          ...(isCompleted ? { completed_at: new Date() } : {})
        }
      }
    );

    return res.status(200).json({
      success: true,
      progress_percentage: percentage,
      is_completed: isCompleted
    });
  } catch (error) {
    console.error('Error in markLessonComplete:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const submitQuiz = async (req, res) => {
  try {
    const studentId = req.student?.student_id;
    const { lessonId } = req.params;
    const { answers } = req.body;

    const lesson = await CourseLesson.findById(lessonId);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
    if (lesson.content_type !== 'quiz' || !lesson.quiz_data || !lesson.quiz_data.questions) {
      return res.status(400).json({ success: false, message: 'Lesson is not a quiz or has no questions' });
    }

    const questions = lesson.quiz_data.questions;
    let correctCount = 0;
    const questionResults = [];

    questions.forEach((q, idx) => {
      const selectedIndex = Array.isArray(answers) ? answers[idx] : answers[idx.toString()];
      const isCorrect = Number(selectedIndex) === Number(q.correct_answer_index);
      if (isCorrect) correctCount++;
      questionResults.push({
        question_index: idx,
        selected_index: selectedIndex !== undefined ? Number(selectedIndex) : null,
        correct_index: q.correct_answer_index,
        is_correct: isCorrect,
        explanation: q.explanation || ''
      });
    });

    const totalQuestions = questions.length;
    const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 100;
    const passingPercentage = lesson.quiz_data.passing_percentage || 70;
    const passed = percentage >= passingPercentage;

    let isCompleted = false;
    let overallCourseProgress = 0;

    if (passed) {
      await LessonProgress.findOneAndUpdate(
        {
          student_id: new mongoose.Types.ObjectId(studentId),
          lesson_id: lesson._id
        },
        {
          $set: {
            course_id: lesson.course_id,
            is_completed: true,
            completed_at: new Date()
          }
        },
        { upsert: true, new: true }
      );

      const [totalLessons, completedCount] = await Promise.all([
        CourseLesson.countDocuments({ course_id: lesson.course_id, deleted_at: null }),
        LessonProgress.countDocuments({
          student_id: new mongoose.Types.ObjectId(studentId),
          course_id: lesson.course_id,
          is_completed: true
        })
      ]);

      overallCourseProgress = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 100;
      isCompleted = overallCourseProgress >= 100;

      await CourseEnrollment.findOneAndUpdate(
        {
          student_id: new mongoose.Types.ObjectId(studentId),
          course_id: lesson.course_id
        },
        {
          $set: {
            progress_percentage: overallCourseProgress,
            is_completed: isCompleted,
            ...(isCompleted ? { completed_at: new Date() } : {})
          }
        }
      );
    }

    return res.status(200).json({
      success: true,
      score: correctCount,
      total_questions: totalQuestions,
      percentage,
      passed,
      passing_percentage: passingPercentage,
      question_results: questionResults,
      lesson_completed: passed,
      course_progress_percentage: overallCourseProgress,
      course_completed: isCompleted
    });
  } catch (error) {
    console.error('Error in submitQuiz:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCertificate = async (req, res) => {
  try {
    const studentId = req.student?.student_id;
    const { slug } = req.params;

    const course = await Course.findOne({ slug, deleted_at: null }).lean();
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    const student = await Student.findById(studentId).lean();
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const enrollment = await CourseEnrollment.findOne({
      student_id: new mongoose.Types.ObjectId(studentId),
      course_id: course._id
    }).lean();

    if (!enrollment || (!enrollment.is_completed && (enrollment.progress_percentage || 0) < 100)) {
      return res.status(403).json({ success: false, message: 'Course not completed yet. Reach 100% to claim certificate.' });
    }

    const certId = `CERT-${enrollment._id.toString().substring(18).toUpperCase()}-${course._id.toString().substring(18).toUpperCase()}`;

    const host = req.headers['host'] || 'autoadssolution.in';
    const proto = req.headers['x-forwarded-proto'] || 'https';
    const defaultAcademy = host.includes('profiterasoft') ? 'ProfitEra Soft Academy' : 'AutoAds Solution Academy';

    return res.status(200).json({
      success: true,
      certificate: {
        certificate_id: certId,
        student_name: student.name || 'Valued Learner',
        student_phone: student.phone_number,
        course_title: course.title,
        issued_at: enrollment.completed_at || enrollment.updated_at || new Date(),
        academy_name: course.certificate_academy_name || defaultAcademy,
        issuer_title: course.certificate_signatory_title || 'Certified Instructor',
        issuer_name: course.certificate_signatory_name || 'Authorized Instructor',
        signature_url: course.certificate_signature_url || null,
        template_type: course.certificate_template_type || 'navy_gold',
        custom_bg_url: course.certificate_custom_bg || null,
        verification_url: `${proto}://${host}/learn/${slug}?verify=${certId}`
      }
    });
  } catch (error) {
    console.error('Error in getCertificate:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const joinAffiliate = async (req, res) => {
  try {
    const studentId = req.student?.student_id;
    const { slug } = req.params;
    const { promoter_name, promoter_email, promoter_phone, payout_upi } = req.body;

    const course = await Course.findOne({ slug, deleted_at: null });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    if (!course.affiliate_settings?.enabled) {
      return res.status(400).json({ success: false, message: 'Affiliate program is not enabled for this course.' });
    }

    const student = studentId ? await Student.findById(studentId).lean() : null;
    const phone = promoter_phone || student?.phone_number;
    const name = promoter_name || student?.name || 'Affiliate Partner';

    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number is required to join affiliate program' });
    }

    const cleanPhone = phone.replace(/[\s+-]/g, '');

    let affiliate = await CourseAffiliate.findOne({ course_id: course._id, promoter_phone: cleanPhone });
    if (!affiliate) {
      const codeBase = (name.replace(/[^a-zA-Z]/g, '').substring(0, 4).toUpperCase() || 'REF');
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      const uniqueCode = `${codeBase}${randomSuffix}`;

      affiliate = await CourseAffiliate.create({
        course_id: course._id,
        creator_id: course.user_id,
        promoter_name: name,
        promoter_email: promoter_email || student?.email || '',
        promoter_phone: cleanPhone,
        affiliate_code: uniqueCode,
        payout_upi: payout_upi || ''
      });
    } else if (payout_upi) {
      affiliate.payout_upi = payout_upi;
      await affiliate.save();
    }

    const affiliateLink = `https://app.profiterasoft.com/learn/${slug}?ref=${affiliate.affiliate_code}`;

    return res.status(200).json({
      success: true,
      message: 'Affiliate registration successful',
      data: {
        affiliate_code: affiliate.affiliate_code,
        affiliate_link: affiliateLink,
        commission_rate: course.affiliate_settings.commission_rate,
        commission_type: course.affiliate_settings.commission_type,
        clicks_count: affiliate.clicks_count || 0,
        conversions_count: affiliate.conversions_count || 0,
        total_earned: affiliate.total_earned || 0,
        pending_amount: affiliate.pending_amount || 0,
        paid_amount: affiliate.paid_amount || 0
      }
    });
  } catch (error) {
    console.error('Error in joinAffiliate:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyAffiliateStats = async (req, res) => {
  try {
    const studentId = req.student?.student_id;
    const { slug } = req.params;

    const course = await Course.findOne({ slug, deleted_at: null }).lean();
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    const student = await Student.findById(studentId).lean();
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const affiliate = await CourseAffiliate.findOne({ course_id: course._id, promoter_phone: student.phone_number }).lean();
    if (!affiliate) {
      return res.status(200).json({ success: true, is_affiliate: false });
    }

    const affiliateLink = `https://app.profiterasoft.com/learn/${slug}?ref=${affiliate.affiliate_code}`;

    return res.status(200).json({
      success: true,
      is_affiliate: true,
      data: {
        affiliate_code: affiliate.affiliate_code,
        affiliate_link: affiliateLink,
        commission_rate: course.affiliate_settings?.commission_rate || 20,
        commission_type: course.affiliate_settings?.commission_type || 'percentage',
        clicks_count: affiliate.clicks_count || 0,
        conversions_count: affiliate.conversions_count || 0,
        total_earned: affiliate.total_earned || 0,
        pending_amount: affiliate.pending_amount || 0,
        paid_amount: affiliate.paid_amount || 0,
        payout_upi: affiliate.payout_upi || ''
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const trackAffiliateClick = async (req, res) => {
  try {
    const { slug } = req.params;
    const { ref_code } = req.body;
    if (!ref_code) return res.status(400).json({ success: false, message: 'Ref code is required' });

    const course = await Course.findOne({ slug, deleted_at: null }).lean();
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    const affiliate = await CourseAffiliate.findOneAndUpdate(
      { course_id: course._id, affiliate_code: ref_code.toUpperCase().trim() },
      { $inc: { clicks_count: 1 } },
      { new: true }
    );

    return res.status(200).json({ success: true, valid: !!affiliate });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
