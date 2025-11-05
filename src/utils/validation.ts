export interface ValidationResult {
  isValid: boolean;
  message?: string;
}

export const validateField = (columnId: string, value: string): ValidationResult => {
  const stringValue = String(value).trim();
  
  switch (columnId) {
    case 'name':
      if (!stringValue) {
        return { isValid: false, message: 'Name is required' };
      }
      if (stringValue.length < 2) {
        return { isValid: false, message: 'Name must be at least 2 characters' };
      }
      return { isValid: true };
    
    case 'email':
      if (!stringValue) {
        return { isValid: false, message: 'Email is required' };
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(stringValue)) {
        return { isValid: false, message: 'Please enter a valid email address' };
      }
      return { isValid: true };
    
    case 'age':
      if (!stringValue) {
        return { isValid: false, message: 'Age is required' };
      }
      const age = Number(stringValue);
      if (isNaN(age) || age <= 0 || age > 150) {
        return { isValid: false, message: 'Age must be a valid number between 1 and 150' };
      }
      return { isValid: true };
    
    case 'role':
      if (!stringValue) {
        return { isValid: false, message: 'Role is required' };
      }
      return { isValid: true };
    
    default:
      return { isValid: true };
  }
};

export const validateRow = (row: any): ValidationResult => {
  const requiredFields = ['name', 'email', 'age', 'role'];
  
  for (const field of requiredFields) {
    const validation = validateField(field, row[field] || '');
    if (!validation.isValid) {
      return validation;
    }
  }
  
  return { isValid: true };
};