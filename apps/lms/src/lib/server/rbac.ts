import { NextResponse } from 'next/server';
import { getCollection } from './db';
import { RbacPermissionRule, SystemSettings, User } from './types';

export interface CanonicalRbacPermission extends RbacPermissionRule {
  description: string;
  category: string;
}

export const CANONICAL_RBAC_PERMISSIONS: CanonicalRbacPermission[] = [
  {
    id: 'p1',
    perm: 'Manage platform settings & security',
    description: 'Configure system parameters, RBAC matrix, and admin portal access',
    category: 'System Administration',
    admin: true,
    mentor: false,
    student: false,
  },
  {
    id: 'p2',
    perm: 'Approve user KYC & grant mentor access',
    description: 'Review instructor credentials, approve KYC, and send mentor invitations',
    category: 'User Governance',
    admin: true,
    mentor: false,
    student: false,
  },
  {
    id: 'p3',
    perm: 'Upload video media to Google Drive',
    description: 'Publish class recordings and manage video media assets',
    category: 'Media & Storage',
    admin: true,
    mentor: true,
    student: false,
  },
  {
    id: 'p4',
    perm: 'Publish new courses & curriculum updates',
    description: 'Create course syllabi, assign modules, and push live curriculum',
    category: 'Course Operations',
    admin: true,
    mentor: false,
    student: false,
  },
  {
    id: 'p5',
    perm: 'Create & grade batch exams / assignments',
    description: 'Design question papers, assess submissions, and publish marks',
    category: 'Examinations',
    admin: true,
    mentor: true,
    student: false,
  },
  {
    id: 'p6',
    perm: 'Publish monthly learner progress reports',
    description: 'Generate performance scorecards and publish monthly progress metrics',
    category: 'Analytics & Reporting',
    admin: true,
    mentor: true,
    student: false,
  },
  {
    id: 'p7',
    perm: 'Resolve support & grievance tickets',
    description: 'Respond to student inquiries and resolve technical tickets',
    category: 'Support Helpdesk',
    admin: true,
    mentor: true,
    student: false,
  },
  {
    id: 'p8',
    perm: 'Access assigned courses & watch video lectures',
    description: 'Access admin-assigned course materials, video streams, and class notes',
    category: 'Learner Portal',
    admin: true,
    mentor: true,
    student: true,
  },
  {
    id: 'p9',
    perm: 'Submit project deliverables & quizzes',
    description: 'Submit assignments, project deliverables, and exam responses',
    category: 'Learner Portal',
    admin: true,
    mentor: false,
    student: true,
  },
];

const MASTER_ADMIN_EMAILS = new Set([
  'harikishorereddy9908@gmail.com',
  'admin@geonixa.com',
  'admin@meet.com',
  'admin@rcrd.com',
  'geonixa@rcrd.com',
]);

/**
 * Normalize stored RBAC matrix against canonical permissions.
 * Strips obsolete rows (e.g. legacy Spin & Win grants) and guarantees valid boolean flags.
 */
export function sanitizeRbacMatrix(rawMatrix?: unknown): CanonicalRbacPermission[] {
  const byId = new Map<string, Partial<RbacPermissionRule>>();
  if (Array.isArray(rawMatrix)) {
    for (const item of rawMatrix) {
      if (item && typeof item === 'object' && 'id' in item) {
        const rule = item as Partial<RbacPermissionRule>;
        if (typeof rule.id === 'string') {
          byId.set(rule.id, rule);
        }
      }
    }
  }

  return CANONICAL_RBAC_PERMISSIONS.map((canonical) => {
    const saved = byId.get(canonical.id);
    return {
      ...canonical,
      admin: canonical.id === 'p1' ? true : (typeof saved?.admin === 'boolean' ? saved.admin : canonical.admin),
      mentor: typeof saved?.mentor === 'boolean' ? saved.mentor : canonical.mentor,
      student: typeof saved?.student === 'boolean' ? saved.student : canonical.student,
    };
  });
}

export function resolveRoleColumn(role?: string): 'admin' | 'mentor' | 'student' {
  const upper = String(role || 'STUDENT').toUpperCase().replace(/^ROLE_/, '');
  if (upper === 'SUPER_ADMIN' || upper === 'ADMIN') return 'admin';
  if (upper === 'MENTOR') return 'mentor';
  return 'student';
}

export async function getLiveSystemSettings(): Promise<SystemSettings | null> {
  const settingsCol = await getCollection<SystemSettings>('system_settings');
  return settingsCol.findOne({});
}

export async function hasRbacPermission(user: Pick<User, 'role' | 'email'>, permId: string): Promise<boolean> {
  const emailLower = (user.email || '').toLowerCase().trim();
  const roleUpper = String(user.role || '').toUpperCase().replace(/^ROLE_/, '');

  // Root master / Super Admin always retains platform administration access
  if (permId === 'p1' && (MASTER_ADMIN_EMAILS.has(emailLower) || roleUpper === 'SUPER_ADMIN')) {
    return true;
  }

  const doc = await getLiveSystemSettings().catch(() => null);
  const matrix = sanitizeRbacMatrix(doc?.rbacMatrix);
  const rule = matrix.find((r) => r.id === permId);
  if (!rule) return true;

  const col = resolveRoleColumn(user.role);
  return Boolean(rule[col]);
}

export async function enforceRbacPermission(
  user: Pick<User, 'role' | 'email'>,
  permId: string
): Promise<NextResponse | null> {
  const allowed = await hasRbacPermission(user, permId);
  if (allowed) return null;

  const rule = CANONICAL_RBAC_PERMISSIONS.find((r) => r.id === permId);
  return NextResponse.json(
    {
      error: `Access denied by Admin RBAC policy: "${rule?.perm || permId}" is disabled for your role (${resolveRoleColumn(user.role).toUpperCase()}).`,
      permissionId: permId,
    },
    { status: 403 }
  );
}
