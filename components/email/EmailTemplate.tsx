import React from "react";

interface EmailTemplateProps {
  children: React.ReactNode;
}

export const EmailTemplate: React.FC<EmailTemplateProps> = ({ children }) => {
  return (
    <div style={{ fontFamily: "Arial, sans-serif", maxWidth: "600px", margin: "0 auto", padding: "20px" }}>
      <div style={{ backgroundColor: "#ffffff", padding: "20px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
        {children}
      </div>
      <div style={{ 
        fontSize: "12px", 
        color: "#888", 
        marginTop: "20px", 
        textAlign: "center",
        borderTop: "1px solid #eee",
        paddingTop: "20px"
      }}>
        <p style={{ margin: "0 0 10px 0" }}>
          This email was sent from ClipMyLink. If you didn't request this, you can ignore it.
        </p>
        <p style={{ margin: "0" }}>
          © {new Date().getFullYear()} ClipMyLink Inc. All rights reserved.
        </p>
      </div>
    </div>
  );
}; 