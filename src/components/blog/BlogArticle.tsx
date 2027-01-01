import type { ReactElement } from "react";
import { notFound } from "next/navigation";
import { AfterHoursCallsContractorsArticle } from "@/components/blog/AfterHoursCallsContractorsArticle";
import { AiAgentCostControlsArticle } from "@/components/blog/AiAgentCostControlsArticle";
import { AiAgentsTookOver2026FiveEverydayJobs2027Article } from "@/components/blog/AiAgentsTookOver2026FiveEverydayJobs2027Article";
import { AiGot84PercentCheaperIn2026Article } from "@/components/blog/AiGot84PercentCheaperIn2026Article";
import { AiModelRetirementNov30BusinessChecklistArticle } from "@/components/blog/AiModelRetirementNov30BusinessChecklistArticle";
import { AiOutboundCallbacksWhatToSettleFirstArticle } from "@/components/blog/AiOutboundCallbacksWhatToSettleFirstArticle";
import { AiPhoneAgentChangedOvernightArticle } from "@/components/blog/AiPhoneAgentChangedOvernightArticle";
import { AiPullReportsFromVendorPortalsArticle } from "@/components/blog/AiPullReportsFromVendorPortalsArticle";
import { AiSecurityForAiEmployeesArticle } from "@/components/blog/AiSecurityForAiEmployeesArticle";
import { AiSortsLeadsServiceRequestsArticle } from "@/components/blog/AiSortsLeadsServiceRequestsArticle";
import { AiToolCleanupChecklistArticle } from "@/components/blog/AiToolCleanupChecklistArticle";
import { AiVoiceAgentSmallBusinessArticle } from "@/components/blog/AiVoiceAgentSmallBusinessArticle";
import { AutomationRoiAnalysisArticle } from "@/components/blog/AutomationRoiAnalysisArticle";
import { CaliforniaLawFirmAiReceptionistArticle } from "@/components/blog/CaliforniaLawFirmAiReceptionistArticle";
import { ComparingAiConsultantsWhatYouAreBuyingArticle } from "@/components/blog/ComparingAiConsultantsWhatYouAreBuyingArticle";
import { DontChaseEveryNewAiModelArticle } from "@/components/blog/DontChaseEveryNewAiModelArticle";
import { HuggingFaceGithubExplainedArticle } from "@/components/blog/HuggingFaceGithubExplainedArticle";
import { LawFirmAiDataStorageCheckArticle } from "@/components/blog/LawFirmAiDataStorageCheckArticle";
import { LawFirmCaseStatusUpdatesArticle } from "@/components/blog/LawFirmCaseStatusUpdatesArticle";
import { LawFirmMissedCallsArticle } from "@/components/blog/LawFirmMissedCallsArticle";
import { MastermindHybridAiArticle } from "@/components/blog/MastermindHybridAiArticle";
import { MonthlyAutomationCheckUpArticle } from "@/components/blog/MonthlyAutomationCheckUpArticle";
import { NvidiaAiAgentSafetyArticle } from "@/components/blog/NvidiaAiAgentSafetyArticle";
import { OfficeProceduresAiInstructionsArticle } from "@/components/blog/OfficeProceduresAiInstructionsArticle";
import { PickFirstAiProjectArticle } from "@/components/blog/PickFirstAiProjectArticle";
import { QuestionsBeforeHiringAiDeveloperArticle } from "@/components/blog/QuestionsBeforeHiringAiDeveloperArticle";
import { WeeklyReportDownloadRebuildArticle } from "@/components/blog/WeeklyReportDownloadRebuildArticle";
import { UseMoreAiPayTheSameOrLessArticle } from "@/components/blog/UseMoreAiPayTheSameOrLessArticle";
import { WhatAiReallyCostsPerTaskArticle } from "@/components/blog/WhatAiReallyCostsPerTaskArticle";
import { WhatShouldYourBusinessAiBeAllowedToDoArticle } from "@/components/blog/WhatShouldYourBusinessAiBeAllowedToDoArticle";
import { WhenAiAgentsDontStopArticle } from "@/components/blog/WhenAiAgentsDontStopArticle";
import { ZapierWebhooksAiAgentsArticle } from "@/components/blog/ZapierWebhooksAiAgentsArticle";
import type { BlogPost } from "@/lib/blog";

