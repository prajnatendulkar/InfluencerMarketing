import nodemailer from 'nodemailer';
import { ApiError } from '../utils/apiError.js';

const getTransporterConfig = () => {
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = port === 465; // true for 465, false for 587/other ports
  return {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: port,
    secure: secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  };
};

const createTransporter = () => {
  return nodemailer.createTransport(getTransporterConfig());
};

export const emailService = {
  // Step 2 & Step 7: Verify environment variables and test SMTP connection on server startup
  async verifyConnection() {
    console.log('[EmailService] Environment Variable Status:');
    console.log(` - SMTP_HOST:  ${process.env.SMTP_HOST ? 'Loaded (' + process.env.SMTP_HOST + ')' : 'Missing'}`);
    console.log(` - SMTP_PORT:  ${process.env.SMTP_PORT ? 'Loaded (' + process.env.SMTP_PORT + ')' : 'Missing'}`);
    console.log(` - SMTP_USER:  ${process.env.SMTP_USER ? 'Loaded (' + process.env.SMTP_USER + ')' : 'Missing'}`);
    console.log(` - SMTP_PASS:  ${process.env.SMTP_PASS ? 'Loaded (Length: ' + process.env.SMTP_PASS.length + ')' : 'Missing'}`);
    console.log(` - FROM_EMAIL: ${process.env.FROM_EMAIL ? 'Loaded (' + process.env.FROM_EMAIL + ')' : 'Missing'}`);

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.error('✗ [EmailService] SMTP credentials missing in environment variables. Email delivery disabled.');
      return false;
    }

    try {
      console.log('[EmailService] Connecting to SMTP...');
      const transporter = createTransporter();
      await transporter.verify();
      console.log(`✓ [EmailService] SMTP Connected and Authenticated Successfully (${process.env.SMTP_HOST}:${process.env.SMTP_PORT})`);
      return true;
    } catch (error) {
      console.error(`✗ [EmailService] SMTP Connection/Authentication Failed: ${error.message}`);
      if (error.code === 'EAUTH') {
        console.error('[EmailService] Gmail Error: Invalid login or App Password rejected. Verify 2FA and Gmail App Password.');
      }
      return false;
    }
  },

  // Step 3, 4, 5, 6, 8, 9: Send Team Invitation Email with detailed logging and error propagation
  async sendTeamInvitation({ toEmail, brandName, inviterName, role, token }) {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      throw new ApiError(500, 'SMTP service is not configured. Missing SMTP_USER or SMTP_PASS environment variables.');
    }

    console.log('[EmailService] Preparing Invitation Email...');
    const acceptUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/accept-invite/${token}`;
    const fromAddress = `"${process.env.FROM_NAME || 'InfluxAI Platform'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`;

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; background-color: #0b1326; color: #dae2fd; padding: 32px; border-radius: 16px; max-width: 600px; margin: 0 auto;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #c0c1ff; font-size: 24px; margin: 0;">InfluxAI Platform</h1>
          <p style="color: #908fa0; font-size: 14px; margin-top: 4px;">AI-Driven Influencer Marketing Platform</p>
        </div>

        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.1);">
          <h2 style="color: #4cd7f6; font-size: 20px; margin-top: 0;">Team Invitation</h2>
          <p style="font-size: 16px; line-height: 1.5; color: #dae2fd;">
            Hello,
          </p>
          <p style="font-size: 15px; line-height: 1.6; color: #dae2fd;">
            <strong style="color: #ffffff;">${inviterName}</strong> has invited you to join the brand <strong style="color: #c0c1ff;">${brandName}</strong> on InfluxAI with the role of <strong style="color: #4cd7f6;">${role}</strong>.
          </p>
          
          <div style="text-align: center; margin: 32px 0;">
            <a href="${acceptUrl}" style="display: inline-block; padding: 14px 32px; background-color: #4cd7f6; color: #0b1326; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
              Accept Invitation
            </a>
          </div>

          <p style="font-size: 13px; color: #908fa0; line-height: 1.4;">
            This invitation link will expire in 7 days. If you were not expecting this invitation, you can safely ignore this email.
          </p>
          <p style="font-size: 12px; color: #606070; word-break: break-all;">
            Link: ${acceptUrl}
          </p>
        </div>

        <div style="margin-top: 24px; text-align: center; font-size: 12px; color: #908fa0;">
          <p>© 2026 InfluxAI Platform Team • Lumina Tech</p>
        </div>
      </div>
    `;

    const textContent = `Hello,\n\n${inviterName} has invited you to join ${brandName} as a ${role} on InfluxAI.\n\nClick the link below to accept your invitation (expires in 7 days):\n${acceptUrl}\n\nIf you did not expect this email, please ignore it.\n\n— InfluxAI Platform Team`;

    console.log(`[EmailService] Connecting to SMTP to send email to ${toEmail}...`);
    let transporter;
    try {
      transporter = createTransporter();
    } catch (createErr) {
      console.error(`[EmailService] Failed to create transport: ${createErr.message}`);
      throw new ApiError(500, `Failed to initialize SMTP transporter: ${createErr.message}`);
    }

    console.log(`[EmailService] Sending Email to ${toEmail}...`);
    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject: `Invitation to join ${brandName} on InfluxAI`,
        text: textContent,
        html: htmlContent,
      });

      console.log('✓ [EmailService] Email Sent Successfully');
      console.log(`  Message ID:          ${info.messageId}`);
      console.log(`  Accepted Recipients: ${JSON.stringify(info.accepted)}`);
      console.log(`  Rejected Recipients: ${JSON.stringify(info.rejected)}`);
      console.log(`  Pending Recipients:  ${JSON.stringify(info.pending)}`);
      console.log(`  SMTP Response:       ${info.response}`);

      if (info.rejected && info.rejected.length > 0) {
        throw new ApiError(502, `Email was rejected by SMTP server for recipient(s): ${info.rejected.join(', ')}`);
      }

      return {
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected,
        response: info.response,
      };
    } catch (error) {
      console.error(`✗ [EmailService] Failed to send team invitation email to ${toEmail}:`);
      console.error(`  Error Code:    ${error.code || 'UNKNOWN'}`);
      console.error(`  Error Message: ${error.message}`);
      if (error.response) {
        console.error(`  SMTP Response: ${error.response}`);
      }

      throw new ApiError(
        502,
        `Email delivery failed via SMTP (${error.code || 'SMTP_ERROR'}): ${error.message}`
      );
    }
  },

  // Step 11: Send diagnostic test email
  async sendTestEmail(toEmail) {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      throw new ApiError(500, 'SMTP service not configured. Missing SMTP_USER or SMTP_PASS.');
    }
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: `"${process.env.FROM_NAME || 'InfluxAI Platform'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
      to: toEmail || process.env.SMTP_USER,
      subject: 'InfluxAI Email Test',
      text: 'If you received this email, SMTP is configured correctly.',
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #0b1326; color: #dae2fd; padding: 24px; border-radius: 12px;">
          <h2 style="color: #4cd7f6;">InfluxAI Email Test</h2>
          <p>If you received this email, SMTP is configured correctly.</p>
          <hr style="border-color: rgba(144, 143, 160, 0.2); margin: 20px 0;" />
          <p style="font-size: 12px; color: #908fa0;">InfluxAI System Diagnostics</p>
        </div>
      `,
    });
    return info;
  },

  async sendWelcomeEmail(toEmail, userName) {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return false;
    try {
      const transporter = createTransporter();
      await transporter.sendMail({
        from: `"${process.env.FROM_NAME || 'InfluxAI Platform'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
        to: toEmail,
        subject: 'Welcome to InfluxAI - AI-Driven Influencer Marketing Platform',
        html: `<h2>Welcome to InfluxAI, ${userName}!</h2>`,
      });
      return true;
    } catch {
      return false;
    }
  },

  async sendCampaignInvitation(toEmail, creatorName, campaignTitle, proposedFee) {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return false;
    try {
      const transporter = createTransporter();
      await transporter.sendMail({
        from: `"${process.env.FROM_NAME || 'InfluxAI Platform'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
        to: toEmail,
        subject: `Campaign Invitation: ${campaignTitle}`,
        html: `<h2>Campaign Invitation</h2><p>${creatorName}, fee: $${proposedFee}</p>`,
      });
      return true;
    } catch {
      return false;
    }
  },
};
