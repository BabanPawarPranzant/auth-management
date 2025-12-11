import * as UserService from '../src/services/userService.js';
import * as UserModel from '../src/models/userModel.js';

async function run() {
  console.log('Running resetPasswordService checks...');

  // Mock implementations
  UserModel.resetPasswordByEmail = async (email, otp, newPassword) => {
    if (email === 'missing@example.com') throw new Error('function reset_password_with_email_otp does not exist');
    if (otp !== '123456') return { rows: [] };
    return { rows: [{ success: true, message: 'Password reset successfully (email)'}] };
  };

  UserModel.findUserIdByEmail = async (email) => {
    if (email === 'notfound@example.com') return null;
    return { userId: 42 };
  };

  UserModel.resetPassword = async (id, otp, newPassword) => {
    if (otp !== '123456') return { rows: [] };
    return { rows: [{ success: true, message: `Password reset for id ${id}` }] };
  };

  const cases = [
    { identifier: 'user@example.com', otp: '123456', newPassword: 'abc' },
    { identifier: 'user@example.com', otp: ' 123456 ', newPassword: 'abc' },
    { identifier: 'user@example.com', otp: '999999', newPassword: 'abc' },
    { identifier: 'missing@example.com', otp: '123456', newPassword: 'abc' },
    { identifier: 42, otp: '123456', newPassword: 'abc' },
    { identifier: 42, otp: 123456, newPassword: 'abc' },
    { identifier: 42, otp: '999999', newPassword: 'abc' },
  ];

  for (const c of cases) {
    try {
      const res = await UserService.resetPasswordService(c.identifier, c.otp, c.newPassword);
      console.log('Case', c, '=>', res);
    } catch (err) {
      console.error('Case', c, '=> ERROR', err.message);
    }
  }
}

run().catch(err=>{ console.error(err); process.exit(1); });
