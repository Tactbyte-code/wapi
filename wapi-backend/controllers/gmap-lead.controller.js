import path from 'path';
import fs from 'fs';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import * as XLSX from 'xlsx';
import { Contact, Tag } from '../models/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'data', 'gmap-leads');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const MAX_CONCURRENT_JOBS = 2;
const activeJobs = new Map();

function getUserJobsFile(userId) {
  const safe = String(userId).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA_DIR, `jobs_${safe}.json`);
}

function readUserJobs(userId) {
  const file = getUserJobsFile(userId);
  if (!fs.existsSync(file)) return [];
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return [];
  }
}

function saveUserJobs(userId, jobs) {
  const file = getUserJobsFile(userId);
  fs.writeFileSync(file, JSON.stringify(jobs.slice(0, 30), null, 2), 'utf8');
}

function persistJob(job) {
  const jobs = readUserJobs(job.userId).filter((j) => j.id !== job.id);
  jobs.unshift({
    id: job.id,
    userId: job.userId,
    query: job.query,
    limit: job.limit,
    status: job.status,
    statusMessage: job.statusMessage,
    createdAt: job.createdAt,
    completedAt: new Date().toISOString(),
    totalLeads: job.leads.length,
    leads: job.leads,
  });
  saveUserJobs(job.userId, jobs);
}

export const startExtraction = async (req, res) => {
  try {
    const userId = String(req.user.owner_id || req.user._id);
    const { keyword, location = '', areas = '', limit = 25, extractEmails = true } = req.body || {};

    const kw = String(keyword || '').trim();
    const loc = String(location || '').trim();
    const areasStr = String(areas || '').trim();

    if (!kw) {
      return res.status(400).json({ success: false, message: 'Keyword is required' });
    }

    const runningCount = Array.from(activeJobs.values()).filter((j) => j.status === 'running').length;
    if (runningCount >= MAX_CONCURRENT_JOBS) {
      return res.status(429).json({
        success: false,
        message: 'Server is currently running maximum extractions. Please wait a moment and try again.',
      });
    }

    const maxLimit = Math.min(200, Math.max(1, Number(limit) || 25));
    const query = `${kw}${loc ? ' in ' + loc : ''}${areasStr ? ' (' + areasStr + ')' : ''}`;
    const jobId = `gmap_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const workerPath = path.join(__dirname, '..', 'scripts', 'gmap_extract_worker.py');
    const args = [
      workerPath,
      '--keyword', kw,
      '--location', loc,
      '--areas', areasStr,
      '--limit', String(maxLimit),
      '--extract-emails', String(Boolean(extractEmails)),
    ];

    const proc = spawn('python3', args, {
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
    });

    const job = {
      id: jobId,
      userId,
      query,
      limit: maxLimit,
      status: 'running',
      statusMessage: 'Starting Google Maps extractor...',
      progress: { current: 0, total: maxLimit },
      createdAt: new Date().toISOString(),
      leads: [],
      proc,
      buffer: '',
    };
    activeJobs.set(jobId, job);

    proc.stdout.on('data', (chunk) => {
      job.buffer += chunk.toString('utf8');
      const lines = job.buffer.split(/\r?\n/);
      job.buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const msg = JSON.parse(line);
          if (msg.type === 'lead') {
            job.leads.push(msg.data);
          } else if (msg.type === 'status') {
            job.statusMessage = msg.data;
          } else if (msg.type === 'progress') {
            job.progress = msg.data;
          } else if (msg.type === 'error') {
            job.status = 'error';
            job.statusMessage = msg.data;
            persistJob(job);
          } else if (msg.type === 'done') {
            job.status = 'completed';
            job.statusMessage = `Completed: ${job.leads.length} leads extracted.`;
            persistJob(job);
          }
        } catch {
          // ignore non-JSON stdout
        }
      }
    });

    proc.stderr.on('data', (chunk) => {
      const txt = chunk.toString('utf8').trim();
      if (txt) console.error(`[GMapWorker ${jobId}]`, txt);
    });

    proc.on('close', () => {
      if (job.status === 'running') {
        job.status = 'completed';
        job.statusMessage = `Completed: ${job.leads.length} leads extracted.`;
        persistJob(job);
      }
      setTimeout(() => activeJobs.delete(jobId), 60000);
    });

    return res.json({ success: true, data: { jobId, query, limit: maxLimit } });
  } catch (err) {
    console.error('startExtraction error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const listJobs = async (req, res) => {
  const userId = String(req.user.owner_id || req.user._id);
  const saved = readUserJobs(userId).map(({ leads, ...meta }) => ({
    ...meta,
    totalLeads: leads ? leads.length : meta.totalLeads || 0,
  }));
  return res.json({ success: true, data: saved });
};

export const getJob = async (req, res) => {
  const userId = String(req.user.owner_id || req.user._id);
  const active = activeJobs.get(req.params.id);
  if (active && active.userId === userId) {
    return res.json({
      success: true,
      data: {
        id: active.id,
        query: active.query,
        limit: active.limit,
        status: active.status,
        statusMessage: active.statusMessage,
        progress: active.progress,
        createdAt: active.createdAt,
        leads: active.leads,
      },
    });
  }
  const job = readUserJobs(userId).find((j) => j.id === req.params.id);
  if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
  return res.json({ success: true, data: job });
};

export const stopJob = async (req, res) => {
  const userId = String(req.user.owner_id || req.user._id);
  const job = activeJobs.get(req.params.id);
  if (!job || job.userId !== userId) {
    return res.json({ success: true, message: 'Already stopped' });
  }
  job.status = 'stopped';
  job.statusMessage = `Stopped: ${job.leads.length} leads extracted.`;
  try {
    job.proc.kill();
  } catch {}
  persistJob(job);
  return res.json({ success: true, total: job.leads.length });
};

export const deleteJob = async (req, res) => {
  const userId = String(req.user.owner_id || req.user._id);
  const jobs = readUserJobs(userId).filter((j) => j.id !== req.params.id);
  saveUserJobs(userId, jobs);
  return res.json({ success: true });
};

export const exportCsv = async (req, res) => {
  const userId = String(req.user.owner_id || req.user._id);
  const active = activeJobs.get(req.params.id);
  const job = (active && active.userId === userId ? active : null) || readUserJobs(userId).find((j) => j.id === req.params.id);
  if (!job) return res.status(404).send('Job not found');

  const headers = [
    '#', 'Business Name', 'Category', 'Phone', 'Normalized Phone', 'Phone Type',
    'Email', 'WhatsApp Link', 'Instagram', 'Facebook', 'LinkedIn', 'Website', 'Rating', 'Reviews', 'Address', 'Maps URL'
  ];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [headers.join(',')];

  (job.leads || []).forEach((l, i) => {
    rows.push(
      [
        i + 1, esc(l.name), esc(l.category), esc(l.phone), esc(l.phone_normalized), esc(l.phone_type),
        esc(l.email), esc(l.whatsapp), esc(l.instagram), esc(l.facebook), esc(l.linkedin),
        esc(l.website), esc(l.rating), esc(l.reviews), esc(l.address), esc(l.maps_url)
      ].join(',')
    );
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="gmap-leads-${job.id}.csv"`);
  return res.send('\uFEFF' + rows.join('\r\n'));
};

