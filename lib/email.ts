import nodemailer from 'nodemailer';
import { render } from '@react-email/render';
import { VerificationEmail } from '@/components/email/VerificationEmail';
import { getDb } from '@/lib/db';

// Validate environment variables
const requiredEnvVars = {
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: process.env.SMTP_PORT,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  SMTP_EMAIL: process.env.SMTP_EMAIL,
};

// Check for missing environment variables
const missingEnvVars = Object.entries(requiredEnvVars)
  .filter(([_, value]) => !value)
  .map(([key]) => key);

if (missingEnvVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
}

// Create transporter with error handling
let transporter: nodemailer.Transporter;
try {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT!),
    secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  console.log('Email transporter created successfully');
} catch (error) {
  console.error('Error creating email transporter:', error);
  throw new Error('Failed to create email transporter');
}

// Verify transporter connection
transporter.verify(function (error, success) {
  if (error) {
    console.error('Error verifying email transporter:', error);
    throw new Error('Failed to verify email transporter');
  } else {
    console.log('Email transporter verified successfully');
  }
});

export const sendMail = async ({ to, subject, html }: { to: string; subject: string; html: string }) => {
  try {
    console.log(`Attempting to send email to: ${to}`);
    const info = await transporter.sendMail({
      from: `"ClipMyLink" <${process.env.SMTP_EMAIL}>`,
      to,
      subject,
      html,
    });
    console.log('Email sent successfully:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send email');
  }
};

export async function sendVerificationEmail(to: string, token: string) {
  const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/verify-email?token=${token}`;

  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <div style="text-align: center; padding: 20px 0;">
          <h1 style="color: #333; margin-bottom: 20px;">Welcome to ClipMyLink!</h1>
          <p style="color: #666; font-size: 16px; line-height: 1.5; margin-bottom: 20px;">
            Thank you for signing up! Please verify your email address by clicking the button below:
          </p>
          <a
            href="${verificationUrl}"
            style="
              background-color: #4F46E5;
              color: #ffffff;
              padding: 12px 24px;
              border-radius: 6px;
              text-decoration: none;
              display: inline-block;
              font-size: 16px;
              font-weight: 500;
              margin-bottom: 20px;
            "
          >
            Verify Email Address
          </a>
          <p style="color: #666; font-size: 14px; line-height: 1.5;">
            If the button above doesn't work, you can also copy and paste this link into your browser:
          </p>
          <p style="color: #666; font-size: 14px; word-break: break-all;">
            ${verificationUrl}
          </p>
          <p style="color: #666; font-size: 14px; margin-top: 20px;">
            This verification link will expire in 24 hours.
          </p>
        </div>
      </div>
      <div style="
        font-size: 12px;
        color: #888;
        margin-top: 20px;
        text-align: center;
        border-top: 1px solid #eee;
        padding-top: 20px;
      ">
        <p style="margin: 0 0 10px 0;">
          This email was sent from ClipMyLink. If you didn't request this, you can ignore it.
        </p>
        <p style="margin: 0;">
          © ${new Date().getFullYear()} ClipMyLink Inc. All rights reserved.
        </p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"ClipMyLink" <${process.env.SMTP_EMAIL}>`,
      to,
      subject: 'Verify your email address',
      html: emailHtml,
    });
    console.log("Verification email sent successfully to:", to);
  } catch (error) {
    console.error("Error sending verification email:", error);
    throw new Error("Failed to send verification email");
  }
}

export async function sendResetEmail(to: string, otp: string) {
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <div style="text-align: center; padding: 20px 0;">
          <h1 style="color: #333; margin-bottom: 20px;">Password Reset Request</h1>
          <p style="color: #666; font-size: 16px; line-height: 1.5; margin-bottom: 20px;">
            You have requested to reset your password. Use the following OTP to proceed:
          </p>
          <div style="
            background-color: #f3f4f6;
            padding: 20px;
            border-radius: 8px;
            display: inline-block;
            margin: 20px 0;
            border: 2px dashed #22c55e;
          ">
            <h1 style="
              margin: 0;
              color: #22c55e;
              letter-spacing: 8px;
              font-size: 32px;
              font-weight: bold;
            ">${otp}</h1>
          </div>
          <p style="color: #666; font-size: 14px; margin-bottom: 20px;">
            This OTP will expire in 10 minutes.
          </p>
          <div style="
            background-color: #f8fafc;
            padding: 15px;
            border-radius: 6px;
            margin: 20px 0;
            border-left: 4px solid #3b82f6;
          ">
            <p style="color: #666; font-size: 14px; margin: 0;">
              <strong>Note:</strong> If you didn't request this password reset, please ignore this email or contact support if you have concerns.
            </p>
          </div>
        </div>
      </div>
      <div style="
        font-size: 12px;
        color: #888;
        margin-top: 20px;
        text-align: center;
        border-top: 1px solid #eee;
        padding-top: 20px;
      ">
        <p style="margin: 0 0 10px 0;">
          This email was sent from ClipMyLink. If you didn't request this, you can ignore it.
        </p>
        <p style="margin: 0;">
          © ${new Date().getFullYear()} ClipMyLink Inc. All rights reserved.
        </p>
      </div>
    </div>
  `;

  return sendMail({
    to,
    subject: 'Password Reset OTP',
    html: emailHtml,
  });
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`;

  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Reset your password",
    html: `
      <h1>Password Reset</h1>
      <p>Please click the link below to reset your password:</p>
      <a href="${resetUrl}">${resetUrl}</a>
      <p>This link will expire in 1 hour.</p>
      <p>If you did not request a password reset, please ignore this email.</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Password reset email sent successfully to:", email);
  } catch (error) {
    console.error("Error sending password reset email:", error);
    throw new Error("Failed to send password reset email");
  }
} 