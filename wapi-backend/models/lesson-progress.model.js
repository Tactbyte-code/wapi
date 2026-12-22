import mongoose from 'mongoose';

const lessonProgressSchema = new mongoose.Schema({
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
    index: true
  },
  course_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true
  },
  lesson_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CourseLesson',
    required: true,
    index: true
  },
  is_completed: {
    type: Boolean,
    default: true
  },
  completed_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  collection: 'lesson_progress'
});

lessonProgressSchema.index({ student_id: 1, lesson_id: 1 }, { unique: true });

export default mongoose.model('LessonProgress', lessonProgressSchema);
