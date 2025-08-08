import * as React from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center bg-white rounded-lg border border-gray-200 p-1 shadow-sm">
      <Button
        variant={language === 'en' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => setLanguage('en')}
        className={`
          px-3 py-1.5 text-xs font-medium rounded transition-all duration-200
          ${language === 'en'
            ? 'bg-gray-900 text-white shadow-sm'
            : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
          }
        `}
      >
        EN
      </Button>
      <Button
        variant={language === 'de' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => setLanguage('de')}
        className={`
          px-3 py-1.5 text-xs font-medium rounded transition-all duration-200 ml-1
          ${language === 'de'
            ? 'bg-gray-900 text-white shadow-sm'
            : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
          }
        `}
      >
        DE
      </Button>
    </div>
  );
}
