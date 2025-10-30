import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, GripVertical, Shield } from "lucide-react";
import { useHiringWorkflows, HiringWorkflowStage } from "@/hooks/useHiringWorkflows";
import * as Icons from "lucide-react";

const iconOptions = [
  { name: 'Plus', icon: Icons.Plus },
  { name: 'Users', icon: Icons.Users },
  { name: 'FileText', icon: Icons.FileText },
  { name: 'MessageSquare', icon: Icons.MessageSquare },
  { name: 'CheckCircle', icon: Icons.CheckCircle },
  { name: 'Search', icon: Icons.Search },
  { name: 'Phone', icon: Icons.Phone },
  { name: 'Calendar', icon: Icons.Calendar },
  { name: 'Award', icon: Icons.Award },
  { name: 'Target', icon: Icons.Target },
];

const colorOptions = [
  { name: 'Primary', value: 'hsl(var(--primary))' },
  { name: 'Secondary', value: 'hsl(var(--secondary))' },
  { name: 'Accent', value: 'hsl(var(--accent))' },
  { name: 'Muted', value: 'hsl(var(--muted))' },
];

export const WorkflowStageManager: React.FC = () => {
  const {
    currentWorkflow,
    workflowStages,
    addStage,
    deleteStage,
    updateStageOrder,
  } = useHiringWorkflows();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [stageName, setStageName] = useState("");
  const [stageDescription, setStageDescription] = useState("");
  const [stageType, setStageType] = useState<'trigger' | 'process' | 'output'>('process');
  const [stageIcon, setStageIcon] = useState("Plus");
  const [stageColor, setStageColor] = useState("hsl(var(--primary))");

  const handleAddStage = async () => {
    if (!currentWorkflow || !stageName.trim()) return;

    try {
      const maxOrder = Math.max(...workflowStages.map(s => s.order_index), 0);
      await addStage(currentWorkflow.id, {
        stage_name: stageName,
        stage_type: stageType,
        description: stageDescription,
        icon_name: stageIcon,
        color: stageColor,
        order_index: maxOrder + 1,
        is_required: false,
      });

      // Reset form
      setStageName("");
      setStageDescription("");
      setStageType('process');
      setStageIcon("Plus");
      setStageColor("hsl(var(--primary))");
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error('Error adding stage:', error);
    }
  };

  const handleDeleteStage = async (stageId: string) => {
    try {
      await deleteStage(stageId);
    } catch (error) {
      console.error('Error deleting stage:', error);
    }
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination || !currentWorkflow) return;

    const items = Array.from(workflowStages);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update order in database
    updateStageOrder(items);
  };

  const getStageTypeColor = (type: string) => {
    switch (type) {
      case 'trigger': return 'bg-green-100 text-green-800';
      case 'process': return 'bg-blue-100 text-blue-800';
      case 'output': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!currentWorkflow) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          Select a workflow to manage its stages
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            Workflow Stages
            <Badge variant="outline">{workflowStages.length} stages</Badge>
          </CardTitle>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Stage
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Stage</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Stage Name</label>
                  <Input
                    value={stageName}
                    onChange={(e) => setStageName(e.target.value)}
                    placeholder="e.g., Technical Interview"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    value={stageDescription}
                    onChange={(e) => setStageDescription(e.target.value)}
                    placeholder="Brief description of this stage..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Stage Type</label>
                    <Select value={stageType} onValueChange={(value: any) => setStageType(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="trigger">Trigger</SelectItem>
                        <SelectItem value="process">Process</SelectItem>
                        <SelectItem value="output">Output</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Icon</label>
                    <Select value={stageIcon} onValueChange={setStageIcon}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {iconOptions.map((icon) => {
                          const IconComponent = icon.icon;
                          return (
                            <SelectItem key={icon.name} value={icon.name}>
                              <div className="flex items-center gap-2">
                                <IconComponent className="h-4 w-4" />
                                {icon.name}
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Color</label>
                  <Select value={stageColor} onValueChange={setStageColor}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {colorOptions.map((color) => (
                        <SelectItem key={color.value} value={color.value}>
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-4 h-4 rounded-full border" 
                              style={{ backgroundColor: color.value }}
                            />
                            {color.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setIsAddDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddStage}
                    disabled={!stageName.trim()}
                  >
                    Add Stage
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {workflowStages.map((stage, index) => {
            const IconComponent = Icons[stage.icon_name as keyof typeof Icons] as any || Icons.Circle;
            
            return (
              <div
                key={stage.id}
                className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg border border-border/50 hover:border-border transition-colors"
              >
                <div className="flex items-center gap-2 text-muted-foreground">
                  <GripVertical className="h-4 w-4 cursor-grab" />
                  <span className="text-sm font-mono">{index + 1}</span>
                </div>

                <div className="flex items-center gap-3 flex-1">
                  <div 
                    className="p-2 rounded-lg border"
                    style={{ backgroundColor: `${stage.color}20`, borderColor: stage.color }}
                  >
                    <IconComponent className="h-4 w-4" style={{ color: stage.color }} />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{stage.stage_name}</h4>
                      <Badge className={getStageTypeColor(stage.stage_type)}>
                        {stage.stage_type}
                      </Badge>
                      {stage.is_required && (
                        <Badge variant="outline" className="gap-1 text-xs">
                          <Shield className="h-3 w-3" />
                          Required
                        </Badge>
                      )}
                    </div>
                    {stage.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {stage.description}
                      </p>
                    )}
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDeleteStage(stage.id)}
                  disabled={stage.is_required}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            );
          })}

          {workflowStages.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p>No stages configured for this workflow.</p>
              <p className="text-sm">Click "Add Stage" to get started.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};