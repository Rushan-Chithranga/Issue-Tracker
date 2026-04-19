import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import IssueFormModal from '../issues/IssueFormModal';

export default function AppLayout() {
  const [showNewIssue, setShowNewIssue] = useState(false);

  return (
    <div className="flex min-h-screen bg-surface-50">
      <Sidebar onNewIssue={() => setShowNewIssue(true)} />
      <main className="flex-1 min-w-0 overflow-auto">
        <Outlet />
      </main>
      <IssueFormModal
        isOpen={showNewIssue}
        onClose={() => setShowNewIssue(false)}
      />
    </div>
  );
}
