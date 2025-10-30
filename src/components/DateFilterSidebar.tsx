import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Calendar, Filter, X, Clock, CalendarDays } from 'lucide-react';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

interface DateFilterSidebarProps {
  onDateRangeChange: (startDate: Date | null, endDate: Date | null) => void;
  className?: string;
}

const DateFilterSidebar: React.FC<DateFilterSidebarProps> = ({ 
  onDateRangeChange, 
  className = '' 
}) => {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<string>('');

  const quickFilters = [
    { label: 'Last 24 hours', days: 1, value: '24h' },
    { label: 'Last 3 days', days: 3, value: '3d' },
    { label: 'Last week', days: 7, value: '1w' },
    { label: 'Last month', days: 30, value: '1m' },
    { label: 'Last 3 months', days: 90, value: '3m' },
    { label: 'Last 6 months', days: 180, value: '6m' },
  ];

  const handleQuickFilter = (filter: typeof quickFilters[0]) => {
    const end = new Date();
    const start = subDays(end, filter.days);
    
    setStartDate(format(start, 'yyyy-MM-dd'));
    setEndDate(format(end, 'yyyy-MM-dd'));
    setActiveFilter(filter.value);
    
    onDateRangeChange(start, end);
  };

  const handleCustomDateChange = () => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      // Set end time to end of day for better filtering
      end.setHours(23, 59, 59, 999);
      
      setActiveFilter('custom');
      onDateRangeChange(start, end);
    }
  };

  const clearFilters = () => {
    setStartDate('');
    setEndDate('');
    setActiveFilter('');
    onDateRangeChange(null, null);
  };

  const formatDisplayDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'MMM dd, yyyy');
    } catch {
      return dateString;
    }
  };

  return (
    <Card className={`w-80 bg-gray-900/50 border-gray-700/50 ${className}`}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold text-gray-100">
          <Filter className="h-5 w-5 text-green-400" />
          Filter by Posted Date
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Quick Filters */}
        <div className="space-y-3">
          <Label className="text-sm font-medium text-gray-300 flex items-center gap-2">
            <Clock className="h-4 w-4 text-green-400" />
            Quick Filters
          </Label>
          <div className="grid grid-cols-2 gap-2">
            {quickFilters.map((filter) => (
              <Button
                key={filter.value}
                variant={activeFilter === filter.value ? "default" : "outline"}
                size="sm"
                className={`text-xs h-8 ${
                  activeFilter === filter.value 
                    ? 'bg-green-600 hover:bg-green-700 text-white' 
                    : 'bg-gray-800/60 text-gray-300 border-gray-600 hover:bg-gray-700/60 hover:border-green-500/50'
                }`}
                onClick={() => handleQuickFilter(filter)}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Custom Date Range */}
        <div className="space-y-3">
          <Label className="text-sm font-medium text-gray-300 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-green-400" />
            Custom Date Range
          </Label>
          <div className="space-y-3">
            <div>
              <Label htmlFor="start-date" className="text-xs text-gray-400">
                Start Date
              </Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-gray-800/60 border-gray-600 text-gray-100 placeholder:text-gray-500 focus:border-green-500 focus:ring-green-500/20"
                placeholder="Select start date"
              />
            </div>
            <div>
              <Label htmlFor="end-date" className="text-xs text-gray-400">
                End Date
              </Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-gray-800/60 border-gray-600 text-gray-100 placeholder:text-gray-500 focus:border-green-500 focus:ring-green-500/20"
                placeholder="Select end date"
                min={startDate}
              />
            </div>
            <Button
              onClick={handleCustomDateChange}
              disabled={!startDate || !endDate}
              className="w-full bg-green-600 hover:bg-green-700 text-white disabled:bg-gray-600 disabled:text-gray-400"
              size="sm"
            >
              Apply Custom Filter
            </Button>
          </div>
        </div>

        {/* Active Filter Display */}
        {activeFilter && (
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-300">
              Active Filter
            </Label>
            <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
              <Badge className="bg-green-600/20 text-green-400 border-green-500/30">
                {activeFilter === 'custom' ? 'Custom Range' : activeFilter}
              </Badge>
              {activeFilter === 'custom' && startDate && endDate && (
                <span className="text-sm text-gray-300">
                  {formatDisplayDate(startDate)} - {formatDisplayDate(endDate)}
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="ml-auto h-6 w-6 p-0 text-gray-400 hover:text-red-400 hover:bg-red-500/10"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}

        {/* Clear All Button */}
        {activeFilter && (
          <Button
            onClick={clearFilters}
            variant="outline"
            className="w-full border-gray-600 text-gray-300 hover:bg-gray-700/60 hover:border-red-500/50 hover:text-red-400"
            size="sm"
          >
            Clear All Filters
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default DateFilterSidebar;
