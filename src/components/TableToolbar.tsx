import { useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setSearchQuery, setRows } from '@/store/slices/tableSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Upload, Download, Settings, Moon, Sun } from 'lucide-react';
import { ManageColumnsDialog } from './ManageColumnsDialog';
import { AddRowForm } from './AddRowForm'; // Add this import
import Papa from 'papaparse';
import { saveAs } from 'file-saver';
import { toast } from 'sonner';

export const TableToolbar = () => {
  const dispatch = useAppDispatch();
  const { rows, columns, searchQuery } = useAppSelector((state) => state.table);
  const [manageColumnsOpen, setManageColumnsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const handleSearch = (value: string) => {
    dispatch(setSearchQuery(value));
  };

  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const importedRows = results.data.map((row: any, index: number) => ({
            id: String(Date.now() + index),
            name: row.name || row.Name || '',
            email: row.email || row.Email || '',
            age: Number(row.age || row.Age) || 0,
            role: row.role || row.Role || '',
            department: row.department || row.Department || '',
            location: row.location || row.Location || '',
          }));

          // Validate imported data
          const invalidRows = importedRows.filter(
            (row) => !row.name || !row.email || !row.age || !row.role
          );

          if (invalidRows.length > 0) {
            toast.error(`Invalid CSV format: ${invalidRows.length} rows missing required fields (name, email, age, role)`);
            return;
          }

          dispatch(setRows(importedRows));
          toast.success(`Successfully imported ${importedRows.length} rows`);
        } catch (error) {
          toast.error('Failed to parse CSV file. Please check the format.');
        }
      },
      error: () => {
        toast.error('Failed to read CSV file');
      },
    });

    // Reset input
    event.target.value = '';
  };

  const handleExportCSV = () => {
    const visibleColumns = columns.filter((col) => col.visible);
    
    // Prepare data with only visible columns
    const exportData = rows.map((row) => {
      const exportRow: any = {};
      visibleColumns.forEach((col) => {
        exportRow[col.label] = row[col.id] ?? '';
      });
      return exportRow;
    });

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `table-export-${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Table exported successfully');
  };

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    document.documentElement.classList.toggle('dark', newTheme);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search all fields..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {/* Add Row Button - New Feature */}
        <AddRowForm />

        <Button
          variant="outline"
          onClick={toggleTheme}
          className="gap-2"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {isDark ? 'Light' : 'Dark'}
        </Button>

        <Button
          variant="outline"
          onClick={() => setManageColumnsOpen(true)}
          className="gap-2"
        >
          <Settings className="h-4 w-4" />
          Manage Columns
        </Button>

        <label htmlFor="csv-upload">
          <Button variant="outline" className="gap-2 cursor-pointer" asChild>
            <span>
              <Upload className="h-4 w-4" />
              Import CSV
            </span>
          </Button>
          <input
            id="csv-upload"
            type="file"
            accept=".csv"
            onChange={handleImportCSV}
            className="hidden"
          />
        </label>

        <Button
          variant="outline"
          onClick={handleExportCSV}
          className="gap-2"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <ManageColumnsDialog
        open={manageColumnsOpen}
        onOpenChange={setManageColumnsOpen}
      />
    </div>
  );
};