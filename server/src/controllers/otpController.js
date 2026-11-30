import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Patient from '../models/Patient.js';
import { isMongoConnected } from '../config/db.js';
import { usersData, patientsData } from '../data/seedData.js';
import { sendOtpSms, normalizeIndianMobile } from '../services/smsService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'brahm_shakti_hospital_jwt_secret_key_2026_secured';

// In-memory OTP storage with TTL for high reliability
// Map: clean10Phone -> { otp, expiresAt, patientName, uhid, type }
const otpStore = new Map();

// Helper to generate 6-digit numerical OTP
const generate6DigitOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const findRegisteredByPhone = async (clean10) => {
  let existingUser = null;
  let existingPatient = null;

  if (isMongoConnected) {
    const phoneRegex = new RegExp(`${clean10}$`);
    existingUser = await User.findOne({ phone: phoneRegex });
    existingPatient = await Patient.findOne({ phone: phoneRegex });
  }

  if (!existingUser) {
    existingUser = usersData.find((u) => u.phone && normalizeIndianMobile(u.phone) === clean10);
  }
  if (!existingPatient) {
    existingPatient = patientsData.find((p) => p.phone && normalizeIndianMobile(p.phone) === clean10);
  }

  return { existingUser, existingPatient };
};

/**
 * POST /api/auth/send-otp
 * Body: { phone, type: 'registered_patient' | 'new_patient', name? }
 *
 * Dispatches a 6-digit SMS OTP via Ping4SMS (site.ping4sms.com).
 */
export const sendOtp = async (req, res) => {
  try {
    const rawPhone = req.body.phone || req.body.mobile || '';
    const type = req.body.type || 'registered_patient';
    const clean10 = normalizeIndianMobile(rawPhone);

    if (clean10.length !== 10) {
      return res.status(400).json({
        success: false,
        message: 'A valid 10-digit mobile number is required.'
      });
    }

    let patientName = 'Valued Patient';
    let uhid = '';

    if (type === 'registered_patient') {
      const { existingUser, existingPatient } = await findRegisteredByPhone(clean10);

      if (!existingUser && !existingPatient) {
        return res.status(404).json({
          success: false,
          userNotFound: true,
          message:
            'No registered patient account found with this mobile number. Please register as a new patient.'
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

    const otp = generate6DigitOtp();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    otpStore.set(clean10, {
      otp,
      expiresAt,
      patientName,
      uhid,
      type
    });

    console.log(`[SMS OTP] Generated OTP ${otp} for +91${clean10} (Type: ${type}, Expires: 10m)`);

    const smsResult = await sendOtpSms({
      to: clean10,
      otp,
      patientName
    });

    return res.status(200).json({
      success: true,
      message: `Verification OTP has been sent via SMS to +91 ${clean10}`,
      phone: clean10,
      expiresInMinutes: 10,
      simulated: smsResult.simulated,
      // Provided in non-production or when Ping4SMS credentials are not yet configured
      demoOtp: process.env.NODE_ENV !== 'production' || smsResult.simulated ? otp : undefined
    });
  } catch (error) {
    console.error('[sendOtp] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to dispatch SMS verification OTP.',
      error: error.message
    });
  }
};

/**
 * POST /api/auth/verify-otp
 * Body: { phone, otp, type }
 * Verifies the submitted SMS OTP against stored OTP.
 * For registered patients, establishes a session token and returns the user profile.
 */
export const verifyOtp = async (req, res) => {
  try {
    const rawPhone = req.body.phone || req.body.mobile || '';
    const { otp, type = 'registered_patient' } = req.body;
    const clean10 = normalizeIndianMobile(rawPhone);

    if (clean10.length !== 10 || !otp) {
      return res.status(400).json({
        success: false,
        message: '10-digit mobile number and 6-digit OTP code are required.'
      });
    }

    const cleanOtp = otp.toString().trim();
    const storedData = otpStore.get(clean10);

    if (!storedData) {
      return res.status(400).json({
        success: false,
        message: 'No active OTP found or the OTP has expired. Please request a new OTP.'
      });
    }

    if (Date.now() > storedData.expiresAt) {
      otpStore.delete(clean10);
      return res.status(400).json({
        success: false,
        message: 'Verification OTP has expired. Please request a new OTP.'
      });
    }

    if (storedData.otp !== cleanOtp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code. Please check your SMS and try again.'
      });
    }

    // OTP is valid! Consume it.
    otpStore.delete(clean10);

    if (type === 'registered_patient') {
      const { existingUser, existingPatient } = await findRegisteredByPhone(clean10);

      const patientProfile = {
        name: existingPatient?.name || existingUser?.name || storedData.patientName,
        email: existingPatient?.email || existingUser?.email || '',
        role: 'patient',
        phone: existingPatient?.phone || existingUser?.phone || `+91-${clean10}`,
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
        message: 'Mobile OTP verified successfully.',
        token,
        user: patientProfile
      });
    }

    return res.status(200).json({
      success: true,
      verified: true,
      message: 'Mobile OTP verified successfully.'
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
