import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Clock, CheckCircle2, XCircle, TrendingUp, Plus, ArrowRight } from 'lucide-react';
import useIssueStore from '../store/issueStore';
import useAuthStore from '../store/authStore';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge';
import { formatRelative } from '../utils/helpers';
import { SkeletonCard } from '../components/ui/Skeleton';

const StatCard = ({ label, value, icon: Icon, color, bg, onClick }) => (
  <button
    onClick={onClick}
    className="card p-6 text-left hover:shadow-soft transition-all duration-200 hover:-translate-y-0.5 group w-full"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center`}>
        <Icon size={20} className={color} strokeWidth={2} />
      </div>
      <ArrowRight size={16} className="text-gray-300 group-hover:text-brand-400 group-hover:translate-x-0.5 transition-all" />
    </div>
    <p className="text-3xl font-bold text-gray-900 mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{value}</p>
    <p className="text-sm text-gray-500 font-medium">{label}</p>
  </button>
);

export default function DashboardPage() {
  const { issues, statusCounts, isLoading, fetchIssues, pagination } = useIssueStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchIssues(1);
  }, []);

  const stats = [
    { label: 'Open Issues', value: statusCounts.open || 0, icon: AlertCircle, color: 'text-blue-600', bg: 'bg-blue-50', status: 'open' },
    { label: 'In Progress', value: statusCounts.in_progress || 0, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', status: 'in_progress' },
    { label: 'Resolved', value: statusCounts.resolved || 0, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', status: 'resolved' },
    { label: 'Closed', value: statusCounts.closed || 0, icon: XCircle, color: 'text-gray-500', bg: 'bg-gray-100', status: 'closed' },
  ];

  const total = Object.values(statusCounts).reduce((a, b) => Number(a) + Number(b), 0);
  const resolvedPct = total ? Math.round(((statusCounts.resolved || 0) / total) * 100) : 0;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-brand-500 font-semibold mb-1">Dashboard</p>
        <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
          {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's what's happening with your issues today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <StatCard
            key={s.label}
            {...s}
            onClick={() => {
              navigate(`/issues?status=${s.status}`);
            }}
          />
        ))}
      </div>

      {/* Progress bar */}
      <div className="card p-6 mb-8">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-brand-500" />
            <h3 className="font-semibold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Resolution Rate</h3>
          </div>
          <span className="text-2xl font-bold text-brand-600" style={{ fontFamily: 'Syne, sans-serif' }}>{resolvedPct}%</span>
        </div>
        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full transition-all duration-700"
            style={{ width: `${resolvedPct}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">{statusCounts.resolved || 0} of {total} issues resolved</p>
      </div>

      {/* Recent Issues */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Recent Issues</h3>
          <button onClick={() => navigate('/issues')} className="text-sm text-brand-500 hover:text-brand-700 font-semibold flex items-center gap-1">
            View all <ArrowRight size={14} />
          </button>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-3">
            {[...Array(5)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : issues.length === 0 ? (
          <div className="py-16 flex flex-col items-center gap-3 text-center">
            <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center">
              <Plus size={24} className="text-brand-400" />
            </div>
            <p className="font-semibold text-gray-700">No issues yet</p>
            <p className="text-sm text-gray-400">Create your first issue using the button in the sidebar</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {issues.slice(0, 8).map((issue) => (
              <div
                key={issue.id}
                onClick={() => navigate(`/issues/${issue.id}`)}
                className="flex items-center gap-4 px-6 py-4 hover:bg-brand-50/40 cursor-pointer transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{issue.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatRelative(issue.created_at)}</p>
                </div>
                <StatusBadge status={issue.status} />
                <PriorityBadge priority={issue.priority} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
