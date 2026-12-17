
const AuditLog = require("../models/auditLogs");

// Create an audit log entry
const createAuditLog = async (
  {
    actor,
    action,
    targetType,
    targetId,
    description,
  },
  session = null
) => {
  const auditLog = await AuditLog.create(
    [
      {
        actor,
        action,
        targetType,
        targetId,
        description,
      },
    ],
    session ? { session } : {}
  );

  return auditLog[0];
};

module.exports = {
  createAuditLog,
};
