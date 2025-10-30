import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, FileText, Users, Target, CalendarDays, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface JobSchedulerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobId: string;
  jobTitle: string;
}

interface JobSchedule {
  id: string;
  scheduled_date: string;
  scheduled_time: string;
  schedule_type: string;
  notes: string;
  created_at: string;
}

interface ScheduleData {
  scheduled_date: string;
  scheduled_time: string;
  schedule_type: string;
  notes: string;
}

const scheduleTypes = [
  { value: 'interview', label: 'Interview', icon: Users },
  { value: 'assessment', label: 'Assessment', icon: FileText },
  { value: 'ai_analysis', label: 'AI Analysis', icon: Target },
  { value: 'applicant_review', label: 'Applicant Review', icon: Users },
  { value: 'meeting', label: 'Meeting', icon: Calendar },
  { value: 'deadline', label: 'Deadline', icon: CalendarDays }
];

export const JobSchedulerDialog = ({ open, onOpenChange, jobId, jobTitle }: JobSchedulerDialogProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [schedules, setSchedules] = useState<JobSchedule[]>([]);
  const [fetchingSchedules, setFetchingSchedules] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [scheduleToDelete, setScheduleToDelete] = useState<string | null>(null);
  const [scheduleData, setScheduleData] = useState<ScheduleData>({
    scheduled_date: '',
    scheduled_time: '',
    schedule_type: 'interview',
    notes: ''
  });

  // Reset form and fetch schedules when dialog opens
  useEffect(() => {
    if (open) {
      setScheduleData({
        scheduled_date: '',
        scheduled_time: '',
        schedule_type: 'interview',
        notes: ''
      });
      if (jobId && jobId !== 'temp-job-id') {
        fetchSchedules();
      }
    }
  }, [open, jobId]);

  const fetchSchedules = async () => {
    if (jobId === 'temp-job-id') return;
    
    setFetchingSchedules(true);
    try {
      const { data, error } = await supabase
        .from('job_schedules')
        .select('*')
        .eq('job_id', jobId)
        .order('scheduled_date', { ascending: true });

      if (error) throw error;
      setSchedules(data || []);
    } catch (error) {
      console.error('Error fetching schedules:', error);
    } finally {
      setFetchingSchedules(false);
    }
  };

  const handleInputChange = (field: keyof ScheduleData, value: string) => {
    setScheduleData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!scheduleData.scheduled_date || !scheduleData.scheduled_time) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Combine date and time into a single datetime
      const scheduledDateTime = `${scheduleData.scheduled_date}T${scheduleData.scheduled_time}`;
      
      const { error } = await supabase
        .from('job_schedules')
        .insert({
          job_id: jobId,
          scheduled_date: scheduleData.scheduled_date,
          scheduled_time: scheduleData.scheduled_time,
          schedule_type: scheduleData.schedule_type,
          notes: scheduleData.notes || null
        });

      if (error) {
        throw error;
      }

      toast({
        title: "Schedule Created Successfully!",
        description: `Your ${scheduleData.schedule_type} has been scheduled.`,
      });

      // Refresh schedules if this is an existing job
      if (jobId !== 'temp-job-id') {
        fetchSchedules();
      }

      onOpenChange(false);
    } catch (error: any) {
      console.error('Error creating schedule:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create schedule. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    setScheduleToDelete(scheduleId);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteSchedule = async () => {
    if (!scheduleToDelete) return;
    
    try {
      const { error } = await supabase
        .from('job_schedules')
        .delete()
        .eq('id', scheduleToDelete);

      if (error) throw error;

      toast({
        title: "Schedule Deleted",
        description: "The schedule has been removed successfully.",
      });

      fetchSchedules();
    } catch (error: any) {
      console.error('Error deleting schedule:', error);
      toast({
        title: "Error",
        description: "Failed to delete schedule. Please try again.",
        variant: "destructive"
      });
    } finally {
      setDeleteConfirmOpen(false);
      setScheduleToDelete(null);
    }
  };

  const getScheduleTypeIcon = (type: string) => {
    const scheduleType = scheduleTypes.find(st => st.value === type);
    return scheduleType ? scheduleType.icon : Calendar;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border border-orange-500/30 bg-black text-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
            <Calendar className="h-5 w-5 text-orange-400" />
            Schedule Job Event
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label className="text-orange-200 text-sm font-medium">Job</Label>
            <div className="p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
              <p className="text-white font-medium">{jobTitle}</p>
            </div>
          </div>

          {jobId === 'temp-job-id' && (
            <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <p className="text-yellow-200 text-sm">
                💡 Save the job first to create schedules. This will be available after posting the job.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="scheduled_date" className="text-orange-200 text-sm font-medium">
                Date <span className="text-orange-400">*</span>
              </Label>
                          <Input
              id="scheduled_date"
              type="date"
              value={scheduleData.scheduled_date}
              onChange={(e) => handleInputChange('scheduled_date', e.target.value)}
              required
              disabled={jobId === 'temp-job-id'}
              className="bg-transparent border-orange-400/50 hover:border-orange-400 focus:ring-2 focus:ring-orange-400/30 focus:border-orange-500 transition-colors h-10 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              min={new Date().toISOString().split('T')[0]}
            />
            </div>

            <div className="space-y-2">
              <Label htmlFor="scheduled_time" className="text-orange-200 text-sm font-medium">
                Time <span className="text-orange-400">*</span>
              </Label>
                          <Input
              id="scheduled_time"
              type="time"
              value={scheduleData.scheduled_time}
              onChange={(e) => handleInputChange('scheduled_time', e.target.value)}
              required
              disabled={jobId === 'temp-job-id'}
              className="bg-transparent border-orange-400/50 hover:border-orange-400 focus:ring-2 focus:ring-orange-400/30 focus:border-orange-500 transition-colors h-10 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="schedule_type" className="text-orange-200 text-sm font-medium">
              Event Type <span className="text-orange-400">*</span>
            </Label>
            <Select 
              value={scheduleData.schedule_type} 
              onValueChange={(value) => handleInputChange('schedule_type', value)}
              disabled={jobId === 'temp-job-id'}
            >
              <SelectTrigger className="bg-transparent border-orange-400/50 hover:border-orange-400 focus:ring-2 focus:ring-orange-400/30 focus:border-orange-500 transition-colors h-10 text-white disabled:opacity-50 disabled:cursor-not-allowed">
                <SelectValue placeholder="Select event type" />
              </SelectTrigger>
              <SelectContent className="bg-black border border-orange-500/30 shadow-lg rounded-md text-white">
                {scheduleTypes.map((type) => {
                  const IconComponent = type.icon;
                  return (
                    <SelectItem 
                      key={type.value} 
                      value={type.value}
                      className="hover:bg-orange-500/20 focus:bg-orange-500/20 text-white hover:text-white focus:text-white"
                    >
                      <div className="flex items-center gap-2">
                        <IconComponent className="h-4 w-4" />
                        {type.label}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-orange-200 text-sm font-medium">
              Notes
            </Label>
            <Textarea
              id="notes"
              value={scheduleData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Add any additional notes or details..."
              disabled={jobId === 'temp-job-id'}
              className="bg-transparent border-orange-400/50 hover:border-orange-400 focus:ring-2 focus:ring-orange-400/30 focus:border-orange-500 transition-colors text-white min-h-[80px] resize-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          <DialogFooter className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-orange-500/50 text-orange-400 hover:bg-orange-500/10 hover:text-orange-300"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !scheduleData.scheduled_date || !scheduleData.scheduled_time || jobId === 'temp-job-id'}
              className="bg-orange-600 hover:bg-orange-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : jobId === 'temp-job-id' ? 'Save Job First' : 'Create Schedule'}
            </Button>
          </DialogFooter>
        </form>

        {/* Existing Schedules Section */}
        {jobId !== 'temp-job-id' && (
          <div className="mt-6 pt-6 border-t border-orange-500/30">
            <h3 className="text-lg font-semibold text-white mb-4">Existing Schedules</h3>
            
            {fetchingSchedules ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-400 mx-auto"></div>
                <p className="text-orange-200 text-sm mt-2">Loading schedules...</p>
              </div>
            ) : schedules.length === 0 ? (
              <div className="text-center py-4">
                <Calendar className="h-8 w-8 text-orange-400/50 mx-auto mb-2" />
                <p className="text-orange-200 text-sm">No schedules yet</p>
                <p className="text-orange-200/70 text-xs">Create your first schedule above</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {schedules.map((schedule) => {
                  const IconComponent = getScheduleTypeIcon(schedule.schedule_type);
                  const scheduleType = scheduleTypes.find(st => st.value === schedule.schedule_type);
                  
                  return (
                    <div key={schedule.id} className="p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <IconComponent className="h-4 w-4 text-orange-400 flex-shrink-0" />
                          <div>
                            <p className="text-white font-medium text-sm">
                              {scheduleType?.label || schedule.schedule_type}
                            </p>
                            <p className="text-orange-200 text-xs">
                              {new Date(schedule.scheduled_date).toLocaleDateString()} at {schedule.scheduled_time}
                            </p>
                            {schedule.notes && (
                              <p className="text-orange-200/70 text-xs mt-1">{schedule.notes}</p>
                            )}
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteSchedule(schedule.id)}
                          className="h-6 w-6 p-0 text-orange-400 hover:text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </DialogContent>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-md border border-red-500/30 bg-black text-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-400" />
              Delete Schedule
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-orange-200">
              Are you sure you want to delete this schedule? This action cannot be undone.
            </p>
          </div>
          <DialogFooter className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
              className="border-orange-500/50 text-orange-400 hover:bg-orange-500/10 hover:text-orange-300"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={confirmDeleteSchedule}
              className="bg-red-600 hover:bg-red-700 text-white font-medium"
            >
              Delete Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};
