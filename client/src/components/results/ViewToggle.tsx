import * as React from 'react';
import { Button } from '@/components/ui/button';
import { LayoutGrid, Rows3 } from 'lucide-react';

interface ViewToggleProps {
  isCompact: boolean;
  onToggle: () => void;
}

export function ViewToggle({ isCompact, onToggle }: ViewToggleProps) {
  return (
    <div className="flex items-center justify-center mb-8">
      <div className="bg-white rounded-xl border border-gray-200 p-1 shadow-lg">
        <div className="flex items-center">
          <Button
            variant={!isCompact ? "default" : "ghost"}
            size="sm"
            onClick={onToggle}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200
              ${!isCompact 
                ? 'bg-gradient-to-r from-purple-600 to-teal-600 text-white shadow-md hover:shadow-lg' 
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
              }
            `}
          >
            <LayoutGrid className="h-4 w-4" />
            <span className="font-medium">Detailed View</span>
          </Button>
          <Button
            variant={isCompact ? "default" : "ghost"}
            size="sm"
            onClick={onToggle}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ml-1
              ${isCompact 
                ? 'bg-gradient-to-r from-purple-600 to-teal-600 text-white shadow-md hover:shadow-lg' 
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
              }
            `}
          >
            <Rows3 className="h-4 w-4" />
            <span className="font-medium">Summary View</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
