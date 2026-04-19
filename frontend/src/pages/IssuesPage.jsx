import { useEffect, useState } from 'react';
import { Download, Plus, FileJson, FileText } from 'lucide-react';
import useIssueStore from '../store/issueStore';
import IssueFilters from '../components/issues/IssueFilters';
import IssueRow from '../components/issues/IssueRow';
import Pagination from '../components/issues/Pagination';
import IssueFormModal from '../components/issues/IssueFormModal';
import { SkeletonRow } from '../components/ui/Skeleton';
import toast from 'react-hot-toast';

export default function IssuesPage() {
  const { issues, pagination, isLoading, fetchIssues, exportIssues } = useIssueStore();
  const [showNew, setShowNew] = useState(false);
  const [showExport, setShowExport] = useState(false);

  useEffect(() => { fetchIssues(1); }, []);

  const handleExport = async (format) => {
    try {
      await exportIssues(format);
      toast.success(`Exported as ${format.toUpperCase()}`);
      setShowExport(false);
    } catch {
      toast.error('Export failed');
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-sm text-brand-500 font-semibold mb-1">Issue Tracker</p>
          <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>All Issues</h1>
          <p className="text-gray-500 mt-1">{pagination.total} total issues</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Export */}
          <div className="relative">
            <button onClick={() => setShowExport((v) => !v)} className="btn-secondary">
              <Download size={15} /> Export
            </button>
            {showExport && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowExport(false)} />
                <div className="absolute right-0 top-11 z-20 w-40 bg-white rounded-xl shadow-xl border border-gray-100 py-1 animate-scale-in">
                  <button onClick={() => handleExport('json')} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                    <FileJson size={14} className="text-brand-500" /> JSON
                  </button>
                  <button onClick={() => handleExport('csv')} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                    <FileText size={14} className="text-emerald-500" /> CSV
                  </button>
                </div>
              </>
            )}
          </div>
          <button onClick={() => setShowNew(true)} className="btn-primary">
            <Plus size={16} strokeWidth={2.5} /> New Issue
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-5">
        <IssueFilters />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-surface-100">
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Issue</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Assignee</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-4 py-3.5 w-12" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                [...Array(8)].map((_, i) => <tr key={i}><td colSpan={6}><SkeletonRow /></td></tr>)
              ) : issues.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="py-20 text-center">
                      <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Plus size={24} className="text-brand-400" />
                      </div>
                      <p className="font-semibold text-gray-700 mb-1">No issues found</p>
                      <p className="text-sm text-gray-400">Try adjusting your filters or create a new issue</p>
                    </div>
                  </td>
                </tr>
              ) : (
                issues.map((issue) => <IssueRow key={issue.id} issue={issue} />)
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 border-t border-gray-100">
          <Pagination pagination={pagination} onPage={fetchIssues} />
        </div>
      </div>

      <IssueFormModal isOpen={showNew} onClose={() => setShowNew(false)} />
    </div>
  );
}
