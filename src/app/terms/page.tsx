import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";

export const metadata: Metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <PageContainer className="py-10 sm:py-14">
      <div className="mx-auto max-w-3xl space-y-4 rounded-[18px] border border-border bg-surface p-6 sm:p-10">
        <h1 className="text-3xl font-bold text-text">Terms of Service (MVP Draft)</h1>
        <p className="text-sm text-muted">
          Draft terms for the Afaq Foods MVP ordering platform.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-text">
          <li>All prices are displayed in Pakistani Rupees (PKR) and verified on the server at checkout.</li>
          <li>Home delivery is available only for configured delivery sectors.</li>
          <li>Online payment in this MVP is a non-transactional demonstration; no real money is transferred.</li>
        </ul>
      </div>
    </PageContainer>
  );
}
