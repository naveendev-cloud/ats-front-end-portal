import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { ROUTES } from "@/constants/routes.constant";
import { ArrowLeft, Building, Check, Clock, MapPin, Share2 } from "lucide-react";
import Link from "next/link";

export default async function JobDetailPage({ params }) {
  const { slug } = await params;

  // Mock job record for presentation
  const job = {
    title: slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" "),
    department: "Engineering",
    location: "Mohali, Punjab (Hybrid)",
    type: "Full-time",
    experience: "4-7 years",
    description:
      "We are looking for an experienced software engineer to join our high-growth development team. You will architect scalable web services, collaborate with cross-functional product teams, and build modern digital solutions.",
    responsibilities: [
      "Design, implement, and maintain high-performance microservices and RESTful APIs.",
      "Work with React, Next.js, and modern CSS frameworks on user-facing applications.",
      "Optimize database queries, indexing, and transactional workflows.",
      "Participate in architecture reviews, code reviews, and automated testing.",
    ],
    requirements: [
      "4+ years of hands-on experience in full-stack software development.",
      "Strong proficiency in JavaScript/TypeScript, React/Next.js, and Node.js.",
      "Deep understanding of relational databases (MySQL/PostgreSQL) and indexing.",
      "Demonstrated ability to write clean, modular, and testable code.",
    ],
  };

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <div>
        <Link
          href={ROUTES.CAREERS}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-surface-500 hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to all open positions
        </Link>
      </div>

      {/* Title & Header Card */}
      <Card className="p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="brand">{job.department}</Badge>
              <Badge variant="neutral">{job.type}</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-surface-900 tracking-tight">
              {job.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-surface-500">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-surface-400" />
                {job.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-surface-400" />
                {job.experience} experience
              </span>
              <span className="flex items-center gap-1.5">
                <Building className="w-4 h-4 text-surface-400" />
                Suffescom Tech Park
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link href={ROUTES.JOB_APPLY(slug)}>
              <Button variant="primary" size="lg">
                Apply for this Position
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Job Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-surface-900 mb-2">About the Role</h2>
              <p className="text-sm text-surface-600 leading-relaxed">{job.description}</p>
            </div>

            <div className="border-t border-border pt-6">
              <h2 className="text-base font-bold text-surface-900 mb-3 break-words min-w-0">
                Key Deliverables & Duties
              </h2>
              <ul className="space-y-2.5">
                {job.responsibilities.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-surface-600">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border pt-6">
              <h2 className="text-base font-bold text-surface-900 mb-3">Candidate Requirements</h2>
              <ul className="space-y-2.5">
                {job.requirements.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-surface-600">
                    <Check className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>

        {/* Sidebar Sticky Apply Box */}
        <div className="space-y-4">
          <Card className="sticky top-24 p-5 space-y-4">
            <h3 className="text-sm font-bold text-surface-900">Ready to join our team?</h3>
            <p className="text-xs text-surface-500 leading-relaxed">
              Applications take only 2 to 3 minutes. Upload your CV/Resume and answer basic
              screening questions.
            </p>
            <Link href={ROUTES.JOB_APPLY(slug)} className="block">
              <Button variant="primary" size="md" className="w-full">
                Apply Now
              </Button>
            </Link>
            <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-surface-500">
              <span>Share this opportunity:</span>
              <button
                type="button"
                className="p-1.5 rounded-md hover:bg-surface-100 text-surface-600"
                aria-label="Share job link"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
