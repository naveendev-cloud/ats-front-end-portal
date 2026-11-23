"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ApplicationFormPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug || "";

  useEffect(() => {
    if (slug) {
      router.replace(`/jobs/${slug}`);
    } else {
      router.replace("/careers");
    }
  }, [slug, router]);

  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
    </div>
  );
}
