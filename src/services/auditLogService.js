
const AuditLog = require("../models/auditLogs");

// Create an audit log entry
const createAuditLog = async ({
  actor,
  action,
  targetType,
  targetId,
  description,
}) => {
  const auditLog = await AuditLog.create({
    actor,
    action,
    targetType,
    targetId,
    description,
  });

  return auditLog;
};

module.exports = {
  createAuditLog,
};

