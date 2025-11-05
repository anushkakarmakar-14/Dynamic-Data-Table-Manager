import { useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { 
  setSort, 
  deleteRow, 
  setEditingRowId, 
  updateRow,
  startBatchEdit,
  cancelBatchEdit,
  saveBatchEdit 
} from '@/store/slices/tableSlice';
import { TableRow } from '@/store/slices/tableSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow as TableRowComponent,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ArrowUpDown, ArrowUp, ArrowDown, Pencil, Trash2, Check, X, Save, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { DraggableTableHeader } from './DraggableTableHeader';
import { EditableCell } from './EditableCell';
import { validateRow } from '@/utils/validation';

export const DataTable = () => {
  const dispatch = useAppDispatch();
  const { 
    rows, 
    columns, 
    searchQuery, 
    sortColumn, 
    sortDirection, 
    currentPage, 
    rowsPerPage, 
    editingRowId,
    isBatchEditing,
    editStates 
  } = useAppSelector((state) => state.table);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<string | null>(null);
  const [editedData, setEditedData] = useState<Partial<TableRow>>({});

  const visibleColumns = columns.filter((col) => col.visible);

  // Filter rows based on search query
  const filteredRows = rows.filter((row) => {
    if (!searchQuery) return true;
    return Object.values(row).some((value) =>
      String(value).toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Sort rows
  const sortedRows = [...filteredRows].sort((a, b) => {
    if (!sortColumn) return 0;
    
    const aValue = a[sortColumn];
    const bValue = b[sortColumn];
    
    if (aValue === undefined || bValue === undefined) return 0;
    
    const comparison = aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  // Paginate rows
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedRows = sortedRows.slice(startIndex, startIndex + rowsPerPage);

  // Check if there are any pending edits
  const hasPendingEdits = Object.keys(editStates).length > 0;

  const handleDeleteClick = (id: string) => {
    setRowToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (rowToDelete) {
      dispatch(deleteRow(rowToDelete));
      toast.success('Row deleted successfully');
    }
    setDeleteDialogOpen(false);
    setRowToDelete(null);
  };

  const handleEditClick = (row: TableRow) => {
    if (isBatchEditing) {
      toast.info('Please save or cancel batch edits first');
      return;
    }
    dispatch(setEditingRowId(row.id));
    setEditedData(row);
  };

  const handleSaveEdit = () => {
    if (editingRowId && editedData.id) {
      const validation = validateRow(editedData);
      if (!validation.isValid) {
        toast.error(validation.message);
        return;
      }

      dispatch(updateRow(editedData as TableRow));
      dispatch(setEditingRowId(null));
      setEditedData({});
      toast.success('Row updated successfully');
    }
  };

  const handleCancelEdit = () => {
    dispatch(setEditingRowId(null));
    setEditedData({});
  };

  const handleCellChange = (columnId: string, value: string) => {
    setEditedData((prev) => ({
      ...prev,
      [columnId]: columnId === 'age' ? Number(value) : value,
    }));
  };

  const handleStartBatchEdit = () => {
    dispatch(startBatchEdit());
    toast.info('Batch edit mode activated. Double-click any cell to edit.');
  };

  const handleSaveBatchEdit = () => {
    if (!hasPendingEdits) {
      toast.info('No changes to save');
      return;
    }

    // Validate all edits
    for (const [rowId, changes] of Object.entries(editStates)) {
      const originalRow = rows.find(row => row.id === rowId);
      if (originalRow) {
        const updatedRow = { ...originalRow, ...changes };
        const validation = validateRow(updatedRow);
        if (!validation.isValid) {
          toast.error(`Validation error in row ${originalRow.name}: ${validation.message}`);
          return;
        }
      }
    }

    dispatch(saveBatchEdit());
    toast.success(`Saved ${Object.keys(editStates).length} changes`);
  };

  const handleCancelBatchEdit = () => {
    dispatch(cancelBatchEdit());
    toast.info('Batch edits cancelled');
  };

  return (
    <div className="space-y-4">
      {/* Batch Edit Controls */}
      {isBatchEditing && (
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">Batch Edit Mode</span>
            <span className="text-sm text-muted-foreground">
              {hasPendingEdits 
                ? `${Object.keys(editStates).length} row(s) with pending changes` 
                : 'Double-click any cell to edit'
              }
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleCancelBatchEdit}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Cancel All
            </Button>
            <Button
              size="sm"
              onClick={handleSaveBatchEdit}
              className="gap-2"
              disabled={!hasPendingEdits}
            >
              <Save className="h-4 w-4" />
              Save All ({Object.keys(editStates).length})
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-table-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <DraggableTableHeader columns={columns} />
          </TableHeader>
          <TableBody>
            {paginatedRows.length === 0 ? (
              <TableRowComponent>
                <TableCell colSpan={visibleColumns.length + 1} className="text-center py-8 text-muted-foreground">
                  No data found
                </TableCell>
              </TableRowComponent>
            ) : (
              paginatedRows.map((row) => (
                <TableRowComponent
                  key={row.id}
                  className={`hover:bg-table-hover transition-colors ${
                    isBatchEditing && editStates[row.id] ? 'bg-blue-50 dark:bg-blue-950/20' : ''
                  }`}
                >
                  {visibleColumns.map((column) => (
                    <TableCell key={column.id} className="p-0">
                      {editingRowId === row.id ? (
                        <Input
                          value={editedData[column.id] ?? ''}
                          onChange={(e) => handleCellChange(column.id, e.target.value)}
                          className="h-8 border-0 focus:ring-1 rounded-none"
                          type={column.id === 'age' ? 'number' : 'text'}
                        />
                      ) : (
                        <EditableCell
                          rowId={row.id}
                          columnId={column.id}
                          value={row[column.id] ?? ''}
                          type={column.id === 'age' ? 'number' : 'text'}
                          rowData={row}
                        />
                      )}
                    </TableCell>
                  ))}
                  <TableCell>
                    <div className="flex gap-2">
                      {editingRowId === row.id ? (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleSaveEdit}
                            className="h-8 w-8 p-0 text-primary hover:bg-accent"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleCancelEdit}
                            className="h-8 w-8 p-0 hover:bg-accent"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          {!isBatchEditing && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEditClick(row)}
                              className="h-8 w-8 p-0 hover:bg-accent"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteClick(row.id)}
                            className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRowComponent>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Batch Edit Button */}
      {!isBatchEditing && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            onClick={handleStartBatchEdit}
            className="gap-2"
          >
            <Pencil className="h-4 w-4" />
            Enable Batch Editing
          </Button>
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the row from the table.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};