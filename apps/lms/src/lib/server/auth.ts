import jwt from 'jsonwebtoken';
import { getCollection } from './db';
import { User, SystemSettings, AdminAuthorizedUser } from './types';
import { ObjectId, WithId } from 'mongodb';

const DEFAULT_SECRET = 'GeonixaLms#SecretKey2026Hari!9908';
const JWT_SECRET = (process.env.AUTH_SECRET || process.env.JWT_SECRET || DEFAULT_SECRET).trim();
const JWT_EXPIRATION = 24 * 60 * 60; // 24 hours in seconds

export interface TokenPayload {
  sub: string;
  email: string;
  id: string;
  role: string;
  roles: string[];
  name?: string;
  sv?: number;
  did?: string;
  dtype?: 'DESKTOP' | 'MOBILE';
  iat?: number;
  exp?: number;
}

const REVOKED_STATUSES = new Set([
  'REVOKED',
  'SUSPENDED',
  'DISABLED',
  'INACTIVE',
  'BLOCKED',
  'BANNED',
]);

export function isUserAccountRevoked(user: Partial<User> | null | undefined): boolean {
  if (!user) return false;
  if ((user as { isRevoked?: boolean }).isRevoked === true) return true;
  const st = String(user.status || '').trim().toUpperCase();
  return REVOKED_STATUSES.has(st);
}

/**
 * Generate a JWT token identical in claims and HS256 signing to Spring Security's JwtUtil.
 */
export function generateToken(user: {
  id?: string;
  email: string;
  role: string;
  name?: string;
  sv?: number;
  did?: string;
  dtype?: 'DESKTOP' | 'MOBILE';
}): string {
  const cleanRole = (user.role || 'STUDENT').toUpperCase().replace(/^ROLE_/, '');
  const roleWithPrefix = `ROLE_${cleanRole}`;

  const payload: Record<string, unknown> = {
    sub: user.email.toLowerCase(),
    email: user.email.toLowerCase(),
    id: user.id || '',
    role: roleWithPrefix,
    roles: [roleWithPrefix],
    name: user.name || '',
    sv: typeof user.sv === 'number' ? user.sv : 0,
  };

  if (user.did) payload.did = user.did;
  if (user.dtype) payload.dtype = user.dtype;

  return jwt.sign(payload, JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: JWT_EXPIRATION,
  });
}

/**
 * Verify and decode an HS256 JWT token.
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] }) as Record<string, unknown>;
    const email = (decoded.sub || decoded.email) as string;
    const rawRole = decoded.role || (Array.isArray(decoded.roles) ? decoded.roles[0] : null) || 'STUDENT';
    const cleanRole = String(rawRole).toUpperCase().replace(/^ROLE_/, '');
    const roleWithPrefix = `ROLE_${cleanRole}`;

    return {
      sub: email,
      email: email,
      id: (decoded.id as string) || '',
      role: roleWithPrefix,
      roles: Array.isArray(decoded.roles) ? (decoded.roles as string[]) : [roleWithPrefix],
      name: (decoded.name as string) || '',
      sv: typeof decoded.sv === 'number' ? decoded.sv : 0,
      did: typeof decoded.did === 'string' ? decoded.did : undefined,
      dtype: decoded.dtype === 'MOBILE' ? 'MOBILE' : decoded.dtype === 'DESKTOP' ? 'DESKTOP' : undefined,
      iat: decoded.iat as number,
      exp: decoded.exp as number,
    };
  } catch {
    return null;
  }
}

/**
 * Extract Bearer token from Authorization header or cookie.
 */
export function extractTokenFromRequest(req: Request): string | null {
  const authHeader = req.headers.get('authorization') || req.headers.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }

  // Also check cookie if present
  const cookieHeader = req.headers.get('cookie');
  if (cookieHeader) {
    const match = cookieHeader.match(/(?:^|;\s*)token=([^;]+)/);
    if (match) return decodeURIComponent(match[1]);
  }

  return null;
}

export interface AuthResult {
  authenticated: boolean;
  user?: User;
  error?: string;
  status?: number;
}

/**
 * Validate token and retrieve the user from MongoDB Atlas.
 * Also checks role authorization if allowedRoles are provided.
 */
