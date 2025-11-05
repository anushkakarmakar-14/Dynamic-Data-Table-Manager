import { useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSort, reorderColumns, setReordering } from '@/store/slices/tableSlice';
import { ColumnConfig } from '@/store/slices/tableSlice';
import { Button } from '@/components/ui/button';
import { TableHead, TableRow } from '@/components/ui/table';
import { ArrowUpDown, ArrowUp, ArrowDown, GripVertical } from 'lucide-react';

interface DraggableTableHeaderProps {
  columns: ColumnConfig[];
}

export const DraggableTableHeader = ({ columns }: DraggableTableHeaderProps) => {
  const dispatch = useAppDispatch();
  const { sortColumn, sortDirection, isReordering } = useAppSelector((state) => state.table);
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const handleSort = (columnId: string) => {
    if (isReordering) return; // Don't sort while reordering
    
    const column = columns.find((col) => col.id === columnId);
    if (!column?.sortable) return;

    if (sortColumn === columnId) {
      dispatch(setSort({ column: columnId, direction: sortDirection === 'asc' ? 'desc' : 'asc' }));
    } else {
      dispatch(setSort({ column: columnId, direction: 'asc' }));
    }
  };

  const getSortIcon = (columnId: string) => {
    if (sortColumn !== columnId) {
      return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="ml-2 h-4 w-4" />
    ) : (
      <ArrowDown className="ml-2 h-4 w-4" />
    );
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragItem.current = index;
    dispatch(setReordering(true));
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', ''); // Required for Firefox
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragOverItem.current = index;
    e.preventDefault();
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      dispatch(reorderColumns({
        fromIndex: dragItem.current,
        toIndex: dragOverItem.current
      }));
    }
    
    dispatch(setReordering(false));
    dragItem.current = null;
    dragOverItem.current = null;
  };

  const visibleColumns = columns.filter(col => col.visible);

  return (
    <TableRow className="bg-table-header hover:bg-table-header">
      {visibleColumns.map((column, index) => (
        <TableHead 
          key={column.id} 
          className="font-semibold group relative"
          onDragOver={handleDragOver}
          onDragEnter={(e) => handleDragEnter(e, index)}
        >
          <div
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragEnd={handleDragEnd}
            className={`
              flex items-center px-2 py-3 cursor-move transition-all
              ${isReordering ? 'bg-accent/50' : ''}
              ${dragItem.current === index ? 'opacity-50' : ''}
            `}
          >
            <GripVertical className="h-4 w-4 mr-2 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            
            {column.sortable ? (
              <Button
                variant="ghost"
                onClick={() => handleSort(column.id)}
                className="h-8 px-2 hover:bg-accent flex-1 justify-start"
                disabled={isReordering}
              >
                <span className="flex-1 text-left">{column.label}</span>
                {getSortIcon(column.id)}
              </Button>
            ) : (
              <span className="px-2 flex-1">{column.label}</span>
            )}
          </div>

          {/* Drag indicator line */}
          {dragOverItem.current === index && dragItem.current !== index && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </TableHead>
      ))}
      <TableHead className="font-semibold">
        <span className="px-2">Actions</span>
      </TableHead>
    </TableRow>
  );
};