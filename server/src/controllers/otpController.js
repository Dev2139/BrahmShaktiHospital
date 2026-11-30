import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Patient from '../models/Patient.js';
import { isMongoConnected } from '../config/db.js';
import { usersData, patientsData } from '../data/seedData.js';
import { sendOtpEmail } from '../services/emailService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'brahm_shakti_hospital_jwt_secret_key_2026_secured';

// In-memory OTP storage with TTL for high reliability
// Map: cleanEmail -> { otp, expiresAt, patientName, uhid, type }
const otpStore = new Map();

const generate6DigitOtp = (previousOtp = '') => {
  let nextOtp = '';
  do {
    nextOtp = crypto.randomInt(100000, 1000000).toString();
  } while (nextOtp === previousOtp);
  return nextOtp;
};

const isValidEmail = (email = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const findRegisteredByEmail = async (cleanEmail) => {
  let existingUser = null;
  let existingPatient = null;

  if (isMongoConnected) {
    const emailRegex = new RegExp(`^${cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    existingUser = await User.findOne({ email: emailRegex });
    existingPatient = await Patient.findOne({ email: emailRegex });
  }

  if (!existingUser) {
    existingUser = usersData.find((u) => u.email && u.email.trim().toLowerCase() === cleanEmail);
  }
  if (!existingPatient) {
    existingPatient = patientsData.find((p) => p.email && p.email.trim().toLowerCase() === cleanEmail);
  }

  return { existingUser, existingPatient };
};

/**
 * POST /api/auth/send-otp
 * Body: { email, type: 'registered_patient' | 'new_patient', name? }
 *
 * Dispatches a 6-digit Email OTP via Nodemailer (emailService.js).
 */
export const sendOtp = async (req, res) => {
  try {
    const rawEmail = req.body.email || '';
    const type = req.body.type || 'registered_patient';
    const cleanEmail = String(rawEmail).trim().toLowerCase();

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'A valid email address is required.'
      });
    }

    let patientName = 'Valued Patient';
    let uhid = '';

    if (type === 'registered_patient') {
      const { existingUser, existingPatient } = await findRegisteredByEmail(cleanEmail);

      if (!existingUser && !existingPatient) {
        return res.status(404).json({
          success: false,
          userNotFound: true,
          message:
            'No registered patient account found with this email address. Please register as a new patient.'
        });
      }

      if (existingPatient) {
        patientName = existingPatient.name;
        uhid = existingPatient.uhid || existingPatient.patientId || '';
      } else if (existingUser) {
        patientName = existingUser.name;
        uhid = existingUser.patientId || existingUser.uhid || '';
      }
    } else if (req.body.name) {
      patientName = req.body.name;
    }

    const previousEntry = otpStore.get(cleanEmail);
    const otp = generate6DigitOtp(previousEntry?.otp || '');
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    otpStore.set(cleanEmail, {
      otp,
      expiresAt,
      patientName,
      uhid,
      type
    });

    console.log(`[Email OTP] Generated OTP ${otp} for ${cleanEmail} (Type: ${type}, Expires: 10m)`);

    const emailResult = await sendOtpEmail({
      to: cleanEmail,
      otp,
      patientName,
      isRegistered: type === 'registered_patient',
      uhid
    });

    if (!emailResult?.success) {
      otpStore.delete(cleanEmail);
      return res.status(500).json({
        success: false,
        message: 'Failed to send Email OTP via Nodemailer.',
        error: emailResult?.error || 'SMTP delivery failed'
      });
    }

    return res.status(200).json({
      success: true,
      message: `Verification OTP has been sent to ${cleanEmail}`,
      email: cleanEmail,
      expiresInMinutes: 10,
      simulated: Boolean(emailResult?.previewUrl),
      demoOtp: emailResult?.previewUrl ? otp : undefined
    });
  } catch (error) {
    console.error('[sendOtp] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to dispatch Email verification OTP.',
      error: error.message
    });
  }
};

/**
 * POST /api/auth/verify-otp
 * Body: { email, otp, type }
 * Verifies the submitted Email OTP against stored OTP.
 */
export const verifyOtp = async (req, res) => {
  try {
    const rawEmail = req.body.email || '';
    const { otp, type = 'registered_patient' } = req.body;
    const cleanEmail = String(rawEmail).trim().toLowerCase();

    if (!isValidEmail(cleanEmail) || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Valid email address and 6-digit OTP code are required.'
      });
    }

    const cleanOtp = otp.toString().trim();
    const storedData = otpStore.get(cleanEmail);

    if (!storedData) {
      return res.status(400).json({
        success: false,
        message: 'No active OTP found or the OTP has expired. Please request a new OTP.'
      });
    }

    if (Date.now() > storedData.expiresAt) {
      otpStore.delete(cleanEmail);
      return res.status(400).json({
        success: false,
        message: 'Verification OTP has expired. Please request a new OTP.'
      });
    }

    if (storedData.otp !== cleanOtp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code. Please check your email inbox and try again.'
      });
    }

    // OTP is valid! Consume it.
    otpStore.delete(cleanEmail);

    if (type === 'registered_patient') {
      const { existingUser, existingPatient } = await findRegisteredByEmail(cleanEmail);

      const patientProfile = {
        name: existingPatient?.name || existingUser?.name || storedData.patientName,
        email: existingPatient?.email || existingUser?.email || cleanEmail,
        role: 'patient',
        phone: existingPatient?.phone || existingUser?.phone || '',
        uhid:
          existingPatient?.uhid ||
          existingPatient?.patientId ||
          existingUser?.patientId ||
          storedData.uhid ||
          `BSH-${new Date().getFullYear()}-001`,
        gender: existingPatient?.gender || 'Other',
        bloodGroup: existingPatient?.bloodGroup || 'Unknown'
      };

      const token = jwt.sign(
        {
          id: existingUser?._id || existingPatient?._id || `pat-${Date.now()}`,
          phone: patientProfile.phone,
          email: patientProfile.email,
          name: patientProfile.name,
          role: 'patient',
          uhid: patientProfile.uhid
        },
        JWT_SECRET,
        { expiresIn: '14d' }
      );

      return res.status(200).json({
        success: true,
        verified: true,
        message: 'Email OTP verified successfully.',
        token,
        user: patientProfile
      });
    }

    return res.status(200).json({
      success: true,
      verified: true,
      message: 'Email OTP verified successfully.'
    });
  } catch (error) {
    console.error('[verifyOtp] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'OTP verification failed.',
      error: error.message
    });
  }
};
