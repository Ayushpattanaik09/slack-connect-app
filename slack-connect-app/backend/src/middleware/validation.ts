import { Request, Response, NextFunction } from 'express';

// Validation middleware for message sending
export const validateSendMessage = (req: Request, res: Response, next: NextFunction) => {
  const { workspaceId, channelId, message } = req.body;

  const errors: string[] = [];

  if (!workspaceId || typeof workspaceId !== 'string') {
    errors.push('Workspace ID is required and must be a string');
  }

  if (!channelId || typeof channelId !== 'string') {
    errors.push('Channel ID is required and must be a string');
  }

  if (!message || typeof message !== 'string') {
    errors.push('Message is required and must be a string');
  } else if (message.trim().length === 0) {
    errors.push('Message cannot be empty');
  } else if (message.length > 4000) {
    errors.push('Message cannot exceed 4000 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors 
    });
  }

  next();
};

// Validation middleware for scheduling messages
export const validateScheduleMessage = (req: Request, res: Response, next: NextFunction) => {
  const { workspaceId, channelId, channelName, message, scheduledTime } = req.body;

  const errors: string[] = [];

  if (!workspaceId || typeof workspaceId !== 'string') {
    errors.push('Workspace ID is required and must be a string');
  }

  if (!channelId || typeof channelId !== 'string') {
    errors.push('Channel ID is required and must be a string');
  }

  if (!channelName || typeof channelName !== 'string') {
    errors.push('Channel name is required and must be a string');
  }

  if (!message || typeof message !== 'string') {
    errors.push('Message is required and must be a string');
  } else if (message.trim().length === 0) {
    errors.push('Message cannot be empty');
  } else if (message.length > 4000) {
    errors.push('Message cannot exceed 4000 characters');
  }

  if (!scheduledTime) {
    errors.push('Scheduled time is required');
  } else {
    const scheduleDate = new Date(scheduledTime);
    const now = new Date();
    
    if (isNaN(scheduleDate.getTime())) {
      errors.push('Invalid scheduled time format');
    } else if (scheduleDate <= now) {
      errors.push('Scheduled time must be in the future');
    } else if (scheduleDate > new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000)) {
      errors.push('Scheduled time cannot be more than 1 year in the future');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors 
    });
  }

  next();
};

// Validation middleware for cancelling messages
export const validateCancelMessage = (req: Request, res: Response, next: NextFunction) => {
  const { messageId } = req.params;
  const { workspaceId } = req.body;

  const errors: string[] = [];

  if (!messageId || isNaN(parseInt(messageId))) {
    errors.push('Valid message ID is required');
  }

  if (!workspaceId || typeof workspaceId !== 'string') {
    errors.push('Workspace ID is required and must be a string');
  }

  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors 
    });
  }

  next();
};

// Rate limiting middleware
const requestCounts = new Map<string, { count: number; resetTime: number }>();

export const rateLimitMiddleware = (maxRequests: number = 100, windowMs: number = 60000) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const clientId = req.ip || 'unknown';
    const now = Date.now();
    
    const clientData = requestCounts.get(clientId);
    
    if (!clientData || now > clientData.resetTime) {
      requestCounts.set(clientId, { count: 1, resetTime: now + windowMs });
      return next();
    }
    
    if (clientData.count >= maxRequests) {
      return res.status(429).json({
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: Math.ceil((clientData.resetTime - now) / 1000)
      });
    }
    
    clientData.count++;
    next();
  };
};

// Clean up old rate limit entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [clientId, data] of requestCounts.entries()) {
    if (now > data.resetTime) {
      requestCounts.delete(clientId);
    }
  }
}, 60000); // Clean up every minute
