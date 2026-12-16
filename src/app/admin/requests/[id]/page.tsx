import type { Metadata } from "next";
import { Suspense } from "react";
import { contentReports, revealRequests } from "@/data/mock-admin";
import { ReportPage } from "@/features/admin/report-page";
import { RevealRequestPage } from "@/features/admin/reveal-request";

type Params = PageProps<"/admin/requests/[id]">["params"];

/**
 * A Reveal After Passing request, or a reported comment or memory: one page each. Every report's address starts with
 * "report-", the sample ones and those sent from the family app.
 */
const isReport = (id: string) => id.startsWith("report-");

export function generateStaticParams() {
  return [...revealRequests, ...contentReports].map((request) => ({ id: request.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  return { title: isReport(id) ? "Report" : "Reveal After Passing" };
}

export default function RequestPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <Request params={params} />
    </Suspense>
  );
}

async function Request({ params }: { params: Params }) {
  const { id } = await params;
  return isReport(id) ? <ReportPage id={id} /> : <RevealRequestPage id={id} />;
}
