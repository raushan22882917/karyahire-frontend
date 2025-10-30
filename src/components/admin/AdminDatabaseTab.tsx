import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Table, 
  Search, 
  Filter, 
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  Plus,
  Download,
  Upload,
  Save,
  X,
  Check
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table as UITable, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import JobCsvUpload from "./JobCsvUpload";
import InternshipCsvUpload from "./InternshipCsvUpload";

interface TableData {
  [key: string]: any;
}

interface AdminDatabaseTabProps {
  activeTable?: string;
}

const AdminDatabaseTab = ({ activeTable }: AdminDatabaseTabProps) => {
  const [tableData, setTableData] = useState<TableData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentTable, setCurrentTable] = useState(activeTable || 'profiles');
  const [tableCount, setTableCount] = useState(0);
  
  // Modal states
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<TableData | null>(null);
  const [editingData, setEditingData] = useState<TableData>({});
  const [saving, setSaving] = useState(false);
  const [showCsvUpload, setShowCsvUpload] = useState(false);

  const { toast } = useToast();

  // Database tables configuration
  const databaseTables = [
    { table: 'profiles', label: 'User Profiles', description: 'User accounts and profiles' },
    { table: 'applications', label: 'Job Applications', description: 'Job applications and status' },
    { table: 'jobs', label: 'Job Postings', description: 'Active job postings' },
    { table: 'internship', label: 'Internships', description: 'Internship opportunities' },
    { table: 'remote', label: 'Remote Jobs', description: 'Remote work positions' },
    { table: 'companies', label: 'Companies', description: 'Company information' },
    { table: 'recruiter_test_questions', label: 'Test Questions', description: 'Assessment questions' },
    { table: 'test_attempts', label: 'Test Attempts', description: 'User test attempts' },
    { table: 'test_answers', label: 'Test Answers', description: 'User test responses' },
    { table: 'assessment_sends', label: 'Assessment Sends', description: 'Sent assessments' },
    { table: 'company_questions', label: 'Company Questions', description: 'Interview questions' },
    { table: 'question_likes', label: 'Question Likes', description: 'Question interactions' },
    { table: 'recruiter_candidate_messages', label: 'Messages', description: 'Recruiter-candidate messages' },
    { table: 'application_messages', label: 'Application Messages', description: 'Application communications' },
    { table: 'resume_analyses', label: 'Resume Analyses', description: 'Resume analysis data' },
    { table: 'subscriptions', label: 'Subscriptions', description: 'User subscriptions' },
    { table: 'contacts', label: 'Contact Forms', description: 'Contact form submissions' },
    { table: 'services', label: 'Services', description: 'Platform services' },
    { table: 'team_members', label: 'Team Members', description: 'Team information' },
    { table: 'news', label: 'News Articles', description: 'News and updates' },
    { table: 'govt_research_jobs', label: 'Govt Research Jobs', description: 'Government research positions' },
    { table: 'startup_ai_jobs', label: 'Startup AI Jobs', description: 'Startup AI positions' }
  ];

  const fetchTableData = async (tableName: string) => {
    setLoading(true);
    setError(null);
    
    try {
      // First get the count
      const { count, error: countError } = await supabase
        .from(tableName)
        .select('*', { count: 'exact', head: true });

      if (countError) {
        throw countError;
      }

      setTableCount(count || 0);

      // Get all data from the table
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setTableData(data || []);
    } catch (err) {
      console.error('Error fetching table data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
      setTableData([]);
      setTableCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentTable) {
      fetchTableData(currentTable);
    }
  }, [currentTable]);

  // Update current table when activeTable prop changes
  useEffect(() => {
    if (activeTable && activeTable !== currentTable) {
      setCurrentTable(activeTable);
    }
  }, [activeTable]);

  const handleTableChange = (tableName: string) => {
    setCurrentTable(tableName);
    setSearchTerm('');
  };

  const filteredData = tableData.filter(row => {
    if (!searchTerm) return true;
    
    return Object.values(row).some(value => 
      value?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const getCurrentTableInfo = () => {
    return databaseTables.find(t => t.table === currentTable);
  };

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'object') return JSON.stringify(value);
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'string' && value.length > 100) {
      return value.substring(0, 100) + '...';
    }
    return value.toString();
  };

  const getColumnHeaders = () => {
    if (tableData.length === 0) return [];
    return Object.keys(tableData[0]);
  };

  // Handle view record
  const handleViewRecord = (row: TableData) => {
    setSelectedRow(row);
    setViewModalOpen(true);
  };

  // Handle edit record
  const handleEditRecord = (row: TableData) => {
    setSelectedRow(row);
    setEditingData({ ...row });
    setEditModalOpen(true);
  };

  // Handle delete record
  const handleDeleteRecord = (row: TableData) => {
    setSelectedRow(row);
    setDeleteModalOpen(true);
  };

  // Save edited record
  const handleSaveRecord = async () => {
    if (!selectedRow || !currentTable) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from(currentTable)
        .update(editingData)
        .eq('id', selectedRow.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Record updated successfully",
      });

      setEditModalOpen(false);
      fetchTableData(currentTable); // Refresh data
    } catch (error) {
      console.error('Error updating record:', error);
      toast({
        title: "Error",
        description: "Failed to update record",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Delete record
  const handleConfirmDelete = async () => {
    if (!selectedRow || !currentTable) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from(currentTable)
        .delete()
        .eq('id', selectedRow.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Record deleted successfully",
      });

      setDeleteModalOpen(false);
      fetchTableData(currentTable); // Refresh data
    } catch (error) {
      console.error('Error deleting record:', error);
      toast({
        title: "Error",
        description: "Failed to delete record",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Handle input change in edit modal
  const handleInputChange = (key: string, value: any) => {
    setEditingData(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Show CSV upload for jobs table
  if (currentTable === 'jobs' && showCsvUpload) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button
            onClick={() => setShowCsvUpload(false)}
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            <X className="h-4 w-4 mr-2" />
            Back to Table
          </Button>
        </div>
        <JobCsvUpload />
      </div>
    );
  }

  // Show CSV upload for internships table
  if (currentTable === 'internships' && showCsvUpload) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button
            onClick={() => setShowCsvUpload(false)}
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            <X className="h-4 w-4 mr-2" />
            Back to Table
          </Button>
        </div>
        <InternshipCsvUpload />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Database Management</h1>
          <p className="text-gray-400">View and manage database tables</p>
        </div>
        <div className="flex items-center space-x-2">
          {(currentTable === 'jobs' || currentTable === 'internships') && (
            <Button
              onClick={() => setShowCsvUpload(true)}
              className="bg-green-600 hover:bg-green-700"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload CSV
            </Button>
          )}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => fetchTableData(currentTable)}
            disabled={loading}
            className="border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>


      {/* Table Data */}
      {currentTable && (
        <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white flex items-center">
                  <Database className="h-5 w-5 mr-2" />
                  {getCurrentTableInfo()?.label || currentTable}
                </CardTitle>
                <p className="text-gray-400 text-sm mt-1">
                  {tableCount} total records • Showing {filteredData.length} of {tableData.length} rows
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search records..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64 bg-gray-700/50 border-gray-600 text-white"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin text-gray-400 mr-2" />
                <span className="text-gray-400">Loading data...</span>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <div className="text-red-400 mb-2">Error loading data</div>
                <div className="text-gray-400 text-sm">{error}</div>
              </div>
            ) : filteredData.length === 0 ? (
              <div className="text-center py-8">
                <Database className="h-12 w-12 text-gray-500 mx-auto mb-2" />
                <div className="text-gray-400">No data found</div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <div className="min-w-full">
                  <UITable>
                    <TableHeader>
                      <TableRow className="border-gray-700">
                        {getColumnHeaders().map((header) => (
                          <TableHead key={header} className="text-gray-300 whitespace-nowrap">
                            {header}
                          </TableHead>
                        ))}
                        <TableHead className="text-gray-300">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredData.map((row, index) => (
                        <TableRow key={index} className="border-gray-700 hover:bg-gray-700/30">
                          {getColumnHeaders().map((header) => (
                            <TableCell key={header} className="text-gray-300 text-sm max-w-xs">
                              <div className="truncate" title={formatValue(row[header])}>
                                {formatValue(row[header])}
                              </div>
                            </TableCell>
                          ))}
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 w-8 p-0"
                                title="View Details"
                                onClick={() => handleViewRecord(row)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 w-8 p-0"
                                title="Edit Record"
                                onClick={() => handleEditRecord(row)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 w-8 p-0 text-red-400 hover:text-red-300"
                                title="Delete Record"
                                onClick={() => handleDeleteRecord(row)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </UITable>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* View Record Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto bg-gray-800 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-white">View Record</DialogTitle>
            <DialogDescription className="text-gray-400">
              Viewing record from {getCurrentTableInfo()?.label || currentTable}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedRow && getColumnHeaders().map((header) => (
              <div key={header} className="grid grid-cols-3 gap-4">
                <Label className="text-gray-300 font-medium">{header}:</Label>
                <div className="col-span-2 text-gray-200 bg-gray-700/50 p-2 rounded">
                  {formatValue(selectedRow[header])}
                </div>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setViewModalOpen(false)}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Record Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto bg-gray-800 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Record</DialogTitle>
            <DialogDescription className="text-gray-400">
              Editing record from {getCurrentTableInfo()?.label || currentTable}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {editingData && getColumnHeaders().map((header) => (
              <div key={header} className="grid grid-cols-3 gap-4">
                <Label className="text-gray-300 font-medium">{header}:</Label>
                <div className="col-span-2">
                  {typeof editingData[header] === 'string' && editingData[header]?.length > 100 ? (
                    <Textarea
                      value={editingData[header] || ''}
                      onChange={(e) => handleInputChange(header, e.target.value)}
                      className="bg-gray-700/50 border-gray-600 text-white"
                      rows={3}
                    />
                  ) : (
                    <Input
                      value={editingData[header] || ''}
                      onChange={(e) => handleInputChange(header, e.target.value)}
                      className="bg-gray-700/50 border-gray-600 text-white"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setEditModalOpen(false)}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveRecord}
              disabled={saving}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {saving ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Record Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="bg-gray-800 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-white">Delete Record</DialogTitle>
            <DialogDescription className="text-gray-400">
              Are you sure you want to delete this record? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {selectedRow && (
            <div className="bg-gray-700/50 p-4 rounded-lg">
              <h4 className="text-white font-medium mb-2">Record Details:</h4>
              <div className="space-y-1 text-sm text-gray-300">
                {Object.entries(selectedRow).slice(0, 5).map(([key, value]) => (
                  <div key={key}>
                    <span className="font-medium">{key}:</span> {formatValue(value)}
                  </div>
                ))}
                {Object.keys(selectedRow).length > 5 && (
                  <div className="text-gray-400">... and {Object.keys(selectedRow).length - 5} more fields</div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setDeleteModalOpen(false)}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmDelete}
              disabled={saving}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {saving ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Record
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDatabaseTab;
