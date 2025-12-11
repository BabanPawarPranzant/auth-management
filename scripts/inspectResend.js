import * as UserModel from '../src/models/userModel.js';
import dotenv from 'dotenv';
dotenv.config();

async function run(email) {
  try {
    const res = await UserModel.resendEmailOtp(email);
    console.log('DB resendEmailOtp result:', JSON.stringify(res?.rows?.[0] || res, null, 2));
  } catch (err) {
    console.error('Error calling resendEmailOtp:', err?.message || err);
  }
}

const email = process.argv[2] || 'amitkolhe123@gmail.com';
run(email);
