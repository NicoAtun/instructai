import { PageHeader } from "@/components/PageHeader";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import { useRef } from "react";

interface LegalPageProps {
  eyebrow: string;
  title: string;
  lastUpdated: string;
  intro: string;
  sections: { heading: string; body: string }[];
}

/**
 * Tab definitions for the legal section. Each tab maps to a route and is
 * rendered as a role="tab" link inside a role="tablist" navigation. The active
 * tab is derived from the current pathname so keyboard focus and aria-selected
 * stay in sync with the route.
 */
const LEGAL_TABS = [
  { id: "company-info", label: "Company Info", to: "/company-info" },
  { id: "privacy", label: "Privacy", to: "/privacy" },
  { id: "terms", label: "Terms", to: "/terms" },
  { id: "accessibility", label: "Accessibility", to: "/accessibility" },
] as const;

/**
 * Accessible tablist for the legal section. Renders a horizontal row of
 * role="tab" links with full keyboard support: Arrow Left/Right to move
 * between tabs, Home/End to jump to the first/last tab, and Enter/Space
 * (native for links) to activate. The active tab is identified by the
 * current route and receives aria-selected="true".
 */
function LegalTabs() {
  const location = useLocation();
  const tabRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const activeIndex = LEGAL_TABS.findIndex(
    (tab) => tab.to === location.pathname,
  );

  const focusTab = (index: number) => {
    const clamped =
      ((index % LEGAL_TABS.length) + LEGAL_TABS.length) % LEGAL_TABS.length;
    tabRefs.current[clamped]?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        focusTab(activeIndex + 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        focusTab(activeIndex - 1);
        break;
      case "Home":
        event.preventDefault();
        focusTab(0);
        break;
      case "End":
        event.preventDefault();
        focusTab(LEGAL_TABS.length - 1);
        break;
      default:
        break;
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Legal documents"
      aria-orientation="horizontal"
      onKeyDown={handleKeyDown}
      data-ocid="legal.tablist"
      className="mx-auto mt-12 flex max-w-2xl flex-wrap justify-center gap-1 border-b border-border"
    >
      {LEGAL_TABS.map((tab, index) => {
        const selected = index === activeIndex;
        return (
          <Link
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            to={tab.to}
            role="tab"
            id={`legal-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={selected ? `legal-panel-${tab.id}` : undefined}
            tabIndex={selected ? 0 : -1}
            data-ocid={`legal.tab.${tab.id}`}
            className={cn(
              "min-h-touch-44 rounded-t-md border-b-2 px-4 py-3 text-sm font-medium transition-smooth outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              selected
                ? "border-accent text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}

function LegalPage({
  eyebrow,
  title,
  lastUpdated,
  intro,
  sections,
  tabId,
}: LegalPageProps & { tabId: string }) {
  return (
    <section className="container py-24 sm:py-32">
      <PageHeader eyebrow={eyebrow} title={title} description={intro} />
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Last updated {lastUpdated}
      </p>
      <LegalTabs />
      <div
        role="tabpanel"
        id={`legal-panel-${tabId}`}
        aria-labelledby={`legal-tab-${tabId}`}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: ARIA tabpanel pattern permits tabIndex={0} on a role="tabpanel" element so the panel is included in the keyboard tab order per WAI-ARIA Authoring Practices.
        tabIndex={0}
        data-ocid={`legal.panel.${tabId}`}
        className="mx-auto mt-16 max-w-2xl focus-visible:outline-none"
      >
        {sections.map((section, idx) => (
          <div
            key={section.heading}
            data-ocid={`legal.section.${idx}`}
            className="mb-10"
          >
            <h2 className="font-display text-xl font-semibold text-foreground">
              {section.heading}
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              {section.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CompanyInfo() {
  return (
    <LegalPage
      tabId="company-info"
      eyebrow="Legal"
      title="Company Information"
      lastUpdated="July 2026"
      intro="InstructAI LLC is a limited liability company registered in the State of Delaware. This page documents our company status and the legal disclaimers that apply to this website and our engagements."
      sections={[
        {
          heading: "Company status",
          body: "InstructAI LLC is a limited liability company organized and existing under the laws of the State of Delaware, United States. The company produces accessible explainer videos for higher-education institutions, research labs, and academic publishers, and operates this website to describe its services and accept inquiries from prospective clients.",
        },
        {
          heading: "No legal or professional advice",
          body: "Content on this website is provided for general informational purposes only and does not constitute legal, financial, or professional advice. Descriptions of services, engagements, and deliverables are summaries and are not a binding offer or commitment. Any production engagement is governed exclusively by a separate written agreement signed by both parties.",
        },
        {
          heading: "No warranty",
          body: "This website and its content are provided 'as is' and 'as available' without warranties of any kind, whether express, implied, or statutory, including implied warranties of merchantability, fitness for a particular purpose, title, and non-infringement. InstructAI LLC does not warrant that the site will be uninterrupted, error-free, secure, or that any content is accurate, complete, or current at all times.",
        },
        {
          heading: "Limitation of liability",
          body: "To the fullest extent permitted by applicable law, InstructAI LLC and its members, employees, and contractors shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits, data, or business opportunity, arising from your access to or use of this website or reliance on its content. This limitation applies regardless of the form of action, whether in contract, tort (including negligence), strict liability, or otherwise, and even if InstructAI LLC has been advised of the possibility of such damages. Nothing in this disclaimer limits liability that cannot be limited under applicable law.",
        },
        {
          heading: "Intellectual property",
          body: "All content on this site — including text, graphics, logos, the InstructAI wordmark, page designs, and software — is owned by or licensed to InstructAI LLC and is protected by United States and international intellectual-property laws. You may not reproduce, distribute, modify, publicly display, or create derivative works from site content without the prior written consent of InstructAI LLC. Completed video deliverables are governed by the intellectual-property terms set out in the applicable signed client agreement.",
        },
        {
          heading: "Third-party links and content",
          body: "This website may contain references or links to third-party websites, services, or content that are not owned or controlled by InstructAI LLC. We provide these references for convenience only and do not endorse or assume responsibility for the content, accuracy, privacy practices, or availability of any third-party site. Your use of any third-party site is at your own risk and subject to that site's terms and policies.",
        },
        {
          heading: "Governing law and jurisdiction",
          body: "These legal disclaimers and your use of this website are governed by and construed in accordance with the laws of the State of Delaware, without regard to its conflict-of-laws principles. Any dispute arising from or relating to these disclaimers or use of this site shall be brought exclusively in the state or federal courts located in the State of Delaware, and you consent to the personal jurisdiction of those courts.",
        },
        {
          heading: "Changes to this page",
          body: "InstructAI LLC may update the information and disclaimers on this page from time to time. Material changes will be reflected by updating the 'last updated' date above. We encourage you to review this page periodically. Your continued use of this site after any change constitutes acceptance of the updated information.",
        },
        {
          heading: "Contact",
          body: "Questions about InstructAI LLC, this page, or any of these disclaimers can be sent to hello@instructai.studio or through the contact page on this site.",
        },
      ]}
    />
  );
}

export function Privacy() {
  return (
    <LegalPage
      tabId="privacy"
      eyebrow="Legal"
      title="Privacy Policy"
      lastUpdated="July 2026"
      intro="InstructAI respects your privacy. This policy explains what information we collect through this website, how we use it, and the choices available to you."
      sections={[
        {
          heading: "Information we collect",
          body: "We collect the information you voluntarily provide through our contact form: your contact and institutional details, project requirements, referral source, and consent choices. You may also provide a phone number, source material link, budget range, procurement requirements, and additional details. We do not use third-party advertising or cross-site tracking cookies on this site. Basic server logs (IP address, request time, and user agent) may be retained for security and abuse-prevention purposes.",
        },
        {
          heading: "How we use your information",
          body: "We use your submission to respond to your inquiry and scope a proposal. If you opt in, we also use your email address to send occasional updates. We do not send marketing email to contacts who have not requested it, and we do not sell, rent, or share your information with third parties for their own marketing.",
        },
        {
          heading: "Data retention",
          body: "Contact submissions are retained for as long as needed to serve your inquiry and any resulting engagement. If no engagement results, we delete submission records upon request or after a reasonable period not to exceed 24 months. Active client records are retained for the duration of the engagement and the record-keeping period required by the applicable client agreement.",
        },
        {
          heading: "Third parties",
          body: "We use standard infrastructure providers (hosting, email delivery) to operate this site and respond to inquiries. These providers process limited data on our behalf and are bound by their own privacy and security commitments. We do not disclose contact-form data to any other third party except where required by law.",
        },
        {
          heading: "Your rights",
          body: "You may request access to, correction of, or deletion of the personal information you submitted to us. You may also opt out of any further communication at any time. To exercise any of these rights, contact us through the contact page or at hello@instructai.studio.",
        },
        {
          heading: "Security",
          body: "We apply reasonable technical and organizational measures to protect the information we hold. No method of transmission or storage is fully secure, however, and we cannot guarantee absolute security.",
        },
        {
          heading: "Changes to this policy",
          body: "We may update this policy from time to time. Material changes will be reflected by updating the 'last updated' date above. We encourage you to review this page periodically.",
        },
        {
          heading: "Contact",
          body: "Questions about this policy or your personal information can be sent to hello@instructai.studio or through the contact page on this site.",
        },
      ]}
    />
  );
}

export function Terms() {
  return (
    <LegalPage
      tabId="terms"
      eyebrow="Legal"
      title="Terms of Service"
      lastUpdated="July 2026"
      intro="These terms govern use of the InstructAI website and describe how we engage with clients. Please read them carefully."
      sections={[
        {
          heading: "Service description",
          body: "InstructAI produces accessible explainer videos for higher-education institutions, research labs, and academic publishers. This website provides information about our services and a contact form for inquiries. It does not itself deliver video production services, and browsing this site does not create a client relationship.",
        },
        {
          heading: "Use of this site",
          body: "You may browse the public pages of this site without an account. You agree not to misuse the site, including by attempting to gain unauthorized access, submitting false or misleading contact inquiries, scraping content for commercial use, or introducing malware or harmful code. We may restrict or block access where we believe misuse has occurred.",
        },
        {
          heading: "Engagements",
          body: "Any production engagement is governed by a separate written agreement signed by both parties. These terms do not create a binding service relationship by themselves, and no engagement begins until a written agreement is in place. In the event of any conflict between these terms and a signed client agreement, the signed agreement controls.",
        },
        {
          heading: "Intellectual property",
          body: "Content on this site — including text, graphics, and the InstructAI wordmark — is owned by or licensed to InstructAI and protected by applicable intellectual-property laws. You may not reproduce, redistribute, or create derivative works from site content without our written permission. Completed video deliverables are governed by the intellectual-property terms in the applicable client agreement.",
        },
        {
          heading: "Acceptable use of deliverables",
          body: "Clients receive deliverables subject to the license granted in their signed agreement. Unless otherwise agreed, deliverables are licensed for the client's internal and educational distribution purposes and may not be resold or sublicensed without written consent.",
        },
        {
          heading: "Limitation of liability",
          body: "This site is provided 'as is' and 'as available.' To the fullest extent permitted by law, InstructAI is not liable for indirect, incidental, special, or consequential damages arising from your use of the site, nor for any loss resulting from reliance on site content. Nothing in these terms limits liability that cannot be limited under applicable law.",
        },
        {
          heading: "Indemnification",
          body: "You agree to indemnify and hold InstructAI harmless from claims, damages, and expenses arising from your misuse of the site or your violation of these terms.",
        },
        {
          heading: "Governing law",
          body: "These terms are governed by the laws of the jurisdiction in which InstructAI is organized, without regard to conflict-of-laws principles. Any dispute arising from these terms or use of this site will be brought in the courts of that jurisdiction, and you consent to its exclusive jurisdiction.",
        },
        {
          heading: "Changes to these terms",
          body: "We may revise these terms from time to time. The 'last updated' date above reflects the most recent revision. Your continued use of the site after changes constitutes acceptance of the updated terms.",
        },
        {
          heading: "Contact",
          body: "Questions about these terms can be sent to hello@instructai.studio or through the contact page on this site.",
        },
      ]}
    />
  );
}

export function Accessibility() {
  return (
    <LegalPage
      tabId="accessibility"
      eyebrow="Legal"
      title="Accessibility Statement"
      lastUpdated="July 2026"
      intro="InstructAI is committed to making this website, and every video we produce, accessible to everyone — including visitors with disabilities. This statement documents our current practices and how to reach us with concerns."
      sections={[
        {
          heading: "Our commitment",
          body: "We design this website to meet WCAG 2.2 Level AA wherever feasible, with attention to color contrast, keyboard navigation, visible focus states, semantic structure, and screen-reader compatibility. We treat accessibility as an ongoing practice rather than a one-time audit, and we welcome specific feedback.",
        },
        {
          heading: "Conformance status",
          body: "We have not yet completed a formal third-party WCAG 2.2 AA audit of this site. We have reviewed it against WCAG 2.2 criteria during development and continue to remediate issues as they are identified. This statement will be updated when a formal audit is complete.",
        },
        {
          heading: "WCAG 2.2 success criteria we address",
          body: "In addition to the WCAG 2.1 criteria carried forward into 2.2, we design and test against the success criteria introduced in WCAG 2.2: Focus Appearance (2.4.11), so that keyboard focus indicators are clearly visible against adjacent content; Focus Not Obscured — Minimum (2.4.12) and Focus Not Obscured — Enhanced (2.4.13), so focused elements remain visible and are not hidden by sticky headers or other overlapping content; Dragging Movements (2.5.7), so that functionality operable by dragging is also operable by a single pointer without dragging; Target Size — Minimum (2.5.8), so that pointer targets are at least 24 by 24 CSS pixels except where an exception applies; and Consistent Help (3.2.6), so that help mechanisms are offered in the same relative order across pages.",
        },
        {
          heading: "Captioning",
          body: "Every explainer video we deliver includes accurate captions. We offer both verbatim and edited caption tracks depending on the audience, and we coordinate caption localization with native reviewers for multilingual deliverables. Captions are delivered as a sidecar file and, where appropriate, burned in as open captions.",
        },
        {
          heading: "Transcripts",
          body: "A full text transcript accompanies every video deliverable. Transcripts are formatted for screen-reader readability and include speaker labels and relevant non-speech audio cues where they aid comprehension.",
        },
        {
          heading: "Audio description",
          body: "Where a film's meaning depends on visual information not conveyed in the narration, we produce an audio-described version. We identify the need for audio description during scripting so it can be planned rather than retrofitted.",
        },
        {
          heading: "Accessible video player",
          body: "Our delivery player supports keyboard navigation, visible focus, captions and transcripts, and respects user motion preferences. We test playback with assistive technology before release and provide accessible embed guidance to client institutions.",
        },
        {
          heading: "Compatibility",
          body: "This site is designed to be usable with current versions of major browsers and commonly used assistive technologies. We do not guarantee full compatibility with older browsers or uncommon assistive technology, but we will address reported issues where feasible.",
        },
        {
          heading: "Feedback and contact",
          body: "If you encounter an accessibility barrier on this site or in a delivered video, please contact us through the contact page or at hello@instructai.studio with a description of the issue. We aim to acknowledge accessibility reports within two business days and to provide a remediation plan where applicable.",
        },
      ]}
    />
  );
}
