export const GENDERS = ['male', 'female', 'other'] as const;
export const SORT_FIELDS = ['name', 'rollNumber', 'dob', 'createdAt'] as const;
export const SORT_ORDERS = ['asc', 'desc'] as const;

// For these optional fields, null in an update means "remove the value"
export const CLEARABLE_FIELDS: readonly string[] = ['email', 'gender'];