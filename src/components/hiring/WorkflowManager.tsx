import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit2, Trash2, Copy, Settings } from "lucide-react";
import { useHiringWorkflows, HiringWorkflow } from "@/hooks/useHiringWorkflows";

interface WorkflowManagerProps {
  onWorkflowSelect: (workflow: HiringWorkflow) => void;
}

export const WorkflowManager: React.FC<WorkflowManagerProps> = ({ onWorkflowSelect }) => {
  const {
    workflows,
    currentWorkflow,
    createWorkflow,
    updateWorkflow,
    deleteWorkflow,
  } = useHiringWorkflows();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState<HiringWorkflow | null>(null);
  const [workflowName, setWorkflowName] = useState("");
  const [workflowDescription, setWorkflowDescription] = useState("");

  const handleCreateWorkflow = async () => {
    try {
      const newWorkflow = await createWorkflow(workflowName, workflowDescription);
      setIsCreateDialogOpen(false);
      setWorkflowName("");
      setWorkflowDescription("");
      onWorkflowSelect(newWorkflow);
    } catch (error) {
      console.error('Error creating workflow:', error);
    }
  };

  const handleUpdateWorkflow = async () => {
    if (!editingWorkflow) return;
    
    try {
      const updatedWorkflow = await updateWorkflow(editingWorkflow.id, {
        name: workflowName,
        description: workflowDescription,
      });
      setEditingWorkflow(null);
      setWorkflowName("");
      setWorkflowDescription("");
      if (currentWorkflow?.id === editingWorkflow.id) {
        onWorkflowSelect(updatedWorkflow);
      }
    } catch (error) {
      console.error('Error updating workflow:', error);
    }
  };

  const handleDeleteWorkflow = async (workflowId: string) => {
    if (workflows.length <= 1) return; // Prevent deleting the last workflow
    
    try {
      await deleteWorkflow(workflowId);
      if (currentWorkflow?.id === workflowId && workflows.length > 1) {
        const remainingWorkflow = workflows.find(w => w.id !== workflowId);
        if (remainingWorkflow) {
          onWorkflowSelect(remainingWorkflow);
        }
      }
    } catch (error) {
      console.error('Error deleting workflow:', error);
    }
  };

  const openEditDialog = (workflow: HiringWorkflow) => {
    setEditingWorkflow(workflow);
    setWorkflowName(workflow.name);
    setWorkflowDescription(workflow.description || "");
  };

  const resetDialog = () => {
    setEditingWorkflow(null);
    setWorkflowName("");
    setWorkflowDescription("");
  };

  return (
    <div className="space-y-4">
      {/* Current Workflow Selector */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Workflow Manager
            </CardTitle>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                  <Plus className="h-4 w-4" />
                  New Workflow
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Hiring Workflow</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Workflow Name</label>
                    <Input
                      value={workflowName}
                      onChange={(e) => setWorkflowName(e.target.value)}
                      placeholder="e.g., Technical Role Hiring"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={workflowDescription}
                      onChange={(e) => setWorkflowDescription(e.target.value)}
                      placeholder="Brief description of this workflow..."
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsCreateDialogOpen(false);
                        resetDialog();
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleCreateWorkflow}
                      disabled={!workflowName.trim()}
                    >
                      Create Workflow
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Active Workflow</label>
              <Select
                value={currentWorkflow?.id || ""}
                onValueChange={(value) => {
                  const workflow = workflows.find(w => w.id === value);
                  if (workflow) onWorkflowSelect(workflow);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a workflow" />
                </SelectTrigger>
                <SelectContent>
                  {workflows.map((workflow) => (
                    <SelectItem key={workflow.id} value={workflow.id}>
                      <div className="flex items-center gap-2">
                        <span>{workflow.name}</span>
                        {workflow.is_default && (
                          <Badge variant="secondary" className="text-xs">
                            Default
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Workflow Actions */}
            <div className="grid grid-cols-3 gap-2">
              <Dialog open={!!editingWorkflow} onOpenChange={(open) => !open && resetDialog()}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => currentWorkflow && openEditDialog(currentWorkflow)}
                    disabled={!currentWorkflow}
                  >
                    <Edit2 className="h-4 w-4" />
                    Edit
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit Workflow</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Workflow Name</label>
                      <Input
                        value={workflowName}
                        onChange={(e) => setWorkflowName(e.target.value)}
                        placeholder="Workflow name"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Description</label>
                      <Textarea
                        value={workflowDescription}
                        onChange={(e) => setWorkflowDescription(e.target.value)}
                        placeholder="Brief description..."
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" onClick={resetDialog}>
                        Cancel
                      </Button>
                      <Button
                        onClick={handleUpdateWorkflow}
                        disabled={!workflowName.trim()}
                      >
                        Update
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => {
                  if (currentWorkflow) {
                    setWorkflowName(`${currentWorkflow.name} (Copy)`);
                    setWorkflowDescription(currentWorkflow.description || "");
                    setIsCreateDialogOpen(true);
                  }
                }}
                disabled={!currentWorkflow}
              >
                <Copy className="h-4 w-4" />
                Clone
              </Button>

              <Button
                variant="destructive"
                size="sm"
                className="gap-2"
                onClick={() => currentWorkflow && handleDeleteWorkflow(currentWorkflow.id)}
                disabled={!currentWorkflow || workflows.length <= 1}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </div>

            {currentWorkflow?.description && (
              <div className="text-sm text-muted-foreground p-3 bg-muted/30 rounded-lg">
                {currentWorkflow.description}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};