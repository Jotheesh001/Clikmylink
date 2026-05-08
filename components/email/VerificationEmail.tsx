import React from "react";
import { EmailTemplate } from "./EmailTemplate";

interface VerificationEmailProps {
  verificationUrl: string;
  name: string;
}

export const VerificationEmail: React.FC<VerificationEmailProps> = ({
  verificationUrl,
  name,
}) => {
  return (
    <EmailTemplate>
      <div style={{ textAlign: "center", padding: "20px 0" }}>
        <h1 style={{ color: "#333", marginBottom: "20px" }}>Welcome to ClipMyLink!</h1>
        <p style={{ color: "#666", fontSize: "16px", lineHeight: "1.5", marginBottom: "20px" }}>
          Hi {name},
        </p>
        <p style={{ color: "#666", fontSize: "16px", lineHeight: "1.5", marginBottom: "20px" }}>
          Thank you for signing up! Please verify your email address by clicking the button below:
        </p>
        <a
          href={verificationUrl}
          style={{
            backgroundColor: "#4F46E5",
            color: "#ffffff",
            padding: "12px 24px",
            borderRadius: "6px",
            textDecoration: "none",
            display: "inline-block",
            fontSize: "16px",
            fontWeight: "500",
            marginBottom: "20px",
          }}
        >
          Verify Email Address
        </a>
        <p style={{ color: "#666", fontSize: "14px", lineHeight: "1.5" }}>
          If the button above doesn't work, you can also copy and paste this link into your browser:
        </p>
        <p style={{ color: "#666", fontSize: "14px", wordBreak: "break-all" }}>
          {verificationUrl}
        </p>
        <p style={{ color: "#666", fontSize: "14px", marginTop: "20px" }}>
          This verification link will expire in 5 minutes.
        </p>
      </div>
    </EmailTemplate>
  );
}; 