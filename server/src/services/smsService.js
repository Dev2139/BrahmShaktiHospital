/**
 * Ping4SMS Service for dispatching SMS OTPs (site.ping4sms.com)
 */

export const normalizeIndianMobile = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length > 10) {
    return digits.slice(-10);
  }
  return digits;
};

const PING4SMS_ERROR_CODES = {
  '101': 'Invalid user / API key',
  '102': 'Invalid sender ID',
  '103': 'Invalid contact number(s)',
  '104': 'Invalid route',
  '105': 'Invalid message',
  '106': 'Spam blocked',
  '107': 'Promotional block',
  '108': 'Low credits in the specified route',
  '109': 'Promotional route works from 9am to 8:45pm only',
  '110': 'Invalid DLT Template ID'
};

/**
 * Send a 6-digit verification OTP via Ping4SMS HTTP API.
 * Falls back to console simulation when PING4SMS_API_KEY is not configured yet.
 */
export const sendOtpSms = async ({ to, otp, patientName = 'Patient' }) => {
  const clean10 = normalizeIndianMobile(to);
  if (clean10.length !== 10) {
    throw new Error('Invalid 10-digit Indian mobile number.');
  }

  const apiUrl = process.env.PING4SMS_API_URL || 'https://site.ping4sms.com/api/smsapi';
  const apiKey = process.env.PING4SMS_API_KEY || '';
  const senderId = process.env.PING4SMS_SENDER_ID || 'BSHOSP';
  const route = process.env.PING4SMS_ROUTE || '4';
  const templateId = process.env.PING4SMS_TEMPLATE_ID || '';

  const templateText =
    process.env.PING4SMS_OTP_TEMPLATE ||
    'Dear {name}, your Brahm Shakti Hospital verification OTP is {otp}. Valid for 10 minutes. Do not share this code with anyone.';

  const message = templateText
    .replace(/\{otp\}/gi, otp)
    .replace(/\{#var#\}/i, otp)
    .replace(/\{name\}/gi, patientName);

  // If Ping4SMS credentials are not configured yet, simulate cleanly for local/staging testing
  if (!apiKey || apiKey.startsWith('your_')) {
    console.log(
      `[Ping4SMS Simulated] To: ${clean10} | Sender: ${senderId} | Route: ${route} | OTP: ${otp} | Msg: "${message}"`
    );
    return {
      success: true,
      simulated: true,
      phone: clean10
    };
  }

  const params = new URLSearchParams({
    key: apiKey,
    route,
    sender: senderId,
    number: clean10,
    sms: message
  });

  if (templateId && !templateId.startsWith('your_')) {
    params.append('templateid', templateId);
  }

  const requestUrl = `${apiUrl}?${params.toString()}`;
  const response = await fetch(requestUrl, { method: 'GET' });
  const rawBody = (await response.text()).trim();

  if (!response.ok) {
    throw new Error(`Ping4SMS HTTP ${response.status}: ${rawBody}`);
  }

  if (PING4SMS_ERROR_CODES[rawBody]) {
    throw new Error(`Ping4SMS Error ${rawBody}: ${PING4SMS_ERROR_CODES[rawBody]}`);
  }

  console.log(`[Ping4SMS Dispatched] To: ${clean10} | MessageID: ${rawBody}`);
  return {
    success: true,
    simulated: false,
    phone: clean10,
    messageId: rawBody
  };
};
