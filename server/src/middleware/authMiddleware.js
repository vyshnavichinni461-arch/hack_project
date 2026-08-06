import jwt from 'jsonwebtoken';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token required. Please log in.' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'smarthire_super_secret_jwt_key_2026_change_in_production', (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid or expired token. Please log in again.' });
    }
    req.user = user;
    next();
  });
}