export async function authenticateRequest(
  req: Request,
  allowedRoles?: string[]
): Promise<AuthResult> {
  const token = extractTokenFromRequest(req);
  if (!token) {
    return { authenticated: false, error: 'Unauthorized: Missing token', status: 401 };
  }

  const payload = verifyToken(token);
  if (!payload || !payload.email) {
    return { authenticated: false, error: 'Unauthorized: Invalid or expired token', status: 401 };
  }

  // Find user in MongoDB
  const usersCol = await getCollection<User>('users');
  let user: WithId<User> | User | null = await usersCol.findOne({ email: payload.email.toLowerCase() });

  if (!user && payload.id) {
    try {
      user = await usersCol.findOne({ _id: new ObjectId(payload.id) });
    } catch {
      // not valid ObjectId
    }
  }

  if (!user) {
    // If user is from a mock or demo session, synthesize minimal safe object for compatibility
    if (payload.email === 'admin@meet.com' || payload.email === 'admin@rcrd.com') {
      user = {
        _id: new ObjectId(),
        name: payload.name || 'System Administrator',
        email: payload.email,
        role: 'ADMIN',
        status: 'Active',
      };
    } else {
      return { authenticated: false, error: 'Unauthorized: User not found', status: 401 };
    }
  }

  const currentUser = user as User & { _id?: ObjectId | string };

  // Normalize ID
  if (currentUser && !currentUser.id && currentUser._id) {
    currentUser.id = currentUser._id.toString();
  }

  // Check if account has been revoked / suspended / disabled
  if (currentUser && isUserAccountRevoked(currentUser)) {
    return {
      authenticated: false,
      error: 'Forbidden: Account access has been revoked by an administrator.',
      status: 403,
    };
  }

  // Check if session was invalidated by an admin status change or device reset
  const dbSessionVersion = typeof currentUser?.sessionVersion === 'number' ? currentUser.sessionVersion : 0;
  const tokenSessionVersion = typeof payload.sv === 'number' ? payload.sv : 0;
  if (dbSessionVersion > tokenSessionVersion) {
    return {
      authenticated: false,
      error: 'Unauthorized: Session expired or reset by administrator. Please sign in again.',
      status: 401,
    };
  }

  // Enforce student device binding on active sessions when device info is present in token
  const cleanUserRole = (currentUser.role || 'STUDENT').toUpperCase().replace(/^ROLE_/, '');
  if (cleanUserRole === 'STUDENT' && payload.did && payload.dtype) {
    const slotKey = payload.dtype === 'MOBILE' ? 'mobile' : 'desktop';
    const bound = currentUser.boundDevices?.[slotKey];
    if (!bound || bound.deviceId !== payload.did) {
      return {
        authenticated: false,
        error: 'Unauthorized: This device is no longer authorized. Please contact administrator or sign in again.',
        status: 401,
      };
    }
  }

  // Role authorization check
  if (currentUser && allowedRoles && allowedRoles.length > 0) {
    const userRole = (currentUser.role || 'STUDENT').toUpperCase().replace(/^ROLE_/, '');
    const userRoleWithPrefix = `ROLE_${userRole}`;

    const hasRole = allowedRoles.some((role) => {
      const clean = role.toUpperCase().replace(/^ROLE_/, '');
      return clean === userRole || role.toUpperCase() === userRoleWithPrefix;
    });

    if (!hasRole) {
      return {
        authenticated: false,
        error: `Forbidden: Access requires one of [${allowedRoles.join(', ')}]`,
        status: 403,
      };
    }

    // Strict Admin Portal Whitelist Enforcement
    // This whitelist ONLY applies when accessing as an ADMIN / SUPER_ADMIN
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
    if (isAdmin) {
      const emailLower = (currentUser.email || '').toLowerCase().trim();
      const isMasterAdmin = 
        emailLower === 'harikishorereddy9908@gmail.com' ||
        emailLower === 'admin@geonixa.com';

      if (!isMasterAdmin) {
        try {
          const settingsCol = await getCollection<SystemSettings>('system_settings');
          const systemDoc = await settingsCol.findOne({});
          const accessList = systemDoc?.adminPortalAccessList || [];
          const hasDynamicAccess = accessList.some(
            (u: AdminAuthorizedUser) => (u.email || '').toLowerCase().trim() === emailLower
          );
          const isDevDemo = emailLower === 'admin@meet.com' || emailLower === 'admin@rcrd.com' || emailLower === 'geonixa@rcrd.com';

          if (!hasDynamicAccess && !isDevDemo) {
            return {
              authenticated: false,
              error: 'Forbidden: Admin Portal access restricted. Only authorized administrators (harikishorereddy9908@gmail.com, Admin@geonixa.com, or admins granted in Settings) have access.',
              status: 403,
            };
          }
        } catch (e) {
          console.warn('Failed to check admin whitelist:', e);
        }
      }
    }
  }

  return { authenticated: true, user: currentUser as User };
}
