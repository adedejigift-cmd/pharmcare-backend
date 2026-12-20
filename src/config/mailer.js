const nodemailer = require("nodemailer");

let transporter;
let mailerStatus = {
  state: "unchecked",
  checkedAt: null,
};

const getTransporter = () => {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    service: "gmail",
    pool: true,
    maxConnections: 1,
    maxMessages: 50,
    connectionTimeout: 10 * 1000,
    greetingTimeout: 10 * 1000,
    socketTimeout: 20 * 1000,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
  return transporter;
};

const updateStatus = (state) => {
  mailerStatus = {
    state,
    checkedAt: new Date().toISOString(),
  };
};

const verifyMailer = async () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
    updateStatus("misconfigured");
    console.error("Email service is missing EMAIL_USER or EMAIL_PASSWORD");
    return false;
  }

  updateStatus("checking");
  try {
    await getTransporter().verify();
    updateStatus("ready");
    console.log("Email service connection verified");
    return true;
  } catch (error) {
    updateStatus("error");
    console.error("Email service connection failed:", error.message);
    return false;
  }
};

const sendMailWithRetry = async (options) => {
  let lastError;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const result = await getTransporter().sendMail(options);
      updateStatus("ready");
      return result;
    } catch (error) {
      lastError = error;
      updateStatus("error");
      if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 750));
    }
  }
  throw lastError;
};

const getMailerStatus = () => ({ ...mailerStatus });

module.exports = {
  getTransporter,
  verifyMailer,
  sendMailWithRetry,
  getMailerStatus,
};
