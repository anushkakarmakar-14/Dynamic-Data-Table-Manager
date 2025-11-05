import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface TableRow {
  id: string;
  name: string;
  email: string;
  age: number;
  role: string;
  department?: string;
  location?: string;
  [key: string]: string | number | undefined;
}

export interface ColumnConfig {
  id: string;
  label: string;
  visible: boolean;
  sortable: boolean;
}

// NEW: Interface for editing multiple rows
interface EditState {
  [rowId: string]: {
    [columnId: string]: string | number;
  };
}

interface TableState {
  rows: TableRow[];
  columns: ColumnConfig[];
  searchQuery: string;
  sortColumn: string | null;
  sortDirection: 'asc' | 'desc';
  currentPage: number;
  rowsPerPage: number;
  editingRowId: string | null;
  isReordering: boolean;
  // NEW: Batch editing state
  editStates: EditState;
  isBatchEditing: boolean;
}

const defaultColumns: ColumnConfig[] = [
  { id: 'name', label: 'Name', visible: true, sortable: true },
  { id: 'email', label: 'Email', visible: true, sortable: true },
  { id: 'age', label: 'Age', visible: true, sortable: true },
  { id: 'role', label: 'Role', visible: true, sortable: true },
  { id: 'department', label: 'Department', visible: false, sortable: true },
  { id: 'location', label: 'Location', visible: false, sortable: true },
];

const sampleData: TableRow[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', age: 28, role: 'Developer', department: 'Engineering', location: 'New York' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', age: 34, role: 'Designer', department: 'Design', location: 'San Francisco' },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', age: 45, role: 'Manager', department: 'Operations', location: 'Chicago' },
  { id: '4', name: 'Alice Williams', email: 'alice@example.com', age: 29, role: 'Developer', department: 'Engineering', location: 'Austin' },
  { id: '5', name: 'Charlie Brown', email: 'charlie@example.com', age: 52, role: 'Director', department: 'Executive', location: 'Boston' },
];

// Load column visibility and order from localStorage
const loadColumnConfig = (): ColumnConfig[] => {
  try {
    const saved = localStorage.getItem('tableColumns');
    if (saved) {
      const savedColumns = JSON.parse(saved);
      return defaultColumns.map(col => {
        const savedCol = savedColumns.find((s: ColumnConfig) => s.id === col.id);
        return savedCol ? { ...col, visible: savedCol.visible } : col;
      });
    }
  } catch (error) {
    console.error('Failed to load column visibility:', error);
  }
  return defaultColumns;
};

const initialState: TableState = {
  rows: sampleData,
  columns: loadColumnConfig(),
  searchQuery: '',
  sortColumn: null,
  sortDirection: 'asc',
  currentPage: 1,
  rowsPerPage: 10,
  editingRowId: null,
  isReordering: false,
  // NEW: Initialize batch editing state
  editStates: {},
  isBatchEditing: false,
};

const tableSlice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    setRows: (state, action: PayloadAction<TableRow[]>) => {
      state.rows = action.payload;
    },
    addRow: (state, action: PayloadAction<TableRow>) => {
      state.rows.push(action.payload);
    },
    updateRow: (state, action: PayloadAction<TableRow>) => {
      const index = state.rows.findIndex(row => row.id === action.payload.id);
      if (index !== -1) {
        state.rows[index] = action.payload;
      }
    },
    // NEW: Update multiple rows at once
    updateMultipleRows: (state, action: PayloadAction<TableRow[]>) => {
      action.payload.forEach(updatedRow => {
        const index = state.rows.findIndex(row => row.id === updatedRow.id);
        if (index !== -1) {
          state.rows[index] = updatedRow;
        }
      });
    },
    deleteRow: (state, action: PayloadAction<string>) => {
      state.rows = state.rows.filter(row => row.id !== action.payload);
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      state.currentPage = 1;
    },
    setSort: (state, action: PayloadAction<{ column: string; direction: 'asc' | 'desc' }>) => {
      state.sortColumn = action.payload.column;
      state.sortDirection = action.payload.direction;
    },
    toggleColumnVisibility: (state, action: PayloadAction<string>) => {
      const column = state.columns.find(col => col.id === action.payload);
      if (column) {
        column.visible = !column.visible;
        localStorage.setItem('tableColumns', JSON.stringify(state.columns));
      }
    },
    reorderColumns: (state, action: PayloadAction<{ fromIndex: number; toIndex: number }>) => {
      const { fromIndex, toIndex } = action.payload;
      const [movedColumn] = state.columns.splice(fromIndex, 1);
      state.columns.splice(toIndex, 0, movedColumn);
      localStorage.setItem('tableColumns', JSON.stringify(state.columns));
    },
    setReordering: (state, action: PayloadAction<boolean>) => {
      state.isReordering = action.payload;
    },
    addColumn: (state, action: PayloadAction<{ id: string; label: string }>) => {
      const exists = state.columns.find(col => col.id === action.payload.id);
      if (!exists) {
        state.columns.push({
          id: action.payload.id,
          label: action.payload.label,
          visible: true,
          sortable: true,
        });
        localStorage.setItem('tableColumns', JSON.stringify(state.columns));
      }
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setEditingRowId: (state, action: PayloadAction<string | null>) => {
      state.editingRowId = action.payload;
    },
    // NEW: Batch editing actions
    startBatchEdit: (state) => {
      state.isBatchEditing = true;
      state.editStates = {};
    },
    cancelBatchEdit: (state) => {
      state.isBatchEditing = false;
      state.editStates = {};
    },
    saveBatchEdit: (state) => {
      const updatedRows: TableRow[] = [];
      
      Object.entries(state.editStates).forEach(([rowId, changes]) => {
        const originalRow = state.rows.find(row => row.id === rowId);
        if (originalRow) {
          updatedRows.push({
            ...originalRow,
            ...changes,
          });
        }
      });
      
      // Update all rows at once
      updatedRows.forEach(updatedRow => {
        const index = state.rows.findIndex(row => row.id === updatedRow.id);
        if (index !== -1) {
          state.rows[index] = updatedRow;
        }
      });
      
      state.isBatchEditing = false;
      state.editStates = {};
    },
    // NEW: Update individual cell in batch edit mode
    updateEditState: (state, action: PayloadAction<{ 
      rowId: string; 
      columnId: string; 
      value: string | number;
    }>) => {
      const { rowId, columnId, value } = action.payload;
      
      if (!state.editStates[rowId]) {
        state.editStates[rowId] = {};
      }
      
      state.editStates[rowId][columnId] = value;
    },
  },
});

export const {
  setRows,
  addRow,
  updateRow,
  updateMultipleRows, // Export new action
  deleteRow,
  setSearchQuery,
  setSort,
  toggleColumnVisibility,
  reorderColumns,
  setReordering,
  addColumn,
  setCurrentPage,
  setEditingRowId,
  // Export batch editing actions
  startBatchEdit,
  cancelBatchEdit,
  saveBatchEdit,
  updateEditState,
} = tableSlice.actions;

export default tableSlice.reducer;