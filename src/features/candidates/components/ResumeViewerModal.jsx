"use client";

import Button from "@/components/ui/Button";
import { downloadResumeFile, openResumeInNewTab, useResumePreviewUrl } from "@/utils/resumeBlob";
import { Download, ExternalLink, FileText, Maximize2, X } from "lucide-react";
import { useEffect } from "react";
import { useSelector } from "react-redux";

export default function ResumeViewerModal({
  isOpen,
  onClose,
  candidateId,
  candidateName = "Candidate",
  resumeUrl,
}) {
  const token = useSelector(
    (state) =>
      state.auth?.token ||
      (typeof window !== "undefined" ? localStorage.getItem("ats_auth_token") : ""),
  );

  const isDocx =
    resumeUrl?.toLowerCase().endsWith(".docx") || resumeUrl?.toLowerCase().endsWith(".doc");

  const {
    previewUrl,
    isLoading,
    error: previewError,
  } = useResumePreviewUrl(candidateId, Boolean(isOpen && candidateId && !isDocx), token);

  const { previewUrl, isLoading, error: previewError } = useResumePreviewUrl(
    candidateId,
    Boolean(isOpen && candidateId && !isDocx),
    token,
  );

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (candidateId) {
      void downloadResumeFile(candidateId, candidateName, token);
    }
  };

  const handleOpenNewTab = () => {
    if (candidateId) {
      void openResumeInNewTab(candidateId, token);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-slate-200/80 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Modal Top Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600-50 text-blue-600 flex items-center justify-center border border-brand/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-tight">
                {candidateName} &mdash; Resume Preview
              </h3>
              <p className="text-xs text-slate-500 font-mono mt-0.5">{fileName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenNewTab}
              className="text-xs cursor-pointer inline-flex items-center gap-1.5"
              title="Open in new window"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open in Tab</span>
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={handleDownload}
              className="text-xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </Button>

            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body / Viewer */}
        <div className="relative flex-1 bg-slate-100 p-4 min-h-[500px] flex flex-col items-center justify-center">
          {isDocx ? (
            <div className="text-center p-8 max-w-md bg-white rounded-xl border border-slate-200/80 shadow-2xs space-y-4">
              <FileText className="w-12 h-12 text-blue-600 mx-auto" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900">Word Document (.docx)</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Microsoft Word documents cannot be previewed natively in the browser. Please
                  download the file to view locally.
                </p>
              </div>
              <Button variant="primary" size="md" onClick={handleDownload} className="w-full">
                <Download className="w-4 h-4 mr-1.5" />
                Download Document
              </Button>
            </div>
          ) : (
            <>
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-50/80 z-10">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
                    <span className="text-xs text-slate-500 font-medium">
                      Loading resume preview...
                    </span>
                  </div>
                </div>
              )}
              {previewError ? (
                <div className="flex items-center justify-center h-full min-h-[580px] text-sm text-rose-600">
                  {previewError}
                </div>
              ) : previewUrl ? (
                <iframe
                  src={previewUrl}
                  title={`${candidateName} Resume`}
                  className="w-full h-full min-h-[580px] rounded-xl border border-slate-200/80 bg-white shadow-2xs"
                />
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
