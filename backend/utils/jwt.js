import jwt from 'jsonwebtoken';

const getSecret = () => process.env.JWT_SECRET || 'portify_dev_secret_key_change_in_prod';

export const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    getSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

export const verifyToken = (token) => {
  return jwt.verify(token, getSecret());
};
