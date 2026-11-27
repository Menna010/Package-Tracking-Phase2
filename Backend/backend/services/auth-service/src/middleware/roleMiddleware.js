const supportedRoles = new Set(["CUSTOMER", "COURIER", "ADMIN"]);

function requireRole(...roles) {
  if (roles.length === 0 || roles.some((role) => !supportedRoles.has(role))) {
    throw new Error("requireRole must receive supported roles");
  }

  return (req, res, next) => {
    if (!req.user || !supportedRoles.has(req.user.role)) {
      return res.status(401).json({ error: "Authentication is required" });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "You do not have permission to access this resource" });
    }

    return next();
  };
}

module.exports = { requireRole, supportedRoles };
