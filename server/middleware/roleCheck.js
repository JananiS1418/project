const VALID_ROLES = ['parent', 'mentor', 'student'];

function normalizeRole(role) {
  if (!role) return null;
  const r = String(role).toLowerCase().trim();
  return VALID_ROLES.includes(r) ? r : role;
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required' });
    const userRole = normalizeRole(req.user.role);
    if (!userRole || !roles.includes(userRole)) {
      return res.status(403).json({ error: `Forbidden: requires one of [${roles.join(', ')}]` });
    }
    req.user.role = userRole;
    next();
  };
}
