import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";

export async function sendEmail(to, subject, text) {
  try {
    const port = Number(process.env.SMTP_PORT) || 587;
    const secure = String(process.env.SMTP_SECURE).toLowerCase() === 'true' || port === 465;

    const transportOptions = {
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: { rejectUnauthorized: false },
    };

    // Enable verbose SMTP debug logging if requested (development only)
    if (String(process.env.SMTP_DEBUG).toLowerCase() === 'true') {
      transportOptions.logger = true;
      transportOptions.debug = true;
    }

    const transporter = nodemailer.createTransport(transportOptions);

    const mailOptions = {
      from: `"MyApp" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log("Email sent: %s", info.messageId);
    // include accept/reject info for debugging
    const result = {
      messageId: info.messageId,
      accepted: info.accepted || [],
      rejected: info.rejected || [],
      envelope: info.envelope || null,
      response: info.response || null,
    };
    console.log('sendEmail result:', result);
    // persist debug log to file for post-mortem analysis
    try {
      const p = path.resolve(process.cwd(), 'email-debug.log');
      fs.appendFileSync(p, `${new Date().toISOString()} SEND OK ${JSON.stringify({ to, subject, result })}\n`);
    } catch (e) {
      console.error('Failed to write email-debug.log:', e);
    }
    return { ok: true, result };
  } catch (err) {
    console.error("Error sending email:", err);
    try {
      const p = path.resolve(process.cwd(), 'email-debug.log');
      fs.appendFileSync(p, `${new Date().toISOString()} SEND ERROR ${JSON.stringify({ to, subject, error: String(err.message || err) })}\n`);
    } catch (e) {
      console.error('Failed to write email-debug.log after error:', e);
    }
    return { ok: false, error: String(err.message || err) };
  }
}

// Verify SMTP connectivity without sending a message
export async function verifySmtpConnection() {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: { rejectUnauthorized: false },
    });

    // transporter.verify returns a promise
    await transporter.verify();
    return { ok: true, message: 'SMTP connection successful' };
  } catch (err) {
    console.error('verifySmtpConnection error:', err);
    return { ok: false, message: String(err.message || err) };
  }
}
