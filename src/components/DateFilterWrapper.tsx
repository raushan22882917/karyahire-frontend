import React, { useState, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Filter, X, Calendar } from 'lucide-react';
import DateFilterSidebar from './DateFilterSidebar';
import useDateFilter, { DateRange } from '@/hooks/useDateFilter';

interface DateFilterWrapperProps<T> {
  items: T[];
  children: (filteredItems: T[]) => ReactNode;
  className?: string;
  showFilterButton?: boolean;
  filterButtonText?: string;
  showStats?: boolean;
}

function DateFilterWrapper<T extends { posted_date?: string }>({
  items,
  children,
  className = '',
  showFilterButton = true,
  filterButtonText = 'Filter by Date',
  showStats = true
}: DateFilterWrapperProps<T>) {
  const [showSidebar, setShowSidebar] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: null,
    endDate: null
  });

  const { filteredItems, getFilterStats, getDateRangeLabel } = useDateFilter(items, dateRange);
  const stats = getFilterStats();

  const handleDateRangeChange = (startDate: Date | null, endDate: Date | null) => {
    setDateRange({ startDate, endDate });
  };

  const clearFilters = () => {
    setDateRange({ startDate: null, endDate: null });
  };

  return (
    <div className={`relative ${className}`}>
      {/* Filter Button and Stats Bar */}
      {(showFilterButton || showStats) && (
        <div className="flex items-center justify-between mb-6 p-4 bg-gray-900/30 rounded-lg border border-gray-700/50">
          <div className="flex items-center gap-4">
            {showFilterButton && (
              <Button
                onClick={() => setShowSidebar(!showSidebar)}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700/60 hover:border-green-500/50"
              >
                <Filter className="h-4 w-4 mr-2" />
                {filterButtonText}
                {stats.hasActiveFilter && (
                  <Badge className="ml-2 bg-green-600 text-white text-xs">
                    Active
                  </Badge>
                )}
              </Button>
            )}
            
            {showStats && (
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-gray-800/60 text-gray-300 border-gray-600">
                    Total: {stats.total}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-600/20 text-green-400 border-green-500/30">
                    Showing: {stats.filtered}
                  </Badge>
                </div>
                {stats.hasActiveFilter && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-blue-600/20 text-blue-400 border-blue-500/30">
                      <Calendar className="h-3 w-3 mr-1" />
                      {getDateRangeLabel()}
                    </Badge>
                  </div>
                )}
                {stats.filteredOut > 0 && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-gray-600/20 text-gray-400 border-gray-500/30">
                      Filtered out: {stats.filteredOut}
                    </Badge>
                  </div>
                )}
              </div>
            )}
          </div>

          {stats.hasActiveFilter && (
            <Button
              onClick={clearFilters}
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-red-400 hover:bg-red-500/10"
            >
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      )}

      {/* Main Content with Sidebar */}
      <div className="flex gap-6">
        {/* Date Filter Sidebar */}
        {showSidebar && (
          <div className="flex-shrink-0">
            <DateFilterSidebar onDateRangeChange={handleDateRangeChange} />
          </div>
        )}

        {/* Content Area */}
        <div className={`flex-1 ${showSidebar ? '' : 'w-full'}`}>
          {children(filteredItems)}
        </div>
      </div>

      {/* Mobile Overlay for Sidebar */}
      {showSidebar && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setShowSidebar(false)} />
      )}
    </div>
  );
}

export default DateFilterWrapper;
