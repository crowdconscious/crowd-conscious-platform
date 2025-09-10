import React from 'react';
import { useI18n } from '@/contexts/I18nContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Languages } from 'lucide-react';

interface LanguageSwitcherProps {
  compact?: boolean;
  showIcon?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ 
  compact = false, 
  showIcon = true 
}) => {
  const { language, setLanguage, availableLanguages } = useI18n();

  return (
    <div className="flex items-center gap-2">
      {showIcon && <Languages className="h-4 w-4" />}
      <Select value={language} onValueChange={setLanguage}>
        <SelectTrigger className={compact ? "w-auto" : "w-32"}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {availableLanguages.map(lang => (
            <SelectItem key={lang.code} value={lang.code}>
              {compact ? lang.code.toUpperCase() : lang.nativeName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default LanguageSwitcher;