"use client";

import { useEffect, useMemo, useState } from "react";
import { APPLICATION_STATUSES } from "@/data/applyOptions";

const STATUS_STYLE = {
  new: { color: "var(--gold)", background: "var(--gold-dim)" },
  contacted: { color: "#60a5fa", background: "rgba(96,165,250,0.12)" },
  enrolled: { color: "var(--success)", background: "var(--success-bg)" },
  declined: { color: "var(--muted)", background: "var(--navy-4)" },
};

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" }) : "—";

const CSV_COLUMNS = [
  ["createdAt", "Submitted"],
  ["fullName", "Full name"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["gender", "Gender"],
  ["dateOfBirth", "Date of birth"],
  ["educationLevel", "Education"],
  ["course", "Course"],
  ["centre", "Centre"],
  ["schedule", "Schedule"],
  ["referralSource", "Heard via"],
  ["offer", "Offer"],
  ["notes", "Notes"],
  ["status", "Status"],
  ["adminNote", "Admin note"],
];

const downloadCsv = (rows) => {
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [
    CSV_COLUMNS.map(([, h]) => cell(h)).join(","),
    ...rows.map((r) =>
      CSV_COLUMNS.map(([k]) =>
        cell(k === "dateOfBirth" && r[k] ? r[k].slice(0, 10) : r[k]),
      ).join(","),
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `applications-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
};

const StatusBadge = ({ status }) => (
  <span className="form-badge" style={STATUS_STYLE[status] || STATUS_STYLE.new}>
    {status}
  </span>
);

const ApplicationsSection = ({ applications, working, onUpdate, onDelete }) => {
  const [selectedId, setSelectedId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");

  const selected = applications.find((a) => a._id === selectedId) || null;

  useEffect(() => {
    setNote(selected?.adminNote || "");
  }, [selected?._id, selected?.adminNote]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter(
      (a) =>
        (statusFilter === "all" || a.status === statusFilter) &&
        (!q ||
          [a.fullName, a.email, a.phone, a.course].some((v) =>
            v?.toLowerCase().includes(q),
          )),
    );
  }, [applications, statusFilter, query]);

  const counts = useMemo(
    () =>
      applications.reduce((acc, a) => {
        acc[a.status] = (acc[a.status] || 0) + 1;
        return acc;
      }, {}),
    [applications],
  );

  const row = (label, value) => (
    <div className="preview-kv">
      <span className="preview-key" style={{ minWidth: 110 }}>{label}</span>
      <span className="preview-val">{value || "—"}</span>
    </div>
  );

  return (
    <div className="split">
      {/* List */}
      <div className="sidebar-panel">
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Applications</span>
            <span className="panel-count">{visible.length}</span>
          </div>
          <div style={{ padding: 8, display: "grid", gap: 8, borderBottom: "1px solid var(--border)" }}>
            <input
              className="field-input"
              placeholder="Search name, email, phone, course…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="field-input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses ({applications.length})</option>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s} ({counts[s] || 0})
                </option>
              ))}
            </select>
          </div>
          <div className="panel-body list-scroll">
            {visible.length === 0 ? (
              <div className="list-empty">No applications</div>
            ) : (
              visible.map((a) => (
                <button
                  key={a._id}
                  className={`list-item ${selectedId === a._id ? "selected" : ""}`}
                  onClick={() => setSelectedId(a._id)}
                >
                  <div className="list-item-main">
                    <div className="list-item-title">{a.fullName}</div>
                    <div className="list-item-slug" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {a.offer ? "★ " : ""}{a.course}
                    </div>
                  </div>
                  <StatusBadge status={a.status} />
                </button>
              ))
            )}
          </div>
          <div className="panel-delete-footer">
            <button
              className="btn btn-outline"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={() => downloadCsv(visible)}
              disabled={!visible.length}
            >
              Export {visible.length} to CSV
            </button>
          </div>
        </div>
      </div>

      {/* Detail */}
      <div className="form-panel">
        {!selected ? (
          <div className="list-empty" style={{ padding: "5rem 2rem" }}>
            Select an application to see the applicant’s details.
          </div>
        ) : (
          <>
            <div className="form-header">
              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                <StatusBadge status={selected.status} />
                <span className="form-title">{selected.fullName}</span>
              </div>
              <div className="form-header-right">
                <button
                  className="btn btn-danger btn-sm"
                  disabled={working}
                  onClick={async () => {
                    if (await onDelete(selected)) setSelectedId(null);
                  }}
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="form-body">
              <div className="form-section-label">Applicant</div>
              {row("Email", selected.email && <a href={`mailto:${selected.email}`} style={{ color: "var(--gold)" }}>{selected.email}</a>)}
              {row("Phone", selected.phone && (
                <>
                  <a href={`tel:${selected.phone}`} style={{ color: "var(--gold)" }}>{selected.phone}</a>
                  {" · "}
                  <a
                    href={`https://wa.me/${selected.phone.replace(/\D/g, "").replace(/^0/, "234")}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "var(--gold)" }}
                  >
                    WhatsApp
                  </a>
                </>
              ))}
              {row("Gender", selected.gender)}
              {row("Date of birth", selected.dateOfBirth?.slice(0, 10))}
              {row("Education", selected.educationLevel)}

              <div className="form-section">
                <div className="form-section-label">Course</div>
                {row("Course", selected.course)}
                {row("Centre", selected.centre)}
                {row("Schedule", selected.schedule)}
                {row("Heard via", selected.referralSource)}
                {row("Submitted", fmtDate(selected.createdAt))}
                {row("Offer", selected.offer && (
                  <strong style={{ color: "var(--gold)" }}>{selected.offer}</strong>
                ))}
                {selected.notes && (
                  <p className="preview-card" style={{ whiteSpace: "pre-wrap", fontSize: 13 }}>
                    {selected.notes}
                  </p>
                )}
              </div>

              <div className="form-section">
                <div className="form-section-label">Admissions</div>
                <div className="field-grid">
                  <label>
                    <span className="field-label">Status</span>
                    <select
                      className="field-input"
                      value={selected.status}
                      disabled={working}
                      onChange={(e) => onUpdate(selected._id, { status: e.target.value })}
                    >
                      {APPLICATION_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label className="span-2">
                    <span className="field-label">Internal note</span>
                    <textarea
                      className="field-input field-textarea"
                      rows={3}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="e.g. Called 12 Dec, wants weekend class, will pay in 2 instalments"
                    />
                  </label>
                </div>
                <button
                  className="btn btn-primary"
                  style={{ marginTop: 12 }}
                  disabled={working || note === (selected.adminNote || "")}
                  onClick={() => onUpdate(selected._id, { adminNote: note })}
                >
                  Save note
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ApplicationsSection;
