import { sendContactQueryEmail } from './mailer.js';

async function test() {
  console.log("Testing email...");
  const success = await sendContactQueryEmail("Test User", "test@example.com", "Test Message");
  console.log("Success?", success);
}
test();
