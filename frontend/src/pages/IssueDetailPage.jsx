import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, CheckCircle, XCircle, Send, MessageSquare, Calendar, User } from 'lucide-react';
import toast from 'react-hot-toast';
import useIssueStore from '../store/issueStore';
import useAuthStore from '../store/authStore';
import { StatusBadge, PriorityBadge, SeverityBadge } from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import IssueFormModal from '../components/issues/IssueFormModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { formatDate, formatRelative } from '../utils/helpers';

export default function IssueDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentIssue, isDetailLoading, fetchIssue, deleteIssue, updateIssue, addComment } = useIssueStore();
  const { user } = useAuthStore();
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showResolve, setShowResolve] = useState(false);
  const [showClose, setShowClose] = useState(false);
  const [comment, setComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => { fetchIssue(id); }, [id]);

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await deleteIssue(id);
      toast.success('Issue deleted');
      navigate('/issues');
    } catch { toast.error('Failed to delete'); }
    finally { setActionLoading(false); }
  };

  const handleStatus = async (status) => {
    setActionLoading(true);
    try {
      await updateIssue(id, { status });
      await fetchIssue(id);
      toast.success(`Issue marked as ${status}`);
      setShowResolve(false);
      setShowClose(false);
    } catch { toast.error('Failed to update status'); }
    finally { setActionLoading(false); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingComment(true);
    try {
      await addComment(id, comment.trim());
      setComment('');
      toast.success('Comment added');
    } catch { toast.error('Failed to add comment'); }
    finally { setSubmittingComment(false); }
  };

  if (isDetailLoading || !currentIssue) {
    return (
      <div className="p-8 max-w-5xl mx-auto">
        <div className="skeleton h-8 w-32 rounded mb-6" />
        <div className="card p-6 space-y-4">
          <div className="skeleton h-8 rounded w-3/4" />
          <div className="skeleton h-4 rounded w-full" />
          <div className="skeleton h-4 rounded w-2/3" />
        </div>
      </div>
    );
  }

  const issue = currentIssue;
  const tags = issue.tags ? issue.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  return (
    <div className="p-8 max-w-5xl mx-auto animate-fade-in">
      {/* Back */}
      <button onClick={() => navigate('/issues')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-brand-600 mb-6 transition-colors group">
        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        Back to Issues
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Issue header */}
          <div className="card p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs text-gray-400 font-mono mb-1">#{issue.id}</p>
                <h1 className="text-2xl font-bold text-gray-900 leading-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {issue.title}
                </h1>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => setShowEdit(true)} className="p-2 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors" title="Edit">
                  <Pencil size={16} />
                </button>
                <button onClick={() => setShowDelete(true)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-5">
              <StatusBadge status={issue.status} />
              <PriorityBadge priority={issue.priority} />
              <SeverityBadge severity={issue.severity} />
              {tags.map((tag) => (
                <span key={tag} className="badge bg-gray-100 text-gray-600 font-mono text-xs">{tag}</span>
              ))}
            </div>

            {issue.description ? (
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{issue.description}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic">No description provided.</p>
            )}

            {/* Action buttons */}
            {issue.status !== 'resolved' && issue.status !== 'closed' && (
              <div className="flex gap-2 mt-5 pt-5 border-t border-gray-100">
                <button onClick={() => setShowResolve(true)} className="btn-secondary text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300 gap-2 text-sm">
                  <CheckCircle size={15} /> Mark Resolved
                </button>
                <button onClick={() => setShowClose(true)} className="btn-secondary text-gray-600 gap-2 text-sm">
                  <XCircle size={15} /> Close Issue
                </button>
              </div>
            )}
          </div>

          {/* Comments */}
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
              <MessageSquare size={16} className="text-brand-500" />
              <h3 className="font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>
                Comments <span className="text-gray-400 font-normal text-sm ml-1">({issue.comments?.length || 0})</span>
              </h3>
            </div>

            {issue.comments?.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {issue.comments.map((c) => (
                  <div key={c.id} className="px-6 py-4 flex gap-4">
                    <Avatar name={c.author_name} color={c.author_color} size="sm" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-gray-900">{c.author_name}</span>
                        <span className="text-xs text-gray-400">{formatRelative(c.created_at)}</span>
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{c.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center">
                <MessageSquare size={24} className="text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No comments yet</p>
              </div>
            )}

            {/* Add comment */}
            <form onSubmit={handleComment} className="px-6 py-4 border-t border-gray-100 bg-surface-50">
              <div className="flex gap-3">
                <Avatar name={user?.name} color={user?.avatar_color} size="sm" />
                <div className="flex-1">
                  <textarea
                    className="input resize-none text-sm"
                    rows={2}
                    placeholder="Add a comment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && e.ctrlKey) handleComment(e); }}
                  />
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-xs text-gray-400">Ctrl+Enter to submit</p>
                    <button type="submit" disabled={!comment.trim() || submittingComment} className="btn-primary text-xs py-2 px-3 gap-1.5">
                      <Send size={13} /> {submittingComment ? 'Sending...' : 'Comment'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-5 space-y-4">
            <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wider">Details</h3>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-400 mb-1">Reporter</p>
                <div className="flex items-center gap-2">
                  <Avatar name={issue.creator_name} color={issue.creator_color} size="sm" />
                  <span className="text-sm font-medium text-gray-800">{issue.creator_name}</span>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-400 mb-1">Assignee</p>
                {issue.assignee_name ? (
                  <div className="flex items-center gap-2">
                    <Avatar name={issue.assignee_name} color={issue.assignee_color} size="sm" />
                    <span className="text-sm font-medium text-gray-800">{issue.assignee_name}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center">
                      <User size={13} className="text-gray-400" />
                    </div>
                    <span className="text-sm text-gray-400 italic">Unassigned</span>
                  </div>
                )}
              </div>

              <hr className="border-gray-100" />

              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Calendar size={13} className="text-gray-400" />
                <span>Created {formatDate(issue.created_at)}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Calendar size={13} className="text-gray-400" />
                <span>Updated {formatDate(issue.updated_at)}</span>
              </div>

              {issue.resolved_at && (
                <div className="flex items-center gap-2 text-xs text-emerald-600">
                  <CheckCircle size={13} />
                  <span>Resolved {formatDate(issue.resolved_at)}</span>
                </div>
              )}
            </div>
          </div>

          {issue.resolution_note && (
            <div className="card p-5 bg-emerald-50 border-emerald-100">
              <h4 className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-2">Resolution Note</h4>
              <p className="text-sm text-emerald-800 leading-relaxed">{issue.resolution_note}</p>
            </div>
          )}
        </div>
      </div>

      <IssueFormModal isOpen={showEdit} onClose={() => { setShowEdit(false); fetchIssue(id); }} issue={issue} />
      <ConfirmDialog isOpen={showDelete} onClose={() => setShowDelete(false)} onConfirm={handleDelete} isLoading={actionLoading}
        title="Delete Issue" message={`Permanently delete "${issue.title}"? This cannot be undone.`} confirmLabel="Delete" />
      <ConfirmDialog isOpen={showResolve} onClose={() => setShowResolve(false)} onConfirm={() => handleStatus('resolved')} isLoading={actionLoading}
        title="Resolve Issue" message={`Mark "${issue.title}" as resolved?`} confirmLabel="Mark Resolved" variant="warning" />
      <ConfirmDialog isOpen={showClose} onClose={() => setShowClose(false)} onConfirm={() => handleStatus('closed')} isLoading={actionLoading}
        title="Close Issue" message={`Close "${issue.title}"? It will no longer be active.`} confirmLabel="Close Issue" variant="warning" />
    </div>
  );
}
