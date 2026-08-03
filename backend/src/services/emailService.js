import nodemailer from 'nodemailer';

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const emailService = {
  async sendWelcomeEmail(toEmail, userName) {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log(`[EmailService] SMTP credentials not configured. Skipping welcome email to ${toEmail}`);
      return false;
    }
    try {
      const transporter = createTransporter();
      const info = await transporter.sendMail({
        from: `"${process.env.FROM_NAME || 'InfluxAI Platform'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
        to: toEmail,
        subject: 'Welcome to InfluxAI - AI-Driven Influencer Marketing Platform',
        html: `
          <div style="font-family: Arial, sans-serif; background-color: #0b1326; color: #dae2fd; padding: 24px; borderRadius: 12px;">
            <h2 style="color: #c0c1ff;">Welcome to InfluxAI, ${userName}!</h2>
            <p>Your brand account has been successfully created.</p>
            <p>You can now discover 50,000+ verified creators, run AI campaign wizards, and track live ROI analytics.</p>
            <hr style="border-color: rgba(144, 143, 160, 0.2); margin: 20px 0;" />
            <p style="font-size: 12px; color: #908fa0;">InfluxAI Platform Team • Lumina Tech</p>
          </div>
        `,
      });
      console.log(`[EmailService] Welcome email sent successfully to ${toEmail}: ${info.messageId}`);
      return true;
    } catch (error) {
      console.error(`[EmailService] Error sending email to ${toEmail}:`, error.message);
      return false;
    }
  },

  async sendCampaignInvitation(toEmail, creatorName, campaignTitle, proposedFee) {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log(`[EmailService] SMTP credentials not configured. Skipping campaign invite to ${toEmail}`);
      return false;
    }
    try {
      const transporter = createTransporter();
      const info = await transporter.sendMail({
        from: `"${process.env.FROM_NAME || 'InfluxAI Platform'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
        to: toEmail,
        subject: `Campaign Invitation: ${campaignTitle}`,
        html: `
          <div style="font-family: Arial, sans-serif; background-color: #0b1326; color: #dae2fd; padding: 24px; borderRadius: 12px;">
            <h2 style="color: #4cd7f6;">Hello ${creatorName},</h2>
            <p>You have been invited to participate in the campaign: <strong>${campaignTitle}</strong>.</p>
            <p><strong>Proposed Deliverable Fee:</strong> $${proposedFee}</p>
            <p>Our Lumina Neural Engine selected your creator profile based on your exceptional 98%+ authenticity index and high engagement rate.</p>
            <hr style="border-color: rgba(144, 143, 160, 0.2); margin: 20px 0;" />
            <p style="font-size: 12px; color: #908fa0;">InfluxAI Campaign Operations</p>
          </div>
        `,
      });
      console.log(`[EmailService] Campaign invite email sent to ${toEmail}: ${info.messageId}`);
      return true;
    } catch (error) {
      console.error(`[EmailService] Error sending campaign invite email:`, error.message);
      return false;
    }
  },
};
