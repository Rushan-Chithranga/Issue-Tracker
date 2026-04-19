import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Modal from "../ui/Modal";
import useIssueStore from "../../store/issueStore";

const FIELD = ({ label, children }) => (
  <div>
    <label className="label">{label}</label>
    {children}
  </div>
);

export default function IssueFormModal({ isOpen, onClose, issue }) {
  const { createIssue, updateIssue, fetchUsers, users } = useIssueStore();
  const isEdit = !!issue;

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    severity: "moderate",
    status: "open",
    assigned_to: "",
    tags: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
      if (issue) {
        setForm({
          title: issue.title || "",
          description: issue.description || "",
          priority: issue.priority || "medium",
          severity: issue.severity || "moderate",
          status: issue.status || "open",
          assigned_to: issue.assigned_to || "",
          tags: issue.tags || "",
        });
      } else {
        setForm({
          title: "",
          description: "",
          priority: "medium",
          severity: "moderate",
          status: "open",
          assigned_to: "",
          tags: "",
        });
      }
    }
  }, [isOpen, issue]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Title is required");
    setLoading(true);
    try {
      const payload = {
        ...form,
        assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
      };
      if (isEdit) {
        await updateIssue(issue.id, payload);
        toast.success("Issue updated!");
      } else {
        await createIssue(payload);
        toast.success("Issue created!");
      }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const selectClass = "input text-sm";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Issue" : "Create New Issue"}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FIELD label="Title *">
          <input
            className="input"
            placeholder="Brief, descriptive title..."
            value={form.title}
            onChange={set("title")}
            maxLength={255}
          />
        </FIELD>

        <FIELD label="Description">
          <textarea
            className="input resize-none"
            rows={4}
            placeholder="Describe the issue in detail..."
            value={form.description}
            onChange={set("description")}
          />
        </FIELD>

        <div className="grid grid-cols-2 gap-4">
          <FIELD label="Priority">
            <select
              className={selectClass}
              value={form.priority}
              onChange={set("priority")}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </FIELD>

          <FIELD label="Severity">
            <select
              className={selectClass}
              value={form.severity}
              onChange={set("severity")}
            >
              <option value="minor">Minor</option>
              <option value="moderate">Moderate</option>
              <option value="major">Major</option>
              <option value="critical">Critical</option>
            </select>
          </FIELD>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {isEdit && (
            <FIELD label="Status">
              <select
                className={selectClass}
                value={form.status}
                onChange={set("status")}
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </FIELD>
          )}

          <FIELD label="Assign To">
            <select
              className={selectClass}
              value={form.assigned_to}
              onChange={set("assigned_to")}
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </FIELD>
        </div>

        <FIELD label="Tags (comma separated)">
          <input
            className="input"
            placeholder="bug, frontend, urgent..."
            value={form.tags}
            onChange={set("tags")}
          />
        </FIELD>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1 justify-center"
          >
            {loading ? "Saving..." : isEdit ? "Save Changes" : "Create Issue"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
