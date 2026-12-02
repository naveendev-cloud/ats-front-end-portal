"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import { ROLES } from "@/constants/permissions.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import {
  useGetEmailLogsQuery,
  useGetEmailTemplatesQuery,
  useUpdateEmailTemplateMutation,
} from "@/store/api/notificationsApi";
import { selectCurrentRole, selectCurrentUser } from "@/store/slices/authSlice";
import { Mail, Pencil, X } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";

function EmailTemplatesContent() {
  const user = useSelector(selectCurrentUser);
  const currentRole = useSelector(selectCurrentRole) || user?.role || ROLES.HR;
  const isAdmin = currentRole === ROLES.ADMIN;

  const { data: templates = [], isLoading: loadingTemplates } = useGetEmailTemplatesQuery();
  const { data: logs = [], isLoading: loadingLogs } = useGetEmailLogsQuery(30);
  const [updateTemplate, { isLoading: isSaving }] = useUpdateEmailTemplateMutation();

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ subject: "", body: "" });
  const [feedback, setFeedback] = useState(null);

  const notify = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await updateTemplate({
        key: editing.key,
        subject: form.subject,
        body: form.body,
      }).unwrap();
      setEditing(null);
      notify("success", "Email template updated successfully.");
    } catch (err) {
      notify("error", err?.data?.error?.message || "Failed to update template.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Email Templates &amp; Queue Logs
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Automated BullMQ + SES notifications for candidate confirmations and interview invites.
        </p>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Templates Grid */}
      <div className="grid grid-cols-1 gap-4">
        {loadingTemplates ? (
          <Card className="p-6 text-xs text-slate-500">Loading templates...</Card>
        ) : (
          templates.map((tpl) => (
            <Card key={tpl.id} className="p-5 border border-slate-200 bg-white rounded-xl space-y-2">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-mono">{tpl.key}</h3>
                </div>
                {isAdmin && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditing(tpl);
                      setForm({ subject: tpl.subject, body: tpl.body });
                    }}
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1" />
                    Edit Template
                  </Button>
                )}
              </div>
              <p className="text-xs font-semibold text-slate-800">Subject: {tpl.subject}</p>
              <pre className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3 whitespace-pre-wrap font-sans">
                {tpl.body}
              </pre>
              {Array.isArray(tpl.variables) && tpl.variables.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tpl.variables.map((v) => (
                    <span
                      key={v}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200"
                    >
                      {`{{${v}}}`}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      {/* Recent Email Logs */}
      <Card className="p-5 border border-slate-200 bg-white rounded-xl space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Recent Email Delivery Logs</h2>
        {loadingLogs ? (
          <p className="text-xs text-slate-500">Loading email logs...</p>
        ) : logs.length === 0 ? (
          <p className="text-xs text-slate-500">No emails queued or sent yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden text-xs">
            {logs.map((entry) => (
              <div key={entry.id} className="p-3 flex items-center justify-between gap-4 bg-white">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">{entry.subject}</div>
                  <div className="text-slate-500 font-mono">
                    {entry.recipient} · {entry.template_key}
                  </div>
                </div>
                <Badge variant={entry.status === "sent" ? "success" : "danger"}>
                  {entry.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 font-mono">{editing.key}</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject *</label>
                <Input
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Body *</label>
                <textarea
                  rows={6}
                  required
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Template"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}

export default function EmailTemplatesPage() {
  return (
    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.HR]}>
      <EmailTemplatesContent />
    </ProtectedRoute>
  );
}

