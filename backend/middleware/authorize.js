// Usage: authorize('FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR')
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Role '${req.user.role}' is not authorized for this action.`,
      });
    }
    next();
  };
};

module.exports = authorize;
