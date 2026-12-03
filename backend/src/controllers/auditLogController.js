
const AuditLog = require("../models/AuditLog");

// Admin views all audit logs
const getAllAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    console.error("GET AUDIT LOGS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch audit logs",
    });
  }
};

// Admin views logs for a particular user
const getUserAuditLogs = async (req, res) => {
  try {
    const { userId } = req.params;

    const logs = await AuditLog.find({
      user: userId,
    })
      .populate("user", "name email role")
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    console.error("GET USER AUDIT LOGS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch user audit logs",
    });
  }
};

module.exports = {
  getAllAuditLogs,
  getUserAuditLogs,
};
