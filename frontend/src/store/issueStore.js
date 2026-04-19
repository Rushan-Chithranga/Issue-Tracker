import { create } from 'zustand';
import api from '../utils/api';

const useIssueStore = create((set, get) => ({
  issues: [],
  currentIssue: null,
  statusCounts: { open: 0, in_progress: 0, resolved: 0, closed: 0 },
  pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
  filters: { search: '', status: '', priority: '', severity: '', sort: 'created_at', order: 'desc' },
  isLoading: false,
  isDetailLoading: false,
  users: [],

  setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters }, })),

  fetchIssues: async (page = 1) => {
    set({ isLoading: true });
    const { filters } = get();
    const params = new URLSearchParams({ page, limit: 10, ...filters });
    // Remove empty params
    [...params.entries()].forEach(([k, v]) => { if (!v) params.delete(k); });
    const { data } = await api.get(`/issues?${params}`);
    set({
      issues: data.issues,
      statusCounts: data.statusCounts,
      pagination: data.pagination,
      isLoading: false,
    });
  },

  fetchIssue: async (id) => {
    set({ isDetailLoading: true });
    const { data } = await api.get(`/issues/${id}`);
    set({ currentIssue: { ...data.issue, comments: data.comments }, isDetailLoading: false });
    return data;
  },

  createIssue: async (payload) => {
    const { data } = await api.post('/issues', payload);
    await get().fetchIssues(1);
    return data.issue;
  },

  updateIssue: async (id, payload) => {
    const { data } = await api.put(`/issues/${id}`, payload);
    set((s) => ({
      issues: s.issues.map((i) => (i.id === id ? data.issue : i)),
      currentIssue: s.currentIssue?.id === id ? { ...s.currentIssue, ...data.issue } : s.currentIssue,
    }));
    await get().fetchIssues(get().pagination.page);
    return data.issue;
  },

  deleteIssue: async (id) => {
    await api.delete(`/issues/${id}`);
    set((s) => ({ issues: s.issues.filter((i) => i.id !== id) }));
    await get().fetchIssues(1);
  },

  addComment: async (issueId, content) => {
    const { data } = await api.post(`/issues/${issueId}/comments`, { content });
    set((s) => ({
      currentIssue: s.currentIssue
        ? { ...s.currentIssue, comments: [...(s.currentIssue.comments || []), data.comment] }
        : s.currentIssue,
    }));
    return data.comment;
  },

  fetchUsers: async () => {
    const { data } = await api.get('/issues/users');
    set({ users: data.users });
  },

  exportIssues: async (format = 'json') => {
    const res = await api.get(`/issues/export?format=${format}`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `issues.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  },
}));

export default useIssueStore;
