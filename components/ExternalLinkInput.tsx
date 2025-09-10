
import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, AlertCircle } from 'lucide-react';
import { isValidUrl, formatUrl } from '@/utils/urlValidation';

interface ExternalLinkInputProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}

const ExternalLinkInput: React.FC<ExternalLinkInputProps> = ({
  value,
  onChange,
  label = 'External Link',
  placeholder = 'https://example.com',
  disabled = false
}) => {
  const [isValid, setIsValid] = useState(true);
  const [showValidation, setShowValidation] = useState(false);

  useEffect(() => {
    if (value.trim()) {
      const valid = isValidUrl(value);
      setIsValid(valid);
      setShowValidation(true);
    } else {
      setShowValidation(false);
      setIsValid(true);
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
  };

  const handleBlur = () => {
    if (value.trim() && isValid) {
      const formatted = formatUrl(value);
      if (formatted !== value) {
        onChange(formatted);
      }
    }
  };

  // External links are now available to everyone (tier system removed)

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
        <ExternalLink size={14} />
        {label} (Optional)
      </Label>
      <Input
        type="url"
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        className={`${!isValid && showValidation ? 'border-red-500' : ''}`}
      />
      {showValidation && !isValid && (
        <div className="flex items-center gap-1 text-red-600 text-xs">
          <AlertCircle size={12} />
          Please enter a valid URL (e.g., https://example.com)
        </div>
      )}
      <p className="text-xs text-gray-500">
        Add an external link to direct users to registration pages, forms, or additional resources.
      </p>
    </div>
  );
};

export default ExternalLinkInput;
