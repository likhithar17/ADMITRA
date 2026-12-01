import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import ExcelSyncModal from '../excel/ExcelSyncModal';

export default function Layout() {
  const [excelModalOpen, setExcelModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="flex h-screen w-full bg-[#F5F7FA] overflow-hidden">
      {/* Sidebar */}
      <Sidebar onOpenExcelSync={() => setExcelModalOpen(true)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header onOpenExcelSync={() => setExcelModalOpen(true)} />

        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet key={refreshKey} context={{ triggerRefresh: handleRefresh }} />
          </div>
        </main>
      </div>

      {/* Excel Sync Modal */}
      <ExcelSyncModal
        isOpen={excelModalOpen}
        onClose={() => setExcelModalOpen(false)}
        onRefresh={handleRefresh}
      />
    </div>
  );
}
