import * as React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      <Select value={language} onValueChange={setLanguage}>
        <SelectTrigger className="w-[80px] h-9 text-sm bg-white border-gray-200 shadow-sm">
          <SelectValue placeholder="EN">
            {language === 'de' ? (
              <div className="flex items-center gap-2">
                <span className="text-lg">🇩🇪</span>
                <span className="text-sm font-medium">DE</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-lg">🇺🇸</span>
                <span className="text-sm font-medium">EN</span>
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="en">
            <div className="flex items-center gap-2">
              <span className="text-lg">🇺🇸</span>
              <span className="text-sm font-medium">EN</span>
            </div>
          </SelectItem>
          <SelectItem value="de">
            <div className="flex items-center gap-2">
              <span className="text-lg">🇩🇪</span>
              <span className="text-sm font-medium">DE</span>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
