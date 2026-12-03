
const AuditLog = require("../models/AuditLog");

const logAudit = async ({
  user = null,
  action,
  entity,
  entityId = null,
  details = "",
  ipAddress = null,
}) => {
  try {
    await AuditLog.create({
      user,
      action,
      entity,
      entityId,
      details,
      ipAddress,
    });
  } catch (error) {
    // Logging failure should not interrupt the main operation
    console.error("AUDIT LOG ERROR:", error.message);
  }
};

module.exports = logAudit;
