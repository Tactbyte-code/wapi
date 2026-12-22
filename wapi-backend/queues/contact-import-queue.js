import automationEngine from '../utils/automation-engine.js';
import pkg from 'bullmq';
const { Queue, Worker } = pkg;
import IORedis from 'ioredis';
import Contact from '../models/contact.model.js';
import Tag from '../models/tag.model.js';
import CustomField from '../models/custom-field.model.js';
import ImportJob from '../models/import-job.model.js';
import Segment from '../models/segment.model.js';
import mongoose from 'mongoose';
import csv from 'csv-parser';
import fs from 'fs';
import path from 'path';
import readXlsxFile from 'read-excel-file/node'


let _redisConnection = null;
let _contactImportQueue = null;
let _contactImportWorker = null;
let _isInitialized = false;
let _redisErrorLogged = false;
let _io = null;

export const setContactImportSocketIo = (io) => {
  _io = io;
};

const initializeQueueSystem = () => {
  if (_isInitialized) {
    return { queue: _contactImportQueue, worker: _contactImportWorker, redisConnection: _redisConnection };
  }

  _isInitialized = true;

  try {
    const redisOptions = {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    };

    _redisConnection = process.env.REDIS_URL
      ? new IORedis(process.env.REDIS_URL, redisOptions)
      : new IORedis({
          host: process.env.REDIS_HOST || '127.0.0.1',
          port: parseInt(process.env.REDIS_PORT) || 6379,
          password: process.env.REDIS_PASSWORD || undefined,
          ...redisOptions,
        });

    _contactImportQueue = new Queue('contact-import', {
      connection: _redisConnection,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        timeout: 600000,
      },
    });

    console.log('Creating contact import worker with Redis connection');
    _contactImportWorker = new Worker(
      'contact-import',
      async (job) => {
        console.log(`=== STARTING CONTACT IMPORT JOB ${job.id} ===`, {
          userId: job.data.userId,
          jobId: job.id,
          timestamp: new Date().toISOString()
        });

        const { userId, filepath: rawFilepath, originalFilename, segmentIds = [], tagIds: initialTagIds = [] } = job.data;
        const filepath = rawFilepath.startsWith('/')
          ? path.join(process.cwd(), rawFilepath)
          : path.resolve(rawFilepath);

        let processedCount = 0;
        let errorCount = 0;
        const errors = [];

        try {
          const [userTags, userCustomFields] = await Promise.all([
            Tag.find({ created_by: userId, deleted_at: null }),
            CustomField.find({ created_by: userId, deleted_at: null })
          ]);

          const tagMap = new Map();
          userTags.forEach(tag => {
            tagMap.set(tag.label.toLowerCase().trim(), tag);
          });

          const results = [];

          if (!fs.existsSync(filepath)) {
            throw new Error(`Import file not found: ${filepath}. The file may have been lost during a server restart.`);
          }
          const fileExt = path.extname(filepath).toLowerCase();

          if (fileExt === '.csv') {
            await new Promise((resolve, reject) => {
              const stream = fs.createReadStream(filepath);
              stream.on('error', (err) => {
                console.error('ReadStream error:', err);
                reject(err);
              });

              stream.pipe(csv())
                .on('data', (data) => results.push(data))
                .on('end', resolve)
                .on('error', (err) => {
                  console.error('CSV Parser error:', err);
                  reject(err);
                });
            });
          } else if (fileExt === '.xlsx' || fileExt === '.xls') {

            const rows = await readXlsxFile(filepath);

            const headers = rows[0].map(h => String(h).trim());

            for (let i = 1; i < rows.length; i++) {
              const rowObj = {};

              headers.forEach((header, index) => {
                rowObj[header] = rows[i][index];
              });

              results.push(rowObj);
            }
          } else {
            throw new Error('Unsupported file format');
          }

          console.log(`Parsed ${results.length} rows from file`);

          const totalRecords = results.length;

          if (job.data.importJobId) {
            await ImportJob.findByIdAndUpdate(job.data.importJobId, {
              status: 'processing',
              total_records: totalRecords
            });
          }

          if (_io) {
            console.log("contact-import:started", job.id, userId, totalRecords, job.data.originalFilename)
            _io.emit('contact-import:started', {
              jobId: job.id,
              userId,
              totalRecords,
              originalFilename: job.data.originalFilename || '',
              message: 'Contact import running in background'
            });
          }

          for (const row of results) {
            try {
              const cleanRow = {};
              for (const [k, v] of Object.entries(row)) {
                cleanRow[k.replace(/^\ufeff/, '').trim()] = v;
              }

              const rawName = cleanRow.Name || cleanRow.name || cleanRow['Full Name'] || cleanRow.full_name || '';
              const email = cleanRow.Email || cleanRow.email || '';
              const phone = cleanRow.Phone || cleanRow.phone || cleanRow['Phone Number'] || cleanRow.phone_number || '';
              const rawStatus = (cleanRow.status || cleanRow.Status || 'lead').toString().toLowerCase().trim();
              const validStatuses = ['active', 'inactive', 'lead', 'customer', 'prospect'];
              const status = validStatuses.includes(rawStatus) ? rawStatus : 'lead';

              const tagValue = cleanRow.Tags || cleanRow.tags || cleanRow['Tag Names'] || cleanRow['Tag Name'] || cleanRow['Tag ID'] || cleanRow.tag_id || '';

              if (!phone) {
                errors.push(`Row missing required phone number`);
                errorCount++;
                continue;
              }

              const cleanedPhone = String(phone)
                .trim()
                .replace(/[\s\-()\+]/g, '');

              const name = rawName ? String(rawName).trim() : cleanedPhone;

              if (!/^\d{10,15}$/.test(cleanedPhone)) {
                errors.push(`Invalid phone number: ${cleanedPhone}`);
                errorCount++;
                continue;
              }

              if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                errors.push(`Invalid email: ${email}`);
                errorCount++;
                continue;
              }

              let tagIds = [];
              if (initialTagIds && Array.isArray(initialTagIds) && initialTagIds.length > 0) {
                tagIds.push(...initialTagIds);
              }

              if (tagValue) {
                const tagNamesArray = String(tagValue).split(',').map(t => t.trim()).filter(t => t);
                for (const tagName of tagNamesArray) {
                  const lowerTagName = tagName.toLowerCase();
                  if (tagMap.has(lowerTagName)) {
                    tagIds.push(tagMap.get(lowerTagName)._id);
                  } else {
                    try {
                      const newTag = await Tag.create({
                        label: tagName,
                        created_by: userId
                      });
                      tagMap.set(lowerTagName, newTag);
                      tagIds.push(newTag._id);
                    } catch (tagError) {
                      console.error(`Error creating tag '${tagName}':`, tagError);
                      const existingTag = await Tag.findOne({ label: tagName, created_by: userId, deleted_at: null });
                      if (existingTag) {
                        tagMap.set(lowerTagName, existingTag);
                        tagIds.push(existingTag._id);
                      }
                    }
                  }
                }
              }

              const contactCustomFields = {};
              for (const fieldDef of userCustomFields) {
                const rowKey = Object.keys(row).find(key =>
                  key.toLowerCase().trim() === fieldDef.name.toLowerCase().trim() ||
                  key.toLowerCase().trim() === fieldDef.label.toLowerCase().trim()
                );

                if (rowKey && row[rowKey] !== undefined && row[rowKey] !== null && row[rowKey] !== '') {
                  let value = row[rowKey];

                  if (fieldDef.type === 'number') {
                    value = Number(value);
                  } else if (fieldDef.type === 'boolean') {
                    value = String(value).toLowerCase() === 'true' || value === 1 || value === '1';
                  }

                  contactCustomFields[fieldDef.name] = value;
                }
              }

              const existingContact = await Contact.findOne({
                phone_number: cleanedPhone,
                created_by: userId,
                deleted_at: null
              });

              if (existingContact) {
                existingContact.name = name;
                existingContact.email = email || existingContact.email;
                existingContact.tags = [...new Set([...existingContact.tags.map(t => t.toString()), ...tagIds.map(t => t.toString())])];
                if (segmentIds && Array.isArray(segmentIds) && segmentIds.length > 0) {
                  const currentSegments = existingContact.segments ? existingContact.segments.map(s => s.toString()) : [];
                  existingContact.segments = [...new Set([...currentSegments, ...segmentIds.map(s => s.toString())])];
                }
                existingContact.custom_fields = { ...existingContact.custom_fields, ...contactCustomFields };
                existingContact.updated_by = userId;
                existingContact.status = status;
                if (!existingContact.user_id) {
                  existingContact.user_id = userId;
                }
                await existingContact.save();
              } else {
                const createdContact = await Contact.create({
                  phone_number: cleanedPhone,
                  name: name,
                  email: email || null,
                  tags: [...new Set(tagIds.map(t => t.toString()))],
                  segments: (segmentIds && Array.isArray(segmentIds)) ? [...new Set(segmentIds.map(s => s.toString()))] : [],
                  custom_fields: contactCustomFields,
                  status: status,
                  source: 'whatsapp',
                  user_id: userId,
                  created_by: userId,
                  updated_by: userId
                });

                // Auto-trigger automation flows matching tags or contact import
                try {
                  const tagDocNames = tagIds.map(tid => tagMap.get(tid.toString())?.label || tid.toString());
                  automationEngine.handleContactImported({
                    userId,
                    contactId: createdContact._id.toString(),
                    phoneNumber: cleanedPhone,
                    name,
                    tags: tagIds.map(t => t.toString()),
                    tagNames: tagDocNames,
                    segments: segmentIds
                  });
                } catch (autoErr) {
                  console.error('Error triggering automation for imported contact:', autoErr.message);
                }
              }

              processedCount++;

              if (processedCount % 100 === 0) {
                const percent = results.length ? Math.round((processedCount / results.length) * 100) : 0;
                await job.updateProgress(percent);

                if (job.data.importJobId) {
                  await ImportJob.findByIdAndUpdate(job.data.importJobId, {
                    processed_count: processedCount,
                    error_count: errorCount
                  });
                }

                if (_io) {
                  _io.emit('contact-import:progress', {
                    jobId: job.id,
                    userId,
                    processedCount,
                    errorCount,
                    totalRecords: results.length,
                    percent
                  });
                }
              }

            } catch (rowError) {
              console.log("Errors processing", rowError)
              errors.push(`Error processing row: ${rowError.message}`);
              errorCount++;
            }
          }

          if (_io && results.length) {
            const percent = 100;
            console.log("contact-import:progress", job.id, job.data.userId, processedCount, errorCount, totalRecords, percent)
            _io.emit('contact-import:progress', {
              jobId: job.id,
              userId: job.data.userId,
              processedCount,
              errorCount,
              totalRecords: results.length,
              percent
            });
          }

          try {
            fs.unlinkSync(filepath);
          } catch (cleanupError) {
            console.warn('Could not delete uploaded file:', cleanupError.message);
          }

          console.log(`=== COMPLETED CONTACT IMPORT JOB ${job.id} ===`, {
            userId: job.data.userId,
            jobId: job.id,
            processedCount: processedCount,
            errorCount: errorCount,
            error_logs: errors,
            timestamp: new Date().toISOString()
          });

          const resultPayload = {
            success: true,
            processedCount: processedCount,
            errorCount: errorCount,
            error_logs: errors.slice(0, 10),
            totalRecords: results.length
          };

          if (segmentIds && Array.isArray(segmentIds) && segmentIds.length > 0) {
            for (const sId of segmentIds) {
              try {
                const count = await Contact.countDocuments({
                  segments: sId,
                  user_id: userId,
                  deleted_at: null
                });
                await Segment.findByIdAndUpdate(sId, { member_count: count });
              } catch (segErr) {
                console.error(`Error updating segment member count for ${sId}:`, segErr);
              }
            }
          }

          if (job.data.importJobId) {
            await ImportJob.findByIdAndUpdate(job.data.importJobId, {
              status: 'completed',
              processed_count: processedCount,
              error_count: errorCount,
              error_logs: errors.slice(0, 50)
            });
          }

          if (_io) {
            console.log("contact-import:progress", job.id, job.data.userId, resultPayload)

            _io.emit('contact-import:completed', {
              jobId: job.id,
              userId: job.data.userId,
              ...resultPayload
            });
          }

          return resultPayload;

        } catch (error) {
          if (job.data.importJobId) {
            await ImportJob.findByIdAndUpdate(job.data.importJobId, {
              status: 'failed',
              error_logs: [error.message]
            });
          }

          throw error;
        }
      },
      {
        connection: _redisConnection,
        concurrency: 1,
        limiter: {
          max: 1,
          duration: 1000,
        },
      }
    );

    _contactImportWorker.on('completed', (job, result) => {
      console.log(`Contact import job ${job.id} ${result.processedCount} ${result.errorCount} completed`, {
        processedCount: result.processedCount,
        errorCount: result.errorCount
      });
    });

    _contactImportWorker.on('failed', (job, err) => {
      console.error(`Contact import job ${job.id} failed:`, err.message);
      if (_io && job) {
        _io.emit('contact-import:failed', {
          jobId: job.id,
          userId: job.data?.userId,
          error: err.message,
          message: 'Contact import failed'
        });
      }
    });

    _contactImportWorker.on('progress', (job, progress) => {
      console.log(`Contact import job ${job.id} progress: ${progress}%`);
    });

  } catch (error) {
    if (!_redisErrorLogged) {
      console.error('Failed to connect to Redis for contact import:', error.message);
      console.log('Contact import queue system disabled.');
      _redisErrorLogged = true;
    }

    _contactImportQueue = {
      add: async (name, data, options) => {
        console.warn('Redis not available for contact import. Running synchronously:', name);
        return { id: Math.random().toString(36).substr(2, 9) };
      }
    };

    _contactImportWorker = null;
    _redisConnection = null;
  }

  return { queue: _contactImportQueue, worker: _contactImportWorker, redisConnection: _redisConnection };
};

export const getContactImportQueue = () => {
  const { queue, worker } = initializeQueueSystem();
  if (worker) {
    console.log('Contact import worker is ready to process jobs');
    console.log('Worker ID:', worker.id);
  }
  return queue;
};

export const getContactImportWorker = () => {
  const { worker } = initializeQueueSystem();
  return worker;
};

export const getRedisConnection = () => {
  const { redisConnection } = initializeQueueSystem();
  return redisConnection;
};

export default {
  get contactImportQueue() {
    return getContactImportQueue();
  },
  get contactImportWorker() {
    return getContactImportWorker();
  },
  get redisConnection() {
    return getRedisConnection();
  }
};
