import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'genzexampro@gmail.com',
    pass: 'Aikeshtra@genz' // USER NOTE: Add your 16-character google app password here!
  }
});

export const sendMockTestNotification = async (email, subject, chapter, timeStr) => {
  try {
    const info = await transporter.sendMail({
      from: '"Gen-Z Exam Pro" <genzexampro@gmail.com>',
      to: email,
      subject: "⏱ Your Mock Test is Ready!",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border-radius: 12px; background: #fafafa; border: 1px solid #eee;">
          <h2 style="color: #4f46e5; text-align: center;">Mock Test Scheduled Notification</h2>
          <p style="font-size: 16px; color: #333;">Hello,</p>
          <p style="font-size: 16px; color: #333;">The mock test you scheduled for <strong>${timeStr}</strong> is now officially ready to be taken!</p>
          <div style="background: white; border: 1px solid #e5e7eb; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #111;"><strong>Subject:</strong> ${subject}</p>
            ${chapter ? `<p style="margin: 5px 0 0 0; color: #111;"><strong>Chapter:</strong> ${chapter}</p>` : ''}
          </div>
          <p style="text-align: center; margin-top: 30px;">
            <a href="http://localhost:5173/mock-test" style="background: #4f46e5; color: white; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; display: inline-block;">Start Test Now</a>
          </p>
        </div>
      `
    });
    console.log("Notification email sent via Gmail!", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending email:", error);
    return false;
  }
};

export const sendContactQueryEmail = async (name, userEmail, messageText) => {
  try {
    const info = await transporter.sendMail({
      from: '"Gen-Z Exam Pro" <genzexampro@gmail.com>',
      to: 'genzexampro@gmail.com',
      replyTo: userEmail,
      subject: `New Contact Form Query from ${name}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border-radius: 12px; background: #fafafa; border: 1px solid #eee;">
          <h2 style="color: #4f46e5; text-align: center;">New Contact Inquiry</h2>
          <div style="background: white; border: 1px solid #e5e7eb; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0 0 10px 0; color: #111;"><strong>Name:</strong> ${name}</p>
            <p style="margin: 0 0 10px 0; color: #111;"><strong>Email:</strong> ${userEmail}</p>
            <p style="margin: 0; color: #111;"><strong>Message:</strong></p>
            <p style="margin: 5px 0 0 0; color: #333; line-height: 1.5;">${messageText}</p>
          </div>
        </div>
      `
    });
    console.log("Contact email routed successfully!", info.messageId);
    return true;
  } catch (error) {
    console.error("Error routing contact email:", error);
    return false;
  }
};
