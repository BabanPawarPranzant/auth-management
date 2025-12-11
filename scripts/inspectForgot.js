import * as UserModel from '../src/models/userModel.js';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  try {
    const res = await UserModel.forgotPassword('test.user@example.com');
    console.log('DB forgotPassword result:', JSON.stringify(res?.rows?.[0] || res, null, 2));
  } catch (err) {
    console.error('Error calling forgotPassword:', err);
  }
}

run();
