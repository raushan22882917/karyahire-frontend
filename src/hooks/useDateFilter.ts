import { useMemo } from 'react';
import { parseISO, isValid, isAfter, isBefore, startOfDay, endOfDay } from 'date-fns';

export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

export const useDateFilter = <T extends { posted_date?: string }>(
  items: T[],
  dateRange: DateRange
) => {
  const filteredItems = useMemo(() => {
    if (!dateRange.startDate || !dateRange.endDate) {
      return items;
    }

    return items.filter((item) => {
      if (!item.posted_date) return false;
      
      try {
        const postedDate = parseISO(item.posted_date);
        if (!isValid(postedDate)) return false;
        
        // Check if posted date is within the range
        const start = startOfDay(dateRange.startDate);
        const end = endOfDay(dateRange.endDate);
        
        return isAfter(postedDate, start) && isBefore(postedDate, end);
      } catch {
        return false;
      }
    });
  }, [items, dateRange]);

  const getFilterStats = () => {
    const totalItems = items.length;
    const filteredCount = filteredItems.length;
    const filteredOut = totalItems - filteredCount;
    
    return {
      total: totalItems,
      filtered: filteredCount,
      filteredOut,
      hasActiveFilter: dateRange.startDate !== null && dateRange.endDate !== null
    };
  };

  const getDateRangeLabel = () => {
    if (!dateRange.startDate || !dateRange.endDate) {
      return 'All time';
    }
    
    const start = dateRange.startDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
    const end = dateRange.endDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
    
    return `${start} - ${end}`;
  };

  return {
    filteredItems,
    getFilterStats,
    getDateRangeLabel,
    dateRange
  };
};

export default useDateFilter;
