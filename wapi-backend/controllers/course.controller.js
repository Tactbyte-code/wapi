import CourseAffiliate from '../models/course-affiliate.model.js';
import CourseAffiliateReferral from '../models/course-affiliate-referral.model.js';
import mongoose from 'mongoose';
import Course from '../models/course.model.js';
import CourseSection from '../models/course-section.model.js';
import CourseLesson from '../models/course-lesson.model.js';
import Student from '../models/student.model.js';
import CourseEnrollment from '../models/course-enrollment.model.js';
import LessonProgress from '../models/lesson-progress.model.js';

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[\s\W-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const getUserCourseFilter = (req, courseId = null) => {
  const userId = req.user.owner_id || req.user.id || req.user._id;
  const workspaceHeader = req.headers['x-workspace-id'];
  const workspaceId = (workspaceHeader && mongoose.Types.ObjectId.isValid(workspaceHeader))
    ? new mongoose.Types.ObjectId(workspaceHeader)
    : (req.user.workspace_id && mongoose.Types.ObjectId.isValid(req.user.workspace_id) ? new mongoose.Types.ObjectId(req.user.workspace_id) : null);

  const filter = { deleted_at: null };
  if (courseId) {
    filter._id = new mongoose.Types.ObjectId(courseId);
  }

  // Super admins have access to all courses
  if (req.user.role === 'super_admin') {
    return filter;
  }

  const orConditions = [{ user_id: new mongoose.Types.ObjectId(userId) }];
  if (workspaceId) {
    orConditions.push({ workspace_id: workspaceId });
  }
  filter.$or = orConditions;
  return filter;
};

export const getCourses = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;
    const baseFilter = getUserCourseFilter(req);

    const query = { ...baseFilter };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search) {
      const searchRegex = { $regex: search, $options: 'i' };
      if (query.$or) {
        query.$and = [
          { $or: query.$or },
          { $or: [{ title: searchRegex }, { category: searchRegex }] }
        ];
        delete query.$or;
      } else {
        query.$or = [{ title: searchRegex }, { category: searchRegex }];
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [totalItems, courses] = await Promise.all([
      Course.countDocuments(query),
      Course.find(query)
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean()
    ]);

    const courseIds = courses.map(c => c._id);
    const [lessonCounts, enrollmentCounts] = await Promise.all([
      CourseLesson.aggregate([
        { $match: { course_id: { $in: courseIds }, deleted_at: null } },
        { $group: { _id: '$course_id', count: { $sum: 1 } } }
      ]),
      CourseEnrollment.aggregate([
        { $match: { course_id: { $in: courseIds } } },
        { $group: { _id: '$course_id', count: { $sum: 1 } } }
      ])
    ]);

    const lessonMap = Object.fromEntries(lessonCounts.map(x => [x._id.toString(), x.count]));
    const enrollMap = Object.fromEntries(enrollmentCounts.map(x => [x._id.toString(), x.count]));

    const enriched = courses.map((c) => ({
      ...c,
      id: c._id.toString(),
      thumbnail_url: c.thumbnail || c.thumbnail_url || '',
      lesson_count: lessonMap[c._id.toString()] || 0,
      student_count: enrollMap[c._id.toString()] || 0,
      total_enrolled: enrollMap[c._id.toString()] || 0
    }));

    return res.status(200).json({
      success: true,
      data: enriched,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalItems / limit) || 0,
        totalItems,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error in getCourses:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID' });
    }

    const filter = getUserCourseFilter(req, id);
    const course = await Course.findOne(filter).lean();

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // High performance parallel fetch
    const [sections, allLessons, totalEnrollments] = await Promise.all([
      CourseSection.find({
        course_id: course._id,
        deleted_at: null
      }).sort({ order: 1 }).lean(),
      CourseLesson.find({
        course_id: course._id,
        deleted_at: null
      }).sort({ order: 1 }).lean(),
      CourseEnrollment.countDocuments({ course_id: course._id })
    ]);

    const lessonMap = {};
    for (const l of allLessons) {
      const sId = l.section_id.toString();
      if (!lessonMap[sId]) lessonMap[sId] = [];
      lessonMap[sId].push({ ...l, id: l._id.toString() });
    }

    const sectionsWithLessons = sections.map(s => ({
      ...s,
      id: s._id.toString(),
      lessons: lessonMap[s._id.toString()] || []
    }));

    const courseData = {
      ...course,
      id: course._id.toString(),
      thumbnail_url: course.thumbnail || course.thumbnail_url || '',
      whatsapp_welcome_msg: course.whatsapp_welcome_message || '',
      total_lessons: allLessons.length,
      total_students: totalEnrollments,
      total_enrolled: totalEnrollments
    };

    return res.status(200).json({
      success: true,
      data: {
        ...courseData,
        course: courseData,
        sections: sectionsWithLessons,
        total_lessons: allLessons.length,
        total_students: totalEnrollments
      }
    });
  } catch (error) {
    console.error('Error in getCourseById:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createCourse = async (req, res) => {
  try {
    const userId = req.user.owner_id || req.user.id || req.user._id;
    const workspaceHeader = req.headers['x-workspace-id'];
    const workspaceId = (workspaceHeader && mongoose.Types.ObjectId.isValid(workspaceHeader))
      ? new mongoose.Types.ObjectId(workspaceHeader)
      : (req.user.workspace_id && mongoose.Types.ObjectId.isValid(req.user.workspace_id) ? new mongoose.Types.ObjectId(req.user.workspace_id) : null);

    const { 
      title, 
      subtitle, 
      description, 
      category, 
      level, 
      is_free, 
      pricing_type, 
      price, 
      discount_price, 
      currency, 
      thumbnail, 
      thumbnail_url, 
      whatsapp_welcome_msg, 
      whatsapp_welcome_message,
      allow_whatsapp_enrollment 
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Course title is required' });
    }

    const baseSlug = slugify(title);
    const uniqueSuffix = Math.random().toString(36).substring(2, 6);
    const slug = `${baseSlug}-${uniqueSuffix}`;

    // Normalize level enum: ['beginner', 'intermediate', 'advanced', 'all']
    let cleanLevel = (level || 'all').toString().toLowerCase();
    if (cleanLevel === 'all_levels') cleanLevel = 'all';
    if (!['beginner', 'intermediate', 'advanced', 'all'].includes(cleanLevel)) cleanLevel = 'all';

    // Normalize pricing
    const cleanPricing = (is_free === false || pricing_type === 'one_time') ? 'one_time' : 'free';

    const course = await Course.create({
      workspace_id: workspaceId,
      user_id: new mongoose.Types.ObjectId(userId),
      title: title.trim(),
      slug,
      subtitle: subtitle || '',
      description: description || '',
      category: category || 'Marketing',
      level: cleanLevel,
      pricing_type: cleanPricing,
      price: cleanPricing === 'one_time' ? (parseFloat(price) || 0) : 0,
      currency: currency || 'INR',
      thumbnail: thumbnail || thumbnail_url || '',
      whatsapp_welcome_message: whatsapp_welcome_message || whatsapp_welcome_msg || '',
      status: 'draft'
    });

    // Create default first section
    await CourseSection.create({
      course_id: course._id,
      title: 'Introduction & Getting Started',
      order: 0
    });

    const courseData = {
      ...course.toObject(),
      id: course._id.toString(),
      thumbnail_url: course.thumbnail || ''
    };

    return res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: {
        ...courseData,
        course: courseData
      }
    });
  } catch (error) {
    console.error('Error in createCourse:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID' });
    }

    const filter = getUserCourseFilter(req, id);

    const allowedFields = [
      'title', 'subtitle', 'description', 'category', 'level',
      'pricing_type', 'price', 'discount_price', 'currency', 'payment_gateway_id',
      'status', 'certificate_enabled', 'whatsapp_welcome_message', 'thumbnail', 'affiliate_settings',
      'upi_id', 'upi_qr_url', 'payment_mode', 'certificate_template_type', 'certificate_sample_student_name', 'certificate_custom_bg', 'certificate_signatory_name', 'certificate_signatory_title', 'certificate_academy_name', 'certificate_signature_url', 'certificate_custom_date', 'certificate_name_y', 'certificate_name_size', 'certificate_name_color', 'certificate_date_y', 'certificate_date_size', 'certificate_date_color', 'certificate_date_align'
    ];

    const updateData = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    // Support frontend aliases
    if (req.body.thumbnail_url !== undefined && !updateData.thumbnail) {
      updateData.thumbnail = req.body.thumbnail_url;
    }
    if (req.body.whatsapp_welcome_msg !== undefined && !updateData.whatsapp_welcome_message) {
      updateData.whatsapp_welcome_message = req.body.whatsapp_welcome_msg;
    }
    if (req.body.is_free !== undefined) {
      updateData.pricing_type = req.body.is_free ? 'free' : 'one_time';
      if (req.body.is_free) {
        updateData.price = 0;
      }
    }
    if (updateData.level) {
      let cleanLevel = updateData.level.toString().toLowerCase();
      if (cleanLevel === 'all_levels') cleanLevel = 'all';
      if (['beginner', 'intermediate', 'advanced', 'all'].includes(cleanLevel)) {
        updateData.level = cleanLevel;
      }
    }

    const course = await Course.findOneAndUpdate(
      filter,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const courseData = {
      ...course.toObject(),
      id: course._id.toString(),
      thumbnail_url: course.thumbnail || ''
    };

    return res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      data: {
        ...courseData,
        course: courseData
      }
    });
  } catch (error) {
    console.error('Error in updateCourse:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID' });
    }

    const filter = getUserCourseFilter(req, id);
    const course = await Course.findOneAndUpdate(
      filter,
      { $set: { deleted_at: new Date() } },
      { new: true }
    );

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    return res.status(200).json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error in deleteCourse:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const addSection = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Section title is required' });
    }

    const lastSection = await CourseSection.findOne({ course_id: courseId, deleted_at: null })
      .sort({ order: -1 })
      .lean();
    const nextOrder = lastSection ? (lastSection.order + 1) : 0;

    const section = await CourseSection.create({
      course_id: new mongoose.Types.ObjectId(courseId),
      title: title.trim(),
      order: nextOrder
    });

    return res.status(201).json({
      success: true,
      message: 'Section created successfully',
      data: { ...section.toObject(), id: section._id.toString(), lessons: [] }
    });
  } catch (error) {
    console.error('Error in addSection:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSection = async (req, res) => {
  try {
    const { sectionId } = req.params;
    const { title, order } = req.body;

    const update = {};
    if (title) update.title = title.trim();
    if (order !== undefined) update.order = parseInt(order);

    const section = await CourseSection.findByIdAndUpdate(
      sectionId,
      { $set: update },
      { new: true }
    );

    if (!section) return res.status(404).json({ success: false, message: 'Section not found' });

    return res.status(200).json({ success: true, data: { ...section.toObject(), id: section._id.toString() } });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteSection = async (req, res) => {
  try {
    const { sectionId } = req.params;
    await CourseSection.findByIdAndUpdate(sectionId, { $set: { deleted_at: new Date() } });
    await CourseLesson.updateMany({ section_id: sectionId }, { $set: { deleted_at: new Date() } });
    return res.status(200).json({ success: true, message: 'Section and lessons deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const addLesson = async (req, res) => {
  try {
    const { courseId, sectionId } = req.params;
    const { title, content_type = 'video', video_source = 'youtube', video_url, thumbnail_url, video_quality = 'auto', duration, article_content, attachments, is_free_preview, drip_days, quiz_data } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Lesson title is required' });
    }

    const lastLesson = await CourseLesson.findOne({ section_id: sectionId, deleted_at: null })
      .sort({ order: -1 })
      .lean();
    const nextOrder = lastLesson ? (lastLesson.order + 1) : 0;

    const lesson = await CourseLesson.create({
      course_id: new mongoose.Types.ObjectId(courseId),
      section_id: new mongoose.Types.ObjectId(sectionId),
      title: title.trim(),
      order: nextOrder,
      content_type,
      video_source,
      video_url: video_url || '',
      thumbnail_url: thumbnail_url || '',
      video_quality: video_quality || 'auto',
      duration: parseInt(duration) || 0,
      article_content: article_content || '',
      attachments: attachments || [],
      is_free_preview: !!is_free_preview,
      drip_days: parseInt(drip_days) || 0,
      quiz_data: quiz_data || null
    });

    return res.status(201).json({
      success: true,
      message: 'Lesson created successfully',
      data: { ...lesson.toObject(), id: lesson._id.toString() }
    });
  } catch (error) {
    console.error('Error in addLesson:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const allowed = ['title', 'content_type', 'video_source', 'video_url', 'thumbnail_url', 'video_quality', 'duration', 'article_content', 'attachments', 'is_free_preview', 'drip_days', 'order', 'quiz_data'];

    const update = {};
    for (const f of allowed) {
      if (req.body[f] !== undefined) update[f] = req.body[f];
    }

    const lesson = await CourseLesson.findByIdAndUpdate(
      lessonId,
      { $set: update },
      { new: true }
    );

    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });

    return res.status(200).json({ success: true, data: { ...lesson.toObject(), id: lesson._id.toString() } });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    await CourseLesson.findByIdAndUpdate(lessonId, { $set: { deleted_at: new Date() } });
    return res.status(200).json({ success: true, message: 'Lesson deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCourseStudents = async (req, res) => {
  try {
    const { courseId } = req.params;
    const enrollments = await CourseEnrollment.find({ course_id: courseId })
      .populate('student_id', 'name phone_number email status avatar created_at')
      .sort({ created_at: -1 })
      .lean();

    const data = enrollments.map(e => ({
      enrollment_id: e._id.toString(),
      student: e.student_id,
      progress_percentage: e.progress_percentage || 0,
      is_completed: e.is_completed || false,
      completed_at: e.completed_at,
      enrolled_at: e.created_at,
      payment_status: e.payment_status
    }));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const enrollStudentManual = async (req, res) => {
  try {
    const userId = req.user.owner_id || req.user.id || req.user._id;
    const { courseId } = req.params;
    const { name, phone_number, email } = req.body;

    if (!name || !phone_number) {
      return res.status(400).json({ success: false, message: 'Student name and phone number are required' });
    }

    const cleanPhone = phone_number.replace(/[\s+-]/g, '');

    let student = await Student.findOne({
      creator_user_id: new mongoose.Types.ObjectId(userId),
      phone_number: cleanPhone
    });

    if (!student) {
      student = await Student.create({
        creator_user_id: new mongoose.Types.ObjectId(userId),
        name: name.trim(),
        phone_number: cleanPhone,
        email: (email || '').trim().toLowerCase()
      });
    }

    const existingEnroll = await CourseEnrollment.findOne({
      student_id: student._id,
      course_id: new mongoose.Types.ObjectId(courseId)
    });

    if (existingEnroll) {
      return res.status(400).json({ success: false, message: 'Student is already enrolled in this course' });
    }

    const enrollment = await CourseEnrollment.create({
      student_id: student._id,
      course_id: new mongoose.Types.ObjectId(courseId),
      creator_user_id: new mongoose.Types.ObjectId(userId),
      payment_status: 'free',
      progress_percentage: 0
    });

    return res.status(201).json({
      success: true,
      message: 'Student enrolled successfully',
      data: { student, enrollment }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllStudents = async (req, res) => {
  try {
    const userId = req.user.owner_id || req.user.id || req.user._id;
    const { search, courseId } = req.query;

    const filter = { creator_user_id: new mongoose.Types.ObjectId(userId) };
    if (courseId) {
      filter.course_id = new mongoose.Types.ObjectId(courseId);
    }

    const enrollments = await CourseEnrollment.find(filter)
      .populate('student_id', 'name phone_number email status avatar created_at')
      .populate('course_id', 'title slug thumbnail_url')
      .sort({ created_at: -1 })
      .lean();

    let data = enrollments.map(e => ({
      enrollment_id: e._id.toString(),
      student: e.student_id,
      course: e.course_id,
      progress_percentage: e.progress_percentage || 0,
      is_completed: e.is_completed || false,
      completed_at: e.completed_at,
      enrolled_at: e.created_at,
      payment_status: e.payment_status
    }));

    if (search) {
      const q = search.toLowerCase();
      data = data.filter(item => 
        (item.student?.name && item.student.name.toLowerCase().includes(q)) ||
        (item.student?.phone_number && item.student.phone_number.includes(q)) ||
        (item.course?.title && item.course.title.toLowerCase().includes(q))
      );
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCourseAffiliates = async (req, res) => {
  try {
    const { courseId } = req.params;
    const affiliates = await CourseAffiliate.find({ course_id: new mongoose.Types.ObjectId(courseId) })
      .sort({ createdAt: -1 })
      .lean();

    const referrals = await CourseAffiliateReferral.find({ course_id: new mongoose.Types.ObjectId(courseId) })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: {
        affiliates,
        referrals
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const payoutCourseAffiliate = async (req, res) => {
  try {
    const { affiliateId } = req.params;
    const { amount } = req.body;

    const affiliate = await CourseAffiliate.findById(affiliateId);
    if (!affiliate) return res.status(404).json({ success: false, message: 'Affiliate not found' });

    const payAmount = Number(amount) || affiliate.pending_amount;
    affiliate.paid_amount = (affiliate.paid_amount || 0) + payAmount;
    affiliate.pending_amount = Math.max(0, (affiliate.pending_amount || 0) - payAmount);
    await affiliate.save();

    await CourseAffiliateReferral.updateMany(
      { affiliate_id: affiliate._id, status: 'approved' },
      { $set: { status: 'paid', paid_at: new Date() } }
    );

    return res.status(200).json({
      success: true,
      message: 'Payout recorded successfully',
      data: affiliate
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
