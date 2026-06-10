import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async (userId, action, details, req = null) => {
  try {
    let ipAddress = '';
    let userAgent = '';

    if (req) {
      ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
      userAgent = req.headers['user-agent'] || '';
    }

    await ActivityLog.create({
      user: userId || null,
      action,
      details,
      ipAddress,
      userAgent,
    });
  } catch (error) {
    console.error('Failed to save activity log:', error);
  }
};
