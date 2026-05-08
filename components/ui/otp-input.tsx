"use client";

import React, { useState, useRef } from "react";

interface OTPInputProps {
  length?: number;
  onChange?: (otp: string) => void;
}

export function OTPInput({ length = 6, onChange }: OTPInputProps) {
  const [otp, setOtp] = useState<string[]>(new Array(length).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleInputChange = (index: number, value: string) => {
    // Only allow single digit numbers
    if (!/^\d*$/.test(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // Take only the last character
    setOtp(newOtp);
    
    // Call onChange with the current OTP
    const otpString = newOtp.join("");
    onChange?.(otpString);

    // Auto focus next input if value is entered
    if (value && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text/plain").slice(0, length);
    
    // Only proceed if the pasted data contains only numbers
    if (!/^\d*$/.test(pastedData)) return;

    // Create new OTP array with pasted data
    const newOtp = [...otp];
    for (let i = 0; i < pastedData.length; i++) {
      if (i < length) {
        newOtp[i] = pastedData[i];
      }
    }
    setOtp(newOtp);

    // Call onChange with the new OTP
    const otpString = newOtp.join("");
    onChange?.(otpString);

    // Focus the last input or the next empty input
    const lastIndex = Math.min(pastedData.length, length - 1);
    inputRefs.current[lastIndex]?.focus();
  };

  return (
    <div className="flex justify-center gap-2">
      {otp.map((digit, index) => (
        <div
          key={index}
          className="w-12 h-12 border border-border/50 rounded-lg flex items-center justify-center bg-background relative"
        >
          <input
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={digit}
            onChange={(e) => handleInputChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className="w-full h-full text-center text-2xl font-bold bg-transparent border-none focus:outline-none text-white"
            style={{
              caretColor: "white",
              WebkitTextFillColor: "white",
              WebkitAppearance: "none",
              MozAppearance: "textfield"
            }}
          />
        </div>
      ))}
    </div>
  );
} 