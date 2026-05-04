export function validatePhone(phone: string): string {
  if (!phone) return '手机号不能为空';
  if (!/^\d{11}$/.test(phone)) return '手机号格式不正确';
  return '';
}

export function validatePassword(password: string): string {
  if (!password) return '密码不能为空';
  if (password.length < 6) return '密码至少6个字符';
  return '';
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateRequired(data: any, fields: string[]): string[] {
  const errors: string[] = [];

  fields.forEach((field) => {
    const value = data[field];
    if (!value || (typeof value === 'string' && !value.trim())) {
      errors.push(`${field} 不能为空`);
    }
  });

  return errors;
}

interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean;
  message?: string;
}

interface ValidationRules {
  [field: string]: ValidationRule | ValidationRule[];
}

export function validateForm(data: any, rules: ValidationRules): Record<string, string> {
  const errors: Record<string, string> = {};

  Object.entries(rules).forEach(([field, rule]) => {
    const value = data[field];
    const ruleArray = Array.isArray(rule) ? rule : [rule];

    for (const r of ruleArray) {
      if (r.required && (!value || (typeof value === 'string' && !value.trim()))) {
        errors[field] = r.message || `${field} 不能为空`;
        break;
      }

      if (value) {
        if (r.minLength && value.length < r.minLength) {
          errors[field] = r.message || `${field} 最少 ${r.minLength} 个字符`;
          break;
        }

        if (r.maxLength && value.length > r.maxLength) {
          errors[field] = r.message || `${field} 最多 ${r.maxLength} 个字符`;
          break;
        }

        if (r.pattern && !r.pattern.test(value)) {
          errors[field] = r.message || `${field} 格式不正确`;
          break;
        }

        if (r.custom && !r.custom(value)) {
          errors[field] = r.message || `${field} 验证失败`;
          break;
        }
      }
    }
  });

  return errors;
}
