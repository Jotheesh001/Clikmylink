export function supportTicketCreatedTemplate({ username, subject, priority, ticketId }: { username: string; subject: string; priority: string; ticketId: string }) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Your Ticket is In!</title>
  <style>
    body { background-color: #fafbfc; font-family: 'Poppins', sans-serif; padding: 25px; }
    .email-box { background: white; max-width: 620px; margin: auto; border-radius: 15px; padding: 35px; box-shadow: 0 5px 20px rgba(0,0,0,0.04); }
    .email-box h2 { color: #1e90ff; }
    .ticket-details { margin: 25px 0; padding: 20px; background-color: #eef4ff; border-radius: 10px; border-left: 5px solid #1e90ff; }
    .footer { font-size: 12px; text-align: center; color: #999; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="email-box">
    <h2>🎉 Ticket Submitted Successfully!</h2>
    <p>Hello ${username},</p>
    <p>Your support request has been recorded. Here's a summary:</p>
    <div class="ticket-details">
      <p><strong>📝 Subject:</strong> ${subject}</p>
      <p><strong>⚠️ Priority:</strong> ${priority}</p>
      <p><strong>🆔 Ticket ID:</strong> ${ticketId}</p>
    </div>
    <p>We'll update you shortly. Thanks for choosing ClickMyLink 💙</p>
    <div class="footer">
      ClickMyLink Support Team
    </div>
  </div>
</body>
</html>
  `;
}

export function supportTicketStatusChangedTemplate({ username, ticketId, newStatus, updateTime, replyMessage }: { username: string; ticketId: string; newStatus: string; updateTime: string; replyMessage?: string }) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Support Ticket Update</title>
  <style>
    body { background-color: #fafbfc; font-family: 'Poppins', sans-serif; padding: 25px; }
    .email-box { background: white; max-width: 620px; margin: auto; border-radius: 15px; padding: 35px; box-shadow: 0 5px 20px rgba(0,0,0,0.04); }
    .email-box h2 { color: #1e90ff; }
    .ticket-details { margin: 25px 0; padding: 20px; background-color: #eef4ff; border-radius: 10px; border-left: 5px solid #1e90ff; }
    .footer { font-size: 12px; text-align: center; color: #999; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="email-box">
    <h2>📢 Ticket Update</h2>
    <p>Hello ${username},</p>
    <p>Your support ticket has been updated:</p>
    <div class="ticket-details">
      <p><strong>🆔 Ticket ID:</strong> ${ticketId}</p>
      <p><strong>🔄 New Status:</strong> ${newStatus}</p>
      <p><strong>🕒 Last Updated:</strong> ${updateTime}</p>
      ${replyMessage ? `<p><strong>💬 Admin Reply:</strong> ${replyMessage}</p>` : ''}
    </div>
    <p>Thank you for using ClickMyLink. If you have further questions, just reply to this ticket.</p>
    <div class="footer">
      ClickMyLink Support Team
    </div>
  </div>
</body>
</html>
  `;
} 