export function blogArticleElement(post: BlogPost): ReactElement | null {
  switch (post.slug) {
    case "dont-chase-every-new-ai-model":
      return <DontChaseEveryNewAiModelArticle post={post} />;
    case "ai-got-84-percent-cheaper-in-2026":
      return <AiGot84PercentCheaperIn2026Article post={post} />;
    case "ai-agents-took-over-2026-five-everyday-jobs-2027":
      return (
        <AiAgentsTookOver2026FiveEverydayJobs2027Article post={post} />
      );
    case "use-more-ai-pay-the-same-or-less":
      return <UseMoreAiPayTheSameOrLessArticle post={post} />;
    case "what-ai-really-costs-per-task":
      return <WhatAiReallyCostsPerTaskArticle post={post} />;
    case "ai-outbound-callbacks-what-to-settle-first":
      return <AiOutboundCallbacksWhatToSettleFirstArticle post={post} />;
    case "comparing-ai-consultants-what-you-are-buying":
      return <ComparingAiConsultantsWhatYouAreBuyingArticle post={post} />;
    case "law-firm-case-status-updates":
      return <LawFirmCaseStatusUpdatesArticle post={post} />;
    case "weekly-report-download-rebuild":
      return <WeeklyReportDownloadRebuildArticle post={post} />;
    case "law-firm-ai-data-storage-check":
      return <LawFirmAiDataStorageCheckArticle post={post} />;
    case "office-procedures-ai-instructions":
      return <OfficeProceduresAiInstructionsArticle post={post} />;
    case "california-law-firm-ai-receptionist":
      return <CaliforniaLawFirmAiReceptionistArticle post={post} />;
    case "law-firm-missed-calls":
      return <LawFirmMissedCallsArticle post={post} />;
    case "questions-before-hiring-ai-developer":
      return <QuestionsBeforeHiringAiDeveloperArticle post={post} />;
    case "ai-phone-agent-changed-overnight":
      return <AiPhoneAgentChangedOvernightArticle post={post} />;
    case "after-hours-calls-contractors":
      return <AfterHoursCallsContractorsArticle post={post} />;
    case "pick-first-ai-project":
      return <PickFirstAiProjectArticle post={post} />;
    case "hugging-face-github-explained":
      return <HuggingFaceGithubExplainedArticle post={post} />;
    case "ai-sorts-leads-service-requests":
      return <AiSortsLeadsServiceRequestsArticle post={post} />;
    case "monthly-automation-check-up":
      return <MonthlyAutomationCheckUpArticle post={post} />;
    case "ai-voice-agent-small-business":
      return <AiVoiceAgentSmallBusinessArticle post={post} />;
    case "what-should-your-business-ai-be-allowed-to-do":
      return <WhatShouldYourBusinessAiBeAllowedToDoArticle post={post} />;
    case "ai-pull-reports-from-vendor-portals":
      return <AiPullReportsFromVendorPortalsArticle post={post} />;
    case "ai-model-retirement-nov-30-business-checklist":
      return <AiModelRetirementNov30BusinessChecklistArticle post={post} />;
    case "when-ai-agents-dont-stop":
      return <WhenAiAgentsDontStopArticle post={post} />;
    case "ai-tool-cleanup-checklist":
      return <AiToolCleanupChecklistArticle post={post} />;
    case "ai-agent-cost-controls":
      return <AiAgentCostControlsArticle post={post} />;
    case "nvidia-ai-agent-safety-explained":
      return <NvidiaAiAgentSafetyArticle post={post} />;
    case "zapier-webhooks-ai-agents":
      return <ZapierWebhooksAiAgentsArticle post={post} />;
    case "what-is-an-automation-roi-analysis":
      return <AutomationRoiAnalysisArticle post={post} />;
    case "ai-security-for-ai-employees":
      return <AiSecurityForAiEmployeesArticle post={post} />;
    case "mastermind-hybrid-ai":
      return <MastermindHybridAiArticle post={post} />;
    default:
      return null;
  }
}

export function BlogArticle({ post }: { post: BlogPost }) {
  const article = blogArticleElement(post);
  if (!article) notFound();
  return article;
}
