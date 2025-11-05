import { Provider } from 'react-redux';
import { store } from '@/store/store';
import { TableToolbar } from '@/components/TableToolbar';
import { DataTable } from '@/components/DataTable';
import { TablePagination } from '@/components/TablePagination';
import { Database } from 'lucide-react';

const Index = () => {
  return (
    <Provider store={store}>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto py-8 px-4">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Database className="h-6 w-6 text-primary" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight">Data Table Manager</h1>
            </div>
            <p className="text-muted-foreground">
              Manage your data with sorting, filtering, and CSV import/export capabilities
            </p>
          </div>

          <div className="space-y-6">
            <TableToolbar />
            <DataTable />
            <TablePagination />
          </div>
        </div>
      </div>
    </Provider>
  );
};

export default Index;
