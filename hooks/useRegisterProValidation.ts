
import { validatePassword } from '@/utils/passwordValidation';
import { validateEmail, validatePhoneNumber } from '@/utils/inputSanitization';

interface FormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  brandName: string;
  brandType: string;
  brandDescription: string;
}

export const useRegisterProValidation = () => {
  const validateStep = (step: number, formData: FormData) => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!validateEmail(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
      if (!formData.phoneNumber.trim()) {
        newErrors.phoneNumber = 'Phone number is required';
      } else if (!validatePhoneNumber(formData.phoneNumber)) {
        newErrors.phoneNumber = 'Please enter a valid phone number';
      }
      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else {
        const passwordValidation = validatePassword(formData.password);
        if (!passwordValidation.isValid) {
          newErrors.password = passwordValidation.errors[0];
        }
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    } else if (step === 2) {
      if (!formData.brandName.trim()) newErrors.brandName = 'Brand name is required';
      if (!formData.brandType) newErrors.brandType = 'Brand type is required';
      if (!formData.brandDescription.trim()) newErrors.brandDescription = 'Brand description is required';
    }

    return newErrors;
  };

  return { validateStep };
};
