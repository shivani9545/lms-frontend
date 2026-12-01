export const ROLES = {
  ADMIN: "admin",
  FACULTY: "faculty",
  STUDENT: "student",
};

export const PERMISSIONS = {
  VIEW_COURSES: "view_courses",
  MANAGE_COURSES: "manage_courses",
  VIEW_STUDENTS: "view_students",
  MANAGE_STUDENTS: "manage_students",
  MANAGE_FACULTY: "manage_faculty",
};

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export const FACULTY_PERMISSION_OPTIONS = [
  {
    key: PERMISSIONS.MANAGE_COURSES,
    label: "Manage Courses",
    description: "View all courses, create/edit/delete courses, and manage enrollments",
  },
  {
    key: PERMISSIONS.VIEW_STUDENTS,
    label: "View Students",
    description: "View student directory and student details",
  },
  {
    key: PERMISSIONS.MANAGE_STUDENTS,
    label: "Manage Students",
    description: "Create, edit, and delete student records (includes viewing students)",
  },
  {
    key: PERMISSIONS.MANAGE_FACULTY,
    label: "Manage Faculty",
    description: "View, create, edit, approve, and delete faculty accounts",
  },
];

export const getEffectivePermissions = (user) => {
  if (!user || !user.role) return [];

  if (user.role === ROLES.ADMIN) {
    return [...ALL_PERMISSIONS];
  }

  if (Array.isArray(user.effectivePermissions)) {
    return user.effectivePermissions;
  }

  const base = [PERMISSIONS.VIEW_COURSES];
  if (user.role !== ROLES.FACULTY) {
    return base;
  }

  const extra = Array.isArray(user.permissions)
    ? user.permissions.filter((perm) => ALL_PERMISSIONS.includes(perm))
    : [];

  const merged = new Set([...base, ...extra]);
  if (merged.has(PERMISSIONS.MANAGE_STUDENTS)) {
    merged.add(PERMISSIONS.VIEW_STUDENTS);
  }
  return Array.from(merged);
};

export const hasPermission = (user, permission) => {
  if (!user) return false;
  if (user.role === ROLES.ADMIN) return true;
  return getEffectivePermissions(user).includes(permission);
};

export const hasAnyPermission = (user, permissions = []) => {
  if (!user) return false;
  if (user.role === ROLES.ADMIN) return true;
  const effective = getEffectivePermissions(user);
  return permissions.some((perm) => effective.includes(perm));
};

export const hasAllPermissions = (user, permissions = []) => {
  if (!user) return false;
  if (user.role === ROLES.ADMIN) return true;
  const effective = getEffectivePermissions(user);
  return permissions.every((perm) => effective.includes(perm));
};
