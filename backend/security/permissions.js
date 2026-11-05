const READ_PERMISSIONS = Object.freeze([
  'orders:read', 'products:read', 'settings:read', 'invoices:read',
  'designs:read', 'leads:read', 'analytics:read', 'admins:read', 'newsletter:read'
]);

const OWNER_PERMISSIONS = Object.freeze([
  ...READ_PERMISSIONS, 'orders:write', 'orders:payment', 'orders:refund', 'products:write',
  'settings:write', 'invoices:write', 'designs:review', 'leads:write', 'admins:manage', 'newsletter:write'
]);

const ROLE_PERMISSIONS = Object.freeze({
  owner: new Set(OWNER_PERMISSIONS),
  admin: new Set(OWNER_PERMISSIONS),
  'website handler': new Set(OWNER_PERMISSIONS),
  website_handler: new Set(OWNER_PERMISSIONS),
  manager: new Set(OWNER_PERMISSIONS),
  staff: new Set([
    ...READ_PERMISSIONS, 'orders:write', 'products:write', 'invoices:write',
    'designs:review', 'leads:write', 'newsletter:write'
  ]),
  'read-only': new Set(READ_PERMISSIONS)
});

const LEGACY_ROLE_MIGRATIONS = Object.freeze({
  admin: 'owner',
  superadmin: 'owner',
  'website handler': 'owner',
  website_handler: 'owner',
  'website-handler': 'owner',
  manager: 'owner',
  developer: 'read-only'
});
const warnedLegacyRoles = new Set();

function getCanonicalRole(role) {
  const normalized = String(role || '').trim().toLowerCase();
  if (Object.hasOwn(LEGACY_ROLE_MIGRATIONS, normalized)) {
    if (!warnedLegacyRoles.has(normalized)) {
      warnedLegacyRoles.add(normalized);
      console.warn(`Deprecated admin role '${normalized}' is mapped to '${LEGACY_ROLE_MIGRATIONS[normalized]}' permissions; update the account role.`);
    }
    return LEGACY_ROLE_MIGRATIONS[normalized];
  }
  return normalized;
}

function hasPermission(role, permission) {
  if (typeof permission !== 'string' || !permission) return false;
  const canonical = getCanonicalRole(role);
  return ROLE_PERMISSIONS[canonical]?.has(permission) === true;
}

function permissionMiddleware(permission, { adminOnly = false } = {}) {
  const middleware = (req, res, next) => {
    if (adminOnly && !req.admin) return next();
    if (!req.admin) return res.status(401).json({ error: 'Admin authentication required' });
    if (!hasPermission(req.admin.role, permission)) return res.status(403).json({ error: 'Insufficient permission' });
    return next();
  };
  middleware.permission = permission;
  middleware.permissionIfAdmin = adminOnly;
  return middleware;
}

function requirePermission(permission) {
  return permissionMiddleware(permission);
}

function requirePermissionIfAdmin(permission) {
  return permissionMiddleware(permission, { adminOnly: true });
}

module.exports = {
  READ_PERMISSIONS,
  ROLE_PERMISSIONS,
  getCanonicalRole,
  hasPermission,
  requirePermission,
  requirePermissionIfAdmin
};
