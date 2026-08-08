import jwt, { SignOptions, JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env';

export interface JwtPayloadData {
  userId: number;
  email: string;
  role: string;
}

export const signToken = (payload: JwtPayloadData): string => {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
};

export const verifyToken = (token: string): JwtPayloadData => {
  const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload & JwtPayloadData;
  return {
    userId: decoded.userId,
    email: decoded.email,
    role: decoded.role,
  };
};
