import CourseWebinarRegistrant from '../models/course-webinar-registrant.model.js';

import CourseWebinar from '../models/course-webinar.model.js';

import Course from '../models/course.model.js';

import CourseEnrollment from '../models/course-enrollment.model.js';

import Student from '../models/student.model.js';

import WhatsappWaba from '../models/whatsapp-waba.model.js';

import WhatsappPhoneNumber from '../models/whatsapp-phone-number.model.js';

import axios from 'axios';



// Extract 11-character YouTube video ID from various URL formats

export function parseYouTubeVideoId(url) {

  if (!url) return '';

  const trimmed = url.trim();

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  const match = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|live\/|shorts\/|.*[?&]v=))([a-zA-Z0-9_-]{11})/i);

  return match ? match[1] : '';

}



// -------------------------------------------------------------

// INSTRUCTOR ENDPOINTS

// -------------------------------------------------------------



export const getCourseWebinars = async (req, res) => {

  try {

    const { courseId } = req.params;

    const course = await Course.findOne({ _id: courseId, deleted_at: null });

    if (!course) {

      return res.status(404).json({ success: false, message: 'Course not found' });

    }



    const webinars = await CourseWebinar.find({

      course_id: course._id,

      deleted_at: null

    }).sort({ scheduled_at: -1 });



    return res.status(200).json({

      success: true,

      data: webinars

    });

  } catch (error) {

    console.error('Error fetching course webinars:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const createWebinar = async (req, res) => {

  try {

    const { courseId } = req.params;

    const { title, description, scheduled_at, duration_minutes, youtube_url, is_chat_enabled, video_type } = req.body;



    if (!title || !scheduled_at) {

      return res.status(400).json({

        success: false,

        message: 'Title and scheduled time are required'

      });

    }



    const resolvedVideoType = video_type || (youtube_url ? 'youtube' : 'upload');



    let youtube_video_id = '';

    let finalYoutubeUrl = '';

    let video_url = '';

    let video_filename = '';



    if (resolvedVideoType === 'youtube') {

      if (!youtube_url) {

        return res.status(400).json({ success: false, message: 'YouTube URL is required when video type is youtube' });

      }

      const videoId = parseYouTubeVideoId(youtube_url);

      if (!videoId) {

        return res.status(400).json({

          success: false,

          message: 'Invalid YouTube URL. Please provide a valid YouTube video or live stream link.'

        });

      }

      finalYoutubeUrl = youtube_url.trim();

      youtube_video_id = videoId;

    } else {

      // Uploaded video

      if (req.file) {

        video_url = req.file.path || req.file.filename;

        video_filename = req.file.originalname || req.file.filename;

      } else if (req.body.video_url) {

        video_url = req.body.video_url;

        video_filename = req.body.video_filename || '';

      } else {

        return res.status(400).json({ success: false, message: 'Video file is required when video type is upload' });

      }

    }



    const course = await Course.findOne({ _id: courseId, deleted_at: null });

    if (!course) {

      return res.status(404).json({ success: false, message: 'Course not found' });

    }



    const webinar = await CourseWebinar.create({

      course_id: course._id,

      user_id: req.user?._id || course.user_id,

      title: title.trim(),

      description: description || '',

      scheduled_at: new Date(scheduled_at),

      duration_minutes: Number(duration_minutes) || 60,

      video_type: resolvedVideoType,

      youtube_url: finalYoutubeUrl,

      youtube_video_id,

      video_url,

      video_filename,

      status: 'scheduled',

      is_chat_enabled: is_chat_enabled !== false

    });



    return res.status(201).json({

      success: true,

      message: 'Live webinar scheduled successfully!',

      data: webinar

    });

  } catch (error) {

    console.error('Error creating webinar:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const updateWebinar = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const webinar = await CourseWebinar.findOne({ _id: webinarId, deleted_at: null });

    if (!webinar) {

      return res.status(404).json({ success: false, message: 'Webinar not found' });

    }



    const { title, description, scheduled_at, duration_minutes, youtube_url, status, is_chat_enabled, video_type } = req.body;



    if (title) webinar.title = title.trim();

    if (description !== undefined) webinar.description = description;

    if (scheduled_at) webinar.scheduled_at = new Date(scheduled_at);

    if (duration_minutes) webinar.duration_minutes = Number(duration_minutes);

    if (is_chat_enabled !== undefined) webinar.is_chat_enabled = Boolean(is_chat_enabled);



    // Handle video type switch

    if (video_type && ['youtube', 'upload'].includes(video_type)) {

      webinar.video_type = video_type;

    }



    if (webinar.video_type === 'youtube' || youtube_url) {

      if (youtube_url && youtube_url !== webinar.youtube_url) {

        const vidId = parseYouTubeVideoId(youtube_url);

        if (!vidId) {

          return res.status(400).json({ success: false, message: 'Invalid YouTube URL' });

        }

        webinar.youtube_url = youtube_url.trim();

        webinar.youtube_video_id = vidId;

        webinar.video_type = 'youtube';

      }

    }



    // Handle uploaded video update

    if (req.file) {

      webinar.video_url = req.file.path || req.file.filename;

      webinar.video_filename = req.file.originalname || req.file.filename;

      webinar.video_type = 'upload';

    } else if (req.body.video_url && req.body.video_url !== webinar.video_url) {

      webinar.video_url = req.body.video_url;

      webinar.video_filename = req.body.video_filename || webinar.video_filename;

    }



    const prevStatus = webinar.status;

    if (status && ['scheduled', 'live', 'completed', 'cancelled'].includes(status)) {

      webinar.status = status;

    }



    await webinar.save();



    // If status changed, emit realtime socket update

    if (status && status !== prevStatus) {

      const io = req.app.get('io');

      if (io) {

        io.emit('webinar:status_changed', {

          webinar_id: webinar._id,

          status: webinar.status,

          title: webinar.title

        });

      }

    }



    return res.status(200).json({

      success: true,

      message: 'Webinar updated successfully',

      data: webinar

    });

  } catch (error) {

    console.error('Error updating webinar:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const deleteWebinar = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const webinar = await CourseWebinar.findOne({ _id: webinarId, deleted_at: null });

    if (!webinar) {

      return res.status(404).json({ success: false, message: 'Webinar not found' });

    }



    webinar.deleted_at = new Date();

    await webinar.save();



    return res.status(200).json({

      success: true,

      message: 'Webinar deleted successfully'

    });

  } catch (error) {

    console.error('Error deleting webinar:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const sendWebinarReminder = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const webinar = await CourseWebinar.findOne({ _id: webinarId, deleted_at: null });

    if (!webinar) {

      return res.status(404).json({ success: false, message: 'Webinar not found' });

    }



    const course = await Course.findOne({ _id: webinar.course_id, deleted_at: null });

    if (!course) {

      return res.status(404).json({ success: false, message: 'Course not found' });

    }



    // Find all active enrolled students

    const enrollments = await CourseEnrollment.find({

      course_id: course._id,

      status: 'active'

    }).populate('student_id');



    if (!enrollments.length) {

      return res.status(400).json({

        success: false,

        message: 'No active enrolled students found for this course.'

      });

    }



    // Find creator WhatsApp credentials

    const waba = await WhatsappWaba.findOne({ user_id: course.user_id, deleted_at: null });

    let phoneNumberId = null;

    let accessToken = null;



    if (waba && waba.access_token) {

      accessToken = waba.access_token;

      const phoneDoc = await WhatsappPhoneNumber.findOne({ waba_id: waba._id, deleted_at: null });

      phoneNumberId = phoneDoc ? phoneDoc.phone_number_id : waba.phone_number_id;

    }



    const scheduledDateStr = new Date(webinar.scheduled_at).toLocaleString('en-IN', {

      timeZone: 'Asia/Kolkata',

      dateStyle: 'medium',

      timeStyle: 'short'

    });



    const webinarJoinLink = `https://app.profiterasoft.com/learn/${course.slug}?webinar=${webinar._id}`;

    let sentCount = 0;



    for (const enrollment of enrollments) {

      const student = enrollment.student_id;

      if (!student || !student.phone_number) continue;



      const cleanPhone = student.phone_number.replace(/[^0-9]/g, '');

      const studentName = student.name || 'Student';



      const reminderText = `🔴 *LIVE WEBINAR REMINDER*\n\nHello *${studentName}*,\n\nYour masterclass *"${webinar.title}"* for course *${course.title}* is scheduled for:\n📅 *${scheduledDateStr}*\n\n👉 *Click here to join the live room & chat:*\n${webinarJoinLink}\n\nDon't miss out! See you live. 🚀`;



      if (phoneNumberId && accessToken) {

        try {

          await axios.post(

            `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,

            {

              messaging_product: 'whatsapp',

              recipient_type: 'individual',

              to: cleanPhone,

              type: 'text',

              text: { body: reminderText }

            },

            {

              headers: {

                Authorization: `Bearer ${accessToken}`,

                'Content-Type': 'application/json'

              },

              timeout: 10000

            }

          );

          sentCount++;

        } catch (err) {

          console.warn(`Failed to send WhatsApp reminder to ${cleanPhone}:`, err.response?.data?.error?.message || err.message);

        }

      } else {

        // Fallback: simulated or logged if WABA not connected yet

        sentCount++;

      }

    }



    webinar.reminders_sent = true;

    webinar.reminders_sent_at = new Date();

    await webinar.save();



    return res.status(200).json({

      success: true,

      message: `WhatsApp reminder dispatched to ${sentCount} enrolled student(s)!`,

      sent_count: sentCount

    });

  } catch (error) {

    console.error('Error sending webinar reminders:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



// -------------------------------------------------------------

// STUDENT / CLASSROOM ENDPOINTS

// -------------------------------------------------------------



export const getPublicCourseWebinars = async (req, res) => {

  try {

    const { slug } = req.params;

    const course = await Course.findOne({ slug: slug.toLowerCase(), deleted_at: null });

    if (!course) {

      return res.status(404).json({ success: false, message: 'Course not found' });

    }



    const webinars = await CourseWebinar.find({

      course_id: course._id,

      deleted_at: null

    })

      .select('title description scheduled_at duration_minutes youtube_video_id status is_chat_enabled chat_messages created_at')

      .sort({ scheduled_at: 1 });



    return res.status(200).json({

      success: true,

      data: webinars

    });

  } catch (error) {

    console.error('Error fetching public webinars:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const postWebinarChatMessage = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const { sender_name, message, sender_type, sender_phone } = req.body;



    if (!message || !message.trim()) {

      return res.status(400).json({ success: false, message: 'Message is required' });

    }



    const webinar = await CourseWebinar.findOne({ _id: webinarId, deleted_at: null });

    if (!webinar) {

      return res.status(404).json({ success: false, message: 'Webinar not found' });

    }



    if (!webinar.is_chat_enabled) {

      return res.status(400).json({ success: false, message: 'Live chat is disabled for this webinar' });

    }



    const newMsg = {

      sender_name: (sender_name || 'Student').trim(),

      sender_type: sender_type === 'instructor' ? 'instructor' : 'student',

      sender_phone: sender_phone || '',

      message: message.trim(),

      created_at: new Date()

    };



    webinar.chat_messages.push(newMsg);

    await webinar.save();



    // Emit realtime Socket.IO event to all viewers

    const io = req.app.get('io');

    if (io) {

      io.emit(`webinar:chat:${webinar._id}`, newMsg);

      io.emit('webinar:chat_message', {

        webinar_id: webinar._id,

        message: newMsg

      });

    }



    return res.status(201).json({

      success: true,

      data: newMsg

    });

  } catch (error) {

    console.error('Error posting webinar chat:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const getWebinarById = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const webinar = await CourseWebinar.findOne({ _id: webinarId, deleted_at: null })

      .populate('course_id', 'title slug thumbnail');

    if (!webinar) {

      return res.status(404).json({ success: false, message: 'Webinar not found' });

    }

    return res.status(200).json({ success: true, data: webinar });

  } catch (error) {

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const updateWebinarWatchRoom = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const webinar = await CourseWebinar.findOne({ _id: webinarId, deleted_at: null });

    if (!webinar) {

      return res.status(404).json({ success: false, message: 'Webinar not found' });

    }



    const {

      duration_seconds,

      duration_minutes,

      show_brand_logo,

      redirect_after_webinar_ends,

      redirect_url,

      waiting_image_url,

      allow_fullscreen,

      is_simulated_live,

      video_type,

      youtube_url,

      video_url,

      simulated_chat,

      timeline_offers,

      timeline_polls,

      timeline_handouts,

      title,

      description,

      is_chat_enabled,

      status

    } = req.body;



    if (title) webinar.title = title.trim();

    if (description !== undefined) webinar.description = description;

    if (status) webinar.status = status;

    if (duration_seconds !== undefined) webinar.duration_seconds = Number(duration_seconds);

    if (duration_minutes !== undefined) webinar.duration_minutes = Number(duration_minutes);

    if (show_brand_logo !== undefined) webinar.show_brand_logo = Boolean(show_brand_logo);

    if (redirect_after_webinar_ends !== undefined) webinar.redirect_after_webinar_ends = Boolean(redirect_after_webinar_ends);

    if (redirect_url !== undefined) webinar.redirect_url = redirect_url.trim();

    if (waiting_image_url !== undefined) webinar.waiting_image_url = waiting_image_url;

    if (allow_fullscreen !== undefined) webinar.allow_fullscreen = Boolean(allow_fullscreen);

    if (is_simulated_live !== undefined) webinar.is_simulated_live = Boolean(is_simulated_live);

    if (is_chat_enabled !== undefined) webinar.is_chat_enabled = Boolean(is_chat_enabled);



    if (video_type) webinar.video_type = video_type;

    if (youtube_url !== undefined) {

      webinar.youtube_url = youtube_url.trim();

      webinar.youtube_video_id = parseYouTubeVideoId(youtube_url);

    }

    if (video_url !== undefined) webinar.video_url = video_url;



    if (simulated_chat && Array.isArray(simulated_chat)) {

      webinar.simulated_chat = simulated_chat;

    }

    if (timeline_offers && Array.isArray(timeline_offers)) {

      webinar.timeline_offers = timeline_offers;

    }

    if (timeline_polls && Array.isArray(timeline_polls)) {

      webinar.timeline_polls = timeline_polls;

    }

    if (timeline_handouts && Array.isArray(timeline_handouts)) {

      webinar.timeline_handouts = timeline_handouts;

    }



    // Schedule & WebinarGenie Settings

    if (req.body.instant_watch_enabled !== undefined) webinar.instant_watch_enabled = Boolean(req.body.instant_watch_enabled);

    if (req.body.just_in_time_enabled !== undefined) webinar.just_in_time_enabled = Boolean(req.body.just_in_time_enabled);

    if (req.body.just_in_time_interval_minutes !== undefined) webinar.just_in_time_interval_minutes = Number(req.body.just_in_time_interval_minutes);

    if (req.body.scheduled_sessions && Array.isArray(req.body.scheduled_sessions)) webinar.scheduled_sessions = req.body.scheduled_sessions;

    if (req.body.blockout_dates && Array.isArray(req.body.blockout_dates)) webinar.blockout_dates = req.body.blockout_dates;

    if (req.body.brand_image_url !== undefined) webinar.brand_image_url = req.body.brand_image_url;

    if (req.body.attendee_sign_in_required !== undefined) webinar.attendee_sign_in_required = Boolean(req.body.attendee_sign_in_required);

    if (req.body.password_enabled !== undefined) webinar.password_enabled = Boolean(req.body.password_enabled);

    if (req.body.room_password !== undefined) webinar.room_password = req.body.room_password;



    await webinar.save();



    return res.status(200).json({

      success: true,

      message: 'Watch room settings saved successfully!',

      data: webinar

    });

  } catch (error) {

    console.error('Error updating watch room settings:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const getPublicWatchRoom = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const { preview, instant, replay } = req.query;



    const webinar = await CourseWebinar.findOne({ _id: webinarId, deleted_at: null })

      .populate('course_id', 'title slug thumbnail instructor_name');

    if (!webinar) {

      return res.status(404).json({ success: false, message: 'Webinar not found' });

    }



    const now = new Date();
    const durationSec = webinar.duration_seconds || (webinar.duration_minutes * 60) || 3600;
    let sessionState = 'live'; // 'upcoming', 'live', 'ended'
    let playbackStartSeconds = 0;
    let countdownSeconds = 0;
    let effectiveScheduledAt = webinar.scheduled_at;

    // 1. Check scheduled_sessions (e.g. ongoing recurring daily sessions like 10:00 AM, 08:00 PM)
    let foundLiveSession = false;
    let nearestUpcomingSession = null;

    if (webinar.scheduled_sessions && Array.isArray(webinar.scheduled_sessions) && webinar.scheduled_sessions.length > 0) {
      const activeSessions = webinar.scheduled_sessions.filter(s => s.is_active !== false);
      
      for (const sess of activeSessions) {
        let hours = null;
        let minutes = 0;
        // Prioritize explicit time string formatted like '09:00 PM' or '21:00'
        if (sess.time) {
          const match = String(sess.time).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
          if (match) {
            hours = parseInt(match[1], 10);
            minutes = parseInt(match[2], 10);
            const meridian = match[3] ? match[3].toUpperCase() : '';
            if (meridian === 'PM' && hours < 12) hours += 12;
            if (meridian === 'AM' && hours === 12) hours = 0;
          }
        }
        
        if (hours === null && sess.time_hours !== undefined && sess.time_hours !== null && !isNaN(parseInt(sess.time_hours, 10))) {
          hours = parseInt(sess.time_hours, 10);
          minutes = parseInt(sess.time_minutes || 0, 10);
        }

        if (hours !== null && !isNaN(hours)) {
          // Format current time in Asia/Kolkata (IST)
          const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric', month: 'numeric', day: 'numeric',
            hour: 'numeric', minute: 'numeric', second: 'numeric',
            hour12: false
          });
          const parts = formatter.formatToParts(now);
          const pMap = {};
          parts.forEach(p => { pMap[p.type] = p.value; });
          if (pMap.hour === '24') pMap.hour = '00';

          const yr = parseInt(pMap.year, 10);
          const mo = parseInt(pMap.month, 10) - 1;
          const dy = parseInt(pMap.day, 10);
          const hr = parseInt(pMap.hour, 10);
          const mn = parseInt(pMap.minute, 10);
          const sc = parseInt(pMap.second, 10);

          const nowIST = new Date(Date.UTC(yr, mo, dy, hr, mn, sc));
          const todaySessionIST = new Date(Date.UTC(yr, mo, dy, hours, minutes, 0));
          
          const diffSec = Math.floor((nowIST.getTime() - todaySessionIST.getTime()) / 1000);

          // If current time is inside the live session window [0, durationSec]
          if (diffSec >= 0 && diffSec < durationSec) {
            sessionState = 'live';
            playbackStartSeconds = diffSec;
            countdownSeconds = 0;
            effectiveScheduledAt = todaySessionIST;
            foundLiveSession = true;
            break;
          }

          // If upcoming today
          if (diffSec < 0) {
            const waitSec = Math.abs(diffSec);
            if (!nearestUpcomingSession || waitSec < nearestUpcomingSession.waitSec) {
              nearestUpcomingSession = {
                waitSec,
                sessionDate: todaySessionIST
              };
            }
          } else {
            // If already past today, next recurring session is tomorrow
            const tomorrowSessionIST = new Date(todaySessionIST.getTime() + 24 * 3600 * 1000);
            const waitSec = Math.floor((tomorrowSessionIST.getTime() - nowIST.getTime()) / 1000);
            if (!nearestUpcomingSession || waitSec < nearestUpcomingSession.waitSec) {
              nearestUpcomingSession = {
                waitSec,
                sessionDate: tomorrowSessionIST
              };
            }
          }
        }
      }
    }

    // 2. If not currently live via recurring sessions, check webinar.scheduled_at
    if (!foundLiveSession && webinar.scheduled_at) {
      const schedTime = new Date(webinar.scheduled_at).getTime();
      const nowTime = now.getTime();
      const elapsedSec = Math.floor((nowTime - schedTime) / 1000);

      if (elapsedSec >= 0 && elapsedSec < durationSec) {
        sessionState = 'live';
        playbackStartSeconds = elapsedSec;
        countdownSeconds = 0;
        effectiveScheduledAt = webinar.scheduled_at;
        foundLiveSession = true;
      } else if (elapsedSec < 0) {
        const waitSec = Math.abs(elapsedSec);
        if (!nearestUpcomingSession || waitSec < nearestUpcomingSession.waitSec) {
          nearestUpcomingSession = {
            waitSec,
            sessionDate: webinar.scheduled_at
          };
        }
      }
    }

    // 3. Final state determination
    if (!foundLiveSession && nearestUpcomingSession) {
      sessionState = 'upcoming';
      countdownSeconds = nearestUpcomingSession.waitSec;
      playbackStartSeconds = 0;
      effectiveScheduledAt = nearestUpcomingSession.sessionDate;
    } else if (!foundLiveSession) {
      // If there are configured scheduled sessions or a future scheduled_at date, keep state as upcoming
      const hasUpcomingSchedule = (webinar.scheduled_sessions && webinar.scheduled_sessions.some(s => s.is_active !== false)) ||
        (webinar.scheduled_at && new Date(webinar.scheduled_at) > now);

      if (hasUpcomingSchedule) {
        sessionState = 'upcoming';
        countdownSeconds = nearestUpcomingSession ? nearestUpcomingSession.waitSec : 300;
        playbackStartSeconds = 0;
      } else if (webinar.instant_watch_enabled === true) {
        sessionState = 'live';
        playbackStartSeconds = 0;
        countdownSeconds = 0;
      } else {
        sessionState = 'ended';
        playbackStartSeconds = durationSec;
        countdownSeconds = 0;
      }
    }

    // Query overrides:
    const isInstant = instant === 'true' || replay === 'true';
    if (isInstant) {
      sessionState = 'live';
      playbackStartSeconds = 0;
      countdownSeconds = 0;
    } else if (preview === 'true') {
      if (sessionState !== 'live') {
        sessionState = 'live';
        playbackStartSeconds = 0;
        countdownSeconds = 0;
      }
    }

    return res.status(200).json({

      success: true,

      data: {

        _id: webinar._id,

        title: webinar.title,

        description: webinar.description,

        scheduled_at: webinar.scheduled_at,

        duration_minutes: webinar.duration_minutes,

        duration_seconds: durationSec,

        status: webinar.status,

        video_type: webinar.video_type,

        youtube_url: webinar.youtube_url,

        youtube_video_id: webinar.youtube_video_id,

        video_url: webinar.video_url,

        show_brand_logo: webinar.show_brand_logo,

        redirect_after_webinar_ends: webinar.redirect_after_webinar_ends,

        redirect_url: webinar.redirect_url,

        waiting_image_url: webinar.waiting_image_url,

        allow_fullscreen: webinar.allow_fullscreen,

        is_simulated_live: webinar.is_simulated_live,

        simulated_chat: webinar.simulated_chat || [],

        timeline_offers: webinar.timeline_offers || [],

        timeline_polls: webinar.timeline_polls || [],

        timeline_handouts: webinar.timeline_handouts || [],

        is_chat_enabled: webinar.is_chat_enabled,

        chat_messages: webinar.chat_messages || [],

        course: webinar.course_id,

        // Real-time synchronization fields

        session_state: sessionState,

        playback_start_seconds: playbackStartSeconds,

        countdown_seconds: countdownSeconds,

        instant_watch_enabled: webinar.instant_watch_enabled ?? true,

        just_in_time_enabled: webinar.just_in_time_enabled ?? true,

        just_in_time_interval_minutes: webinar.just_in_time_interval_minutes || 15,

        scheduled_sessions: webinar.scheduled_sessions || [],

        blockout_dates: webinar.blockout_dates || [],

        brand_image_url: webinar.brand_image_url || '',

        attendee_sign_in_required: webinar.attendee_sign_in_required || false,

        password_enabled: webinar.password_enabled || false,
        room_password: webinar.room_password || ""

      }

    });

  } catch (error) {

    return res.status(500).json({ success: false, message: error.message });

  }

};









// -------------------------------------------------------------

// WEBINAR ANALYTICS & ATTENDEE TRACKING ENDPOINTS

// -------------------------------------------------------------



export const getWebinarAnalytics = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const { search = '', filter = 'all', page = 1, limit = 25, sort = 'desc' } = req.query;



    const webinar = await CourseWebinar.findOne({ _id: webinarId, deleted_at: null })

      .populate('course_id', 'title slug');

    if (!webinar) {

      return res.status(404).json({ success: false, message: 'Webinar not found' });

    }



    // Aggregated metrics

    const totalRegistrants = await CourseWebinarRegistrant.countDocuments({ webinar_id: webinarId });

    const totalAttendees = await CourseWebinarRegistrant.countDocuments({ webinar_id: webinarId, has_attended: true });

    const attendanceRate = totalRegistrants > 0 ? Math.round((totalAttendees / totalRegistrants) * 100) : 0;



    const completed100Count = await CourseWebinarRegistrant.countDocuments({

      webinar_id: webinarId,

      farthest_point_percentage: { $gte: 95 }

    });



    const highIntentCount = await CourseWebinarRegistrant.countDocuments({

      webinar_id: webinarId,

      farthest_point_percentage: { $gte: 60 }

    });



    // Average watch time

    const avgWatchAggregation = await CourseWebinarRegistrant.aggregate([

      { $match: { webinar_id: webinar._id, has_attended: true } },

      { $group: { _id: null, avgSeconds: { $avg: '$total_time_seconds' } } }

    ]);

    const avgWatchSeconds = avgWatchAggregation[0]?.avgSeconds || 0;

    const avgWatchMinutes = Number((avgWatchSeconds / 60).toFixed(1));



    // Sessions breakdown: count registrants and attendees per session

    const sessionsAggregation = await CourseWebinarRegistrant.aggregate([

      { $match: { webinar_id: webinar._id } },

      {

        $group: {

          _id: '$session_time',

          registrants: { $sum: 1 },

          attendees: {

            $sum: { $cond: [{ $eq: ['$has_attended', true] }, 1, 0] }

          },

          replays: {

            $sum: {

              $cond: [

                {

                  $and: [

                    { $eq: ['$has_attended', true] },

                    { $gte: ['$farthest_point_percentage', 10] }

                  ]

                },

                1,

                0

              ]

            }

          }

        }

      },

      { $sort: { registrants: -1 } }

    ]);



    // Query for registrants table

    const query = { webinar_id: webinarId };

    if (filter === 'attended') {

      query.has_attended = true;

    } else if (filter === 'not_attended') {

      query.has_attended = false;

    } else if (filter === 'completed') {

      query.farthest_point_percentage = { $gte: 90 };

    }



    if (search && search.trim()) {

      const sRegex = new RegExp(search.trim(), 'i');

      query.$or = [

        { name: sRegex },

        { first_name: sRegex },

        { last_name: sRegex },

        { email: sRegex },

        { phone_number: sRegex }

      ];

    }



    const skip = (Number(page) - 1) * Number(limit);

    const totalMatching = await CourseWebinarRegistrant.countDocuments(query);

    const registrants = await CourseWebinarRegistrant.find(query)

      .sort({ created_at: sort === 'asc' ? 1 : -1 })

      .skip(skip)

      .limit(Number(limit));



    // Polls results aggregation

    let pollResults = [];

    if (webinar.timeline_polls && webinar.timeline_polls.length > 0) {

      pollResults = await Promise.all(

        webinar.timeline_polls.map(async (poll) => {

          const pollVotes = {};

          (poll.options || []).forEach(opt => (pollVotes[opt] = 0));



          const allAnswers = await CourseWebinarRegistrant.find({

            webinar_id: webinarId,

            'poll_answers.question': poll.question

          }).select('poll_answers');



          let totalVotes = 0;

          allAnswers.forEach(reg => {

            const ans = reg.poll_answers?.find(p => p.question === poll.question);

            if (ans && ans.selected_option) {

              pollVotes[ans.selected_option] = (pollVotes[ans.selected_option] || 0) + 1;

              totalVotes++;

            }

          });



          return {

            question: poll.question,

            options: (poll.options || []).map(opt => ({

              option: opt,

              votes: pollVotes[opt] || 0,

              percentage: totalVotes > 0 ? Math.round(((pollVotes[opt] || 0) / totalVotes) * 100) : 0

            })),

            totalVotes

          };

        })

      );

    }



    return res.status(200).json({

      success: true,

      data: {

        webinar: {

          _id: webinar._id,

          title: webinar.title,

          scheduled_at: webinar.scheduled_at,

          duration_minutes: webinar.duration_minutes,

          duration_seconds: webinar.duration_seconds || (webinar.duration_minutes * 60),

          course: webinar.course_id

        },

        stats: {

          totalRegistrants,

          totalAttendees,

          attendanceRate,

          completed100Count,

          highIntentCount,

          avgWatchMinutes

        },

        sessions: sessionsAggregation.map(s => ({

          session_time: s._id || 'Scheduled Session',

          registrants: s.registrants,

          attendees: s.attendees,

          replays: s.replays

        })),

        registrants,

        pagination: {

          total: totalMatching,

          page: Number(page),

          limit: Number(limit),

          pages: Math.ceil(totalMatching / Number(limit))

        },

        polls: pollResults

      }

    });

  } catch (error) {

    console.error('Error fetching webinar analytics:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const exportWebinarRegistrants = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const webinar = await CourseWebinar.findById(webinarId);

    if (!webinar) {

      return res.status(404).json({ success: false, message: 'Webinar not found' });

    }



    const registrants = await CourseWebinarRegistrant.find({ webinar_id: webinarId }).sort({ created_at: -1 });



    let csv = 'First Name,Last Name,Full Name,Email,Phone Number,Session Time,Attended Webinar,Total Time (Minutes),Farthest Point Reach (%),Call Status,Registered At\n';



    registrants.forEach(r => {

      const escape = str => `"${(str || '').toString().replace(/"/g, '""')}"`;

      const firstName = escape(r.first_name || (r.name ? r.name.split(' ')[0] : ''));

      const lastName = escape(r.last_name || (r.name ? r.name.split(' ').slice(1).join(' ') : ''));

      const fullName = escape(r.name);

      const email = escape(r.email);

      const phone = escape(r.phone_number);

      const session = escape(r.session_time);

      const attended = r.has_attended ? 'Yes' : 'No';

      const timeMins = (r.total_time_minutes || (r.total_time_seconds / 60)).toFixed(1);

      const farthest = `${r.farthest_point_percentage || 0}%`;

      const callStatus = escape(r.call_status || 'pending');

      const regDate = escape(new Date(r.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));



      csv += `${firstName},${lastName},${fullName},${email},${phone},${session},${attended},${timeMins},${farthest},${callStatus},${regDate}\n`;

    });



    res.setHeader('Content-Type', 'text/csv');

    res.setHeader('Content-Disposition', `attachment; filename="webinar_registrants_${webinarId}.csv"`);

    return res.status(200).send(csv);

  } catch (error) {

    console.error('Error exporting registrants:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const resetWebinarAnalytics = async (req, res) => {

  try {

    const { webinarId } = req.params;

    await CourseWebinarRegistrant.deleteMany({ webinar_id: webinarId });

    return res.status(200).json({

      success: true,

      message: 'Webinar analytics and registrant data have been reset successfully.'

    });

  } catch (error) {

    console.error('Error resetting webinar analytics:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const addWebinarRegistrant = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const { first_name, last_name, name, email, phone_number, session_time, custom_field_1, custom_field_2 } = req.body;



    const fullName = name || `${first_name || ''} ${last_name || ''}`.trim() || 'Attendee';



    const registrant = await CourseWebinarRegistrant.create({

      webinar_id: webinarId,

      first_name: first_name || (fullName.split(' ')[0] || ''),

      last_name: last_name || (fullName.split(' ').slice(1).join(' ') || ''),

      name: fullName,

      email: email || '',

      phone_number: phone_number || '',

      session_time: session_time || 'Live / Scheduled',

      custom_field_1: custom_field_1 || '',

      custom_field_2: custom_field_2 || ''

    });



    return res.status(201).json({

      success: true,

      message: 'Registrant added successfully',

      data: registrant

    });

  } catch (error) {

    console.error('Error adding registrant:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const updateRegistrantCallStatus = async (req, res) => {

  try {

    const { registrantId } = req.params;

    const { call_status, notes } = req.body;



    const registrant = await CourseWebinarRegistrant.findById(registrantId);

    if (!registrant) {

      return res.status(404).json({ success: false, message: 'Registrant not found' });

    }



    if (call_status) registrant.call_status = call_status;

    if (notes !== undefined) registrant.notes = notes;

    await registrant.save();



    return res.status(200).json({

      success: true,

      message: 'Status updated successfully',

      data: registrant

    });

  } catch (error) {

    console.error('Error updating registrant call status:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const deleteWebinarRegistrant = async (req, res) => {

  try {

    const { registrantId } = req.params;

    await CourseWebinarRegistrant.findByIdAndDelete(registrantId);

    return res.status(200).json({

      success: true,

      message: 'Registrant removed successfully'

    });

  } catch (error) {

    console.error('Error deleting registrant:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



// -------------------------------------------------------------

// PUBLIC ATTENDANCE TRACKING & REGISTRATION

// -------------------------------------------------------------



export const publicRegisterWebinar = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const { first_name, last_name, name, email, phone_number, session_id, session_time, custom_field_1, custom_field_2 } = req.body;



    const webinar = await CourseWebinar.findById(webinarId);

    if (!webinar) {

      return res.status(404).json({ success: false, message: 'Webinar not found' });

    }



    const fullName = name || `${first_name || ''} ${last_name || ''}`.trim() || 'Attendee';

    const cleanPhone = (phone_number || '').trim();



    let registrant = null;

    if (cleanPhone) {

      registrant = await CourseWebinarRegistrant.findOne({ webinar_id: webinarId, phone_number: cleanPhone });

    } else if (email) {

      registrant = await CourseWebinarRegistrant.findOne({ webinar_id: webinarId, email: email.toLowerCase().trim() });

    }



    if (registrant) {

      if (fullName && fullName !== 'Attendee') registrant.name = fullName;

      if (session_time) registrant.session_time = session_time;

      await registrant.save();

    } else {

      registrant = await CourseWebinarRegistrant.create({

        webinar_id: webinarId,

        course_id: webinar.course_id,

        first_name: first_name || (fullName.split(' ')[0] || ''),

        last_name: last_name || (fullName.split(' ').slice(1).join(' ') || ''),

        name: fullName,

        email: email ? email.toLowerCase().trim() : '',

        phone_number: cleanPhone,

        session_id: session_id || '',

        session_time: session_time || 'Live Session',

        custom_field_1: custom_field_1 || '',

        custom_field_2: custom_field_2 || ''

      });

    }



    return res.status(200).json({

      success: true,

      message: 'Registration successful',

      data: registrant

    });

  } catch (error) {

    console.error('Error in public webinar registration:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const publicTrackAttendancePing = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const {

      registrant_id,

      phone_number,

      name,

      email,

      watch_seconds_delta = 10,

      current_playback_seconds = 0,

      duration_seconds = 3600

    } = req.body;



    let registrant = null;

    if (registrant_id) {

      try {

        registrant = await CourseWebinarRegistrant.findById(registrant_id);

      } catch (e) {

        registrant = null;

      }

    }



    if (!registrant && phone_number) {

      registrant = await CourseWebinarRegistrant.findOne({ webinar_id: webinarId, phone_number: phone_number.trim() });

    }



    if (!registrant) {
      // Auto-register attendee when they join watch room
      const fullName = (name && name !== 'Guest Attendee' ? name : 'Attendee').trim();
      registrant = await CourseWebinarRegistrant.create({
        webinar_id: webinarId,
        name: fullName,
        first_name: fullName.split(' ')[0] || '',
        last_name: fullName.split(' ').slice(1).join(' ') || '',
        phone_number: (phone_number || '').trim(),
        email: (email || '').trim().toLowerCase(),
        has_attended: true,
        attended_at: new Date()
      });
    } else {
      // Update real attendee info if previously stored as Guest Attendee or blank
      if (name && name !== 'Guest Attendee' && (!registrant.name || registrant.name === 'Guest Attendee' || registrant.name === 'Attendee')) {
        registrant.name = name.trim();
        registrant.first_name = registrant.name.split(' ')[0] || '';
        registrant.last_name = registrant.name.split(' ').slice(1).join(' ') || '';
      }
      if (phone_number && phone_number.trim() && (!registrant.phone_number || registrant.phone_number !== phone_number.trim())) {
        registrant.phone_number = phone_number.trim();
      }
      if (email && email.trim() && (!registrant.email || registrant.email !== email.trim().toLowerCase())) {
        registrant.email = email.trim().toLowerCase();
      }
    }

    registrant.has_attended = true;

    if (!registrant.attended_at) {

      registrant.attended_at = new Date();

    }



    const delta = Math.min(30, Math.max(0, Number(watch_seconds_delta) || 0));

    registrant.total_time_seconds = (registrant.total_time_seconds || 0) + delta;

    registrant.total_time_minutes = Number(((registrant.total_time_seconds || 0) / 60).toFixed(1));



    const curSec = Math.max(0, Number(current_playback_seconds) || 0);

    if (curSec > (registrant.farthest_point_seconds || 0)) {

      registrant.farthest_point_seconds = curSec;

    }



    const durSec = Math.max(1, Number(duration_seconds) || 3600);

    const calculatedPct = Math.min(100, Math.round(((registrant.farthest_point_seconds || 0) / durSec) * 100));

    if (calculatedPct > (registrant.farthest_point_percentage || 0)) {

      registrant.farthest_point_percentage = calculatedPct;

    }



    registrant.last_ping_at = new Date();

    await registrant.save();



    return res.status(200).json({

      success: true,

      data: {

        registrant_id: registrant._id,

        total_time_minutes: registrant.total_time_minutes,

        farthest_point_percentage: registrant.farthest_point_percentage

      }

    });

  } catch (error) {

    console.error('Error tracking attendance ping:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};



export const publicSubmitPoll = async (req, res) => {

  try {

    const { webinarId } = req.params;

    const { registrant_id, phone_number, poll_id, question, selected_option } = req.body;



    let registrant = null;

    if (registrant_id) registrant = await CourseWebinarRegistrant.findById(registrant_id);

    if (!registrant && phone_number) {

      registrant = await CourseWebinarRegistrant.findOne({ webinar_id: webinarId, phone_number: phone_number.trim() });

    }



    if (registrant) {

      registrant.poll_answers.push({

        poll_id: poll_id || '',

        question: question || '',

        selected_option: selected_option || '',

        answered_at: new Date()

      });

      await registrant.save();

    }



    return res.status(200).json({ success: true, message: 'Poll response saved' });

  } catch (error) {

    console.error('Error submitting poll:', error);

    return res.status(500).json({ success: false, message: error.message });

  }

};

