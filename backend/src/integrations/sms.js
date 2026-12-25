/** Text messages through Twilio's REST API. Throws when delivery fails. */
const axios = require('axios');
const config = require('../config/env');

async function sendSms({ to, body }) {
  const { accountSid, authToken, fromNumber, isConfigured } = config.sms;
  if (!isConfigured) throw new Error('SMS is not configured');
  await axios.post(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    new URLSearchParams({ To: to, From: fromNumber, Body: body }),
    { auth: { username: accountSid, password: authToken }, timeout: 10000 }
  );
}

module.exports = { sendSms };
