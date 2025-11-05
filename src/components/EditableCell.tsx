import { useState, useRef, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateEditState, updateRow } from '@/store/slices/tableSlice';
import { Input } from '@/components/ui/input';
import { validateField } from '@/utils/validation';
import { toast } from 'sonner';

interface EditableCellProps {
  rowId: string;
  columnId: string;
  value: string | number;
  type?: 'text' | 'number';
  rowData: any;
}

export const EditableCell = ({ rowId, columnId, value, type = 'text', rowData }: EditableCellProps) => {
  const dispatch = useAppDispatch();
  const { isBatchEditing, editStates } = useAppSelector((state) => state.table);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(String(value));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditValue(String(value));
  };

  const handleBlur = () => {
    handleSave();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditValue(String(value));
  };

  const handleSave = () => {
    const validation = validateField(columnId, editValue);
    
    if (!validation.isValid) {
      toast.error(validation.message);
      handleCancel();
      return;
    }

    // Convert value to appropriate type
    let finalValue: string | number = editValue.trim();
    if (columnId === 'age') {
      finalValue = Number(editValue);
      if (isNaN(finalValue)) {
        toast.error('Age must be a valid number');
        handleCancel();
        return;
      }
    }

    if (isBatchEditing) {
      // Update in batch edit mode
      dispatch(updateEditState({
        rowId,
        columnId,
        value: finalValue,
      }));
      toast.success('Change queued for batch save');
    } else {
      // Update in single row edit mode - update immediately
      const updatedRow = {
        ...rowData,
        [columnId]: finalValue
      };
      dispatch(updateRow(updatedRow));
      toast.success('Cell updated successfully');
    }

    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditValue(e.target.value);
  };

  // Get the current display value
  const displayValue = isBatchEditing && editStates[rowId]?.[columnId] !== undefined 
    ? editStates[rowId][columnId] 
    : value;

  if (isEditing) {
    return (
      <div className="w-full h-full">
        <Input
          ref={inputRef}
          value={editValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="h-8 text-sm w-full border-blue-300 focus:ring-2 focus:ring-blue-200"
          type={type}
          min={type === 'number' ? '1' : undefined}
        />
      </div>
    );
  }

  return (
    <div 
      className="min-h-8 w-full py-2 px-3 rounded cursor-text hover:bg-accent/50 transition-colors border border-transparent hover:border-accent"
      onDoubleClick={handleDoubleClick}
      title="Double-click to edit"
      style={{ 
        minHeight: '32px', 
        display: 'flex', 
        alignItems: 'center',
        cursor: 'cell'
      }}
    >
      <span className="flex-1">{displayValue}</span>
    </div>
  );
};