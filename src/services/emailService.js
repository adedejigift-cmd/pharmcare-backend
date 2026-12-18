
const getTransporter = require("../config/mailer");

const sendVerificationEmail = async (email, verificationUrl) => {
  const transporter = getTransporter();

  await transporter.sendMail({
    from: `"PharmCare" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify your PharmCare account",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Welcome to PharmCare!</h2>
        <p>Thank you for creating an account.</p>
        <p>Please click the button below to verify your email address:</p>
        <a href="${verificationUrl}"
           style="display: inline-block; padding: 12px 20px; background: #176B52; color: white; text-decoration: none; border-radius: 5px;">
          Verify Email
        </a>
        <p>This link will expire in 30 minutes.</p>
        <p>If you did not create this account, you can ignore this email.</p>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async (email, resetUrl) => {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"PharmCare" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Reset your PharmCare password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Reset your PharmCare password</h2>
        <p>Use the button below to choose a new password:</p>
        <a href="${resetUrl}"
           style="display: inline-block; padding: 12px 20px; background: #176B52; color: white; text-decoration: none; border-radius: 5px;">
          Reset Password
        </a>
        <p>This link expires in 30 minutes. Ignore this email if you did not request it.</p>
      </div>
    `,
  });
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
