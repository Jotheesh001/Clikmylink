import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';

interface AdminJwtPayload {
  id: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export function verifyAdminJwt(request: NextRequest): AdminJwtPayload | null {
  const token = request.cookies.get('admin-token')?.value;

  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, process.env.ADMIN_JWT_SECRET!) as AdminJwtPayload;
    return decoded;
  } catch (error) {
    console.error("JWT verification failed:", error);
    return null;
  }
} 