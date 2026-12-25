/**
 * Test helper: intercepts the email/SMS provider modules so tests can read
 * the OTP that was "sent" (in DEVELOPMENT MODE this is only ever logged to
 * the console/captured here - never a real message) without needing a real
 * inbox or phone.
 */
jest.mock('../../src/integrations/emailProvider', () => ({
  sendEmail: jest.fn(async ({ to, text }) => {
    global.__lastEmailOtp = (text.match(/(\d{4,8})/) || [])[1];
    return { provider: 'mock', messageId: 'test' };
  }),
  isConfigured: () => false,
}));

jest.mock('../../src/integrations/smsProvider', () => ({
  sendSms: jest.fn(async ({ to, body }) => {
    global.__lastSmsOtp = (body.match(/(\d{4,8})/) || [])[1];
    return { provider: 'mock', sid: 'test' };
  }),
  isConfigured: () => false,
}));

function getLastEmailOtp() {
  return global.__lastEmailOtp;
}
function getLastSmsOtp() {
  return global.__lastSmsOtp;
}

module.exports = { getLastEmailOtp, getLastSmsOtp };
