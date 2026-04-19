import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreHorizontal, Pencil, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../ui/Badge';
import Avatar from '../ui/Avatar';
import ConfirmDialog from '../ui/ConfirmDialog';
import IssueFormModal from './IssueFormModal';
import { formatRelative } from '../../utils/helpers';
import useIssueStore from '../../store/issueStore';
import toast from 'react-hot-toast';

export default function IssueRow({ issue }) {
  const navigate = useNavigate();
  const { deleteIssue, updateIssue } = useIssueStore();
  const [showMenu, setShowMenu] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showResolve, setShowResolve] = useState(false);
  const [showClose, setShowClose] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updating, setUpdating] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteIssue(issue.id);
      toast.success('Issue deleted');
    } catch { toast.error('Failed to delete'); }
    finally { setDeleting(false); setShowDelete(false); }
  };

  const handleStatusChange = async (status) => {
    setUpdating(true);
    try {
      await updateIssue(issue.id, { status });
      toast.success(`Marked as ${status}`);
    } catch { toast.error('Failed to update'); }
    finally { setUpdating(false); setShowResolve(false); setShowClose(false); }
  };

  const tags = issue.tags ? issue.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  return (
    <>
      <tr
        className="group hover:bg-brand-50/40 transition-colors cursor-pointer"
        onClick={() => navigate(`/issues/${issue.id}`)}
      >
        <td className="px-6 py-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-gray-900 group-hover:text-brand-600 transition-colors line-clamp-1">
              {issue.title}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              {tags.slice(0, 3).map((tag) => (
                <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md font-mono">
                  {tag}
                </span>
              ))}
              {tags.length > 3 && <span className="text-xs text-gray-400">+{tags.length - 3}</span>}
            </div>
          </div>
        </td>
        <td className="px-4 py-4 whitespace-nowrap">
          <StatusBadge status={issue.status} />
        </td>
        <td className="px-4 py-4 whitespace-nowrap">
          <PriorityBadge priority={issue.priority} />
        </td>
        <td className="px-4 py-4 whitespace-nowrap">
          {issue.assignee_name ? (
            <div className="flex items-center gap-2">
              <Avatar name={issue.assignee_name} color={issue.assignee_color} size="sm" />
              <span className="text-xs text-gray-600 max-w-[80px] truncate">{issue.assignee_name}</span>
            </div>
          ) : (
            <span className="text-xs text-gray-400 italic">Unassigned</span>
          )}
        </td>
        <td className="px-4 py-4 whitespace-nowrap text-xs text-gray-400">
          {formatRelative(issue.created_at)}
        </td>
        <td className="px-4 py-4 whitespace-nowrap">
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowMenu((v) => !v)}
              className="p-1.5 rounded-lg text-gray-300 hover:text-gray-600 hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100"
            >
              <MoreHorizontal size={16} />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-8 z-20 w-44 bg-white rounded-xl shadow-xl border border-gray-100 py-1 animate-scale-in">
                  <button onClick={() => { setShowEdit(true); setShowMenu(false); }} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                    <Pencil size={14} /> Edit
                  </button>
                  {issue.status !== 'resolved' && (
                    <button onClick={() => { setShowResolve(true); setShowMenu(false); }} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-emerald-600 hover:bg-emerald-50 transition-colors">
                      <CheckCircle size={14} /> Resolve
                    </button>
                  )}
                  {issue.status !== 'closed' && (
                    <button onClick={() => { setShowClose(true); setShowMenu(false); }} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                      <XCircle size={14} /> Close
                    </button>
                  )}
                  <hr className="my-1 border-gray-100" />
                  <button onClick={() => { setShowDelete(true); setShowMenu(false); }} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </td>
      </tr>

      <IssueFormModal isOpen={showEdit} onClose={() => setShowEdit(false)} issue={issue} />
      <ConfirmDialog
        isOpen={showDelete} onClose={() => setShowDelete(false)}
        onConfirm={handleDelete} isLoading={deleting}
        title="Delete Issue" confirmLabel="Delete"
        message={`Are you sure you want to permanently delete "${issue.title}"? This action cannot be undone.`}
      />
      <ConfirmDialog
        isOpen={showResolve} onClose={() => setShowResolve(false)}
        onConfirm={() => handleStatusChange('resolved')} isLoading={updating}
        title="Resolve Issue" confirmLabel="Mark Resolved" variant="warning"
        message={`Mark "${issue.title}" as resolved?`}
      />
      <ConfirmDialog
        isOpen={showClose} onClose={() => setShowClose(false)}
        onConfirm={() => handleStatusChange('closed')} isLoading={updating}
        title="Close Issue" confirmLabel="Close Issue" variant="warning"
        message={`Are you sure you want to close "${issue.title}"?`}
      />
    </>
  );
}
