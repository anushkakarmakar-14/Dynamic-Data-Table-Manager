import { useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { toggleColumnVisibility, addColumn } from '@/store/slices/tableSlice';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

interface ManageColumnsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ManageColumnsDialog = ({ open, onOpenChange }: ManageColumnsDialogProps) => {
  const dispatch = useAppDispatch();
  const columns = useAppSelector((state) => state.table.columns);
  const [newColumnId, setNewColumnId] = useState('');
  const [newColumnLabel, setNewColumnLabel] = useState('');

  const handleToggleColumn = (columnId: string) => {
    dispatch(toggleColumnVisibility(columnId));
  };

  const handleAddColumn = () => {
    if (!newColumnId.trim() || !newColumnLabel.trim()) {
      toast.error('Column ID and Label are required');
      return;
    }

    // Convert to lowercase snake_case for ID
    const formattedId = newColumnId.toLowerCase().replace(/\s+/g, '_');
    
    const exists = columns.find((col) => col.id === formattedId);
    if (exists) {
      toast.error('A column with this ID already exists');
      return;
    }

    dispatch(addColumn({ id: formattedId, label: newColumnLabel }));
    setNewColumnId('');
    setNewColumnLabel('');
    toast.success(`Column "${newColumnLabel}" added successfully`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Manage Columns</DialogTitle>
          <DialogDescription>
            Show/hide existing columns or add new custom columns to your table.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Existing Columns */}
          <div>
            <h4 className="mb-3 font-medium text-sm">Column Visibility</h4>
            <div className="space-y-3 max-h-[200px] overflow-y-auto">
              {columns.map((column) => (
                <div key={column.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={column.id}
                    checked={column.visible}
                    onCheckedChange={() => handleToggleColumn(column.id)}
                  />
                  <Label
                    htmlFor={column.id}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {column.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Add New Column */}
          <div className="border-t pt-4">
            <h4 className="mb-3 font-medium text-sm">Add New Column</h4>
            <div className="space-y-3">
              <div className="grid gap-2">
                <Label htmlFor="column-id">Column ID</Label>
                <Input
                  id="column-id"
                  placeholder="e.g., phone_number"
                  value={newColumnId}
                  onChange={(e) => setNewColumnId(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="column-label">Column Label</Label>
                <Input
                  id="column-label"
                  placeholder="e.g., Phone Number"
                  value={newColumnLabel}
                  onChange={(e) => setNewColumnLabel(e.target.value)}
                />
              </div>
              <Button onClick={handleAddColumn} className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Column
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
