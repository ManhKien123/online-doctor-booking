import { StatusCodes } from 'http-status-codes';
import { verifyToken } from '../services/jwt.service.js';
import { getById } from '../services/firestore.service.js';

export async function auth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;
    if (!token) return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Missing token' });

    const payload = verifyToken(token);
    const user = await getById('user_accounts', payload.userId);
    if (!user) return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Invalid token user' });

    req.user = user;
    next();
  } catch (error) {
    return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Unauthorized' });
  }
}

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Forbidden' });
    }
    return next();
  };
}
