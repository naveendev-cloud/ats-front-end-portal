import { useEffect, useState } from "react";

function buildAuthHeaders(token) {
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchResumeBlobUrl(candidateId, token, { download = false } = {}) {
  const endpoint = `/api/v1/candidates/${candidateId}/resume${download ? "?download=1" : ""}`;
  const response = await fetch(endpoint, {
    headers: buildAuthHeaders(token),
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch resume (${response.status})`);
  }
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

export async function downloadResumeFile(candidateId, candidateName, token) {
  const objectUrl = await fetchResumeBlobUrl(candidateId, token, { download: true });
  try {
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `${(candidateName || "Candidate").replace(/\s+/g, "_")}_Resume.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}

export async function openResumeInNewTab(candidateId, token) {
  const objectUrl = await fetchResumeBlobUrl(candidateId, token);
  window.open(objectUrl, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}

export function useResumePreviewUrl(candidateId, enabled, token) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled || !candidateId) {
      setPreviewUrl("");
      setIsLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();
    let objectUrl = "";
    setIsLoading(true);
    setError("");
    setPreviewUrl("");

    fetch(`/api/v1/candidates/${candidateId}/resume`, {
      headers: buildAuthHeaders(token),
      credentials: "include",
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load resume preview.");
        return res.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setError("Unable to load resume preview.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [candidateId, enabled, token]);

  return { previewUrl, isLoading, error };
}