export const exportXlsx = async (req, res) => {
  const userId = String(req.user.owner_id || req.user._id);
  const active = activeJobs.get(req.params.id);
  const job = (active && active.userId === userId ? active : null) || readUserJobs(userId).find((j) => j.id === req.params.id);
  if (!job) return res.status(404).send('Job not found');

  const rows = (job.leads || []).map((l, i) => ({
    '#': i + 1,
    'Business Name': l.name || '',
    Category: l.category || '',
    Phone: l.phone || '',
    'Normalized Phone': l.phone_normalized || '',
    'Phone Type': l.phone_type || '',
    Email: l.email || '',
    'WhatsApp Link': l.whatsapp || '',
    Instagram: l.instagram || '',
    Facebook: l.facebook || '',
    LinkedIn: l.linkedin || '',
    Website: l.website || '',
    Rating: l.rating || '',
    Reviews: l.reviews || '',
    Address: l.address || '',
    'Maps URL': l.maps_url || '',
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Leads');
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="gmap-leads-${job.id}.xlsx"`);
  return res.send(buf);
};

export const importToContacts = async (req, res) => {
  try {
    const userId = req.user.owner_id || req.user._id;
    const { tagName = 'gmap_leads', mobileOnly = true } = req.body || {};
    const active = activeJobs.get(req.params.id);
    const job = (active && String(active.userId) === String(userId) ? active : null) || readUserJobs(String(userId)).find((j) => j.id === req.params.id);

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    let tagId = null;
    const cleanTag = String(tagName || '').trim();
    if (cleanTag) {
      let tag = await Tag.findOne({ created_by: userId, label: cleanTag, deleted_at: null });
      if (!tag) {
        tag = await Tag.create({ created_by: userId, label: cleanTag, color: '#0f766e' });
      }
      tagId = tag._id;
    }

    const workspaceId = req.headers['x-workspace-id'] || req.query.workspace_id || undefined;
    let imported = 0;
    let skipped = 0;

    for (const l of job.leads || []) {
      if (mobileOnly && l.phone_type === 'landline') {
        skipped++;
        continue;
      }
      const rawPhone = l.phone_normalized || l.phone || '';
      const digits = rawPhone.replace(/\D/g, '');
      if (digits.length < 10) {
        skipped++;
        continue;
      }
      const phoneNumber = digits.length === 10 ? `91${digits}` : digits;

      const existing = await Contact.findOne({ user_id: userId, phone_number: phoneNumber, deleted_at: null });
      if (existing) {
        if (tagId && !(existing.tags || []).some((t) => String(t) === String(tagId))) {
          existing.tags = [...(existing.tags || []), tagId];
          await existing.save();
        }
        skipped++;
        continue;
      }

      await Contact.create({
        user_id: userId,
        created_by: userId,
        ...(workspaceId ? { workspace_id: workspaceId } : {}),
        phone_number: phoneNumber,
        name: l.name || phoneNumber,
        email: l.email || '',
        source: 'whatsapp',
        tags: tagId ? [tagId] : [],
      });
      imported++;
    }

    return res.json({
      success: true,
      message: `Imported ${imported} new contacts (${skipped} skipped/already existed).`,
      data: { imported, skipped },
    });
  } catch (err) {
    console.error('importToContacts error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
