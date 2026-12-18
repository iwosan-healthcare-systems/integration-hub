import { AnimateOnScroll } from "@/hooks/useScrollAnimation";
import { Link } from "react-router-dom";
import {
  Activity,
  Ambulance,
  ArrowRight,
  Baby,
  Droplet,
  Droplets,
  FlaskConical,
  Files,
  Headset,
  HeartPulse,
  House,
  Layers,
  type LucideIcon,
  MonitorSmartphone,
  Network,
  PersonStanding,
  Pill,
  Ribbon,
  ScanLine,
  Scissors,
  ShieldCheck,
  Smile,
  Stethoscope,
  UsersRound,
  Wallet,
} from "lucide-react";
import { Seo } from "@/components/Seo";

const libraryUrl = "https://iwosan.sharepoint.com/sites/IWOSAN-HEALTHCARE-SYSTEMS/Shared%20Documents/Forms/AllItems.aspx?id=%2Fsites%2FIWOSAN%2DHEALTHCARE%2DSYSTEMS%2FShared%20Documents%2FSOP%20Folder&viewid=b4c4c2f5%2D433c%2D4c8c%2Dad1c%2Ddcbaa6b0357b";

const pillars = [
  {
    title: "Consistent Care, Everywhere",
    description:
      "Group-wide protocols and pathways for each specialty vertical and allied health service. Patients receive the same quality and safety standards in every Iwosan facility.",
    icon: HeartPulse,
  },
  {
    title: "Shared Ways of Working",
    description:
      "Process references for the enabling functions (finance, procurement, people, digital and patient experience) so work is consistent, auditable and easy to follow across the Group.",
    icon: Network,
  },
];

type LibraryItem = { name: string; icon: LucideIcon };
type LibraryGroup = { title: string; description: string; icon: LucideIcon; items: LibraryItem[] };

const libraryGroups: LibraryGroup[] = [
  {
    title: "Specialty Verticals",
    description: "Clinical protocols and care pathways for each specialty.",
    icon: Stethoscope,
    items: [
      { name: "Cardiology (Heart & Vascular)", icon: HeartPulse },
      { name: "Internal Medicine", icon: Stethoscope },
      { name: "Surgery", icon: Scissors },
      { name: "Women & Children", icon: Baby },
      { name: "Family Medicine", icon: House },
      { name: "Critical Care", icon: Activity },
      { name: "Oncology", icon: Ribbon },
      { name: "Nephrology", icon: Droplets },
    ],
  },
  {
    title: "Enabling Functions",
    description: "Policies and process references for shared support teams.",
    icon: Layers,
    items: [
      { name: "BPO", icon: Headset },
      { name: "Clinical Quality & Governance", icon: ShieldCheck },
      { name: "Digital", icon: MonitorSmartphone },
      { name: "Finance", icon: Wallet },
      { name: "Patient Experience", icon: Smile },
      { name: "People & Culture", icon: UsersRound },
    ],
  },
  {
    title: "Allied Health Services",
    description: "SOPs for diagnostic, therapeutic and emergency services.",
    icon: FlaskConical,
    items: [
      { name: "Laboratory", icon: FlaskConical },
      { name: "Radiology", icon: ScanLine },
      { name: "Pharmacy", icon: Pill },
      { name: "Blood Bank", icon: Droplet },
      { name: "Physiotherapy", icon: PersonStanding },
      { name: "Ambulance & Paramedic Services", icon: Ambulance },
    ],
  },
];

const ResourcesPage = () => {
  return (
    <>
      <Seo
        title="One Iwosan Standards Library"
        description="One place for every approved SOP, policy, guideline and clinical pathway across Iwosan, organised by specialty and function."
        path="/resources"
      />

      {/* Header */}
      <section className="bg-resources-header min-h-[220px] sm:min-h-[240px] flex items-center py-14 sm:py-16 px-6 sm:px-8 lg:px-16 relative overflow-hidden">
        <div className="w-full max-w-6xl mx-auto">
          <AnimateOnScroll>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-3">Knowledge Base</h1>
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-accent mb-2">
              One Iwosan Standards Library
            </h2>
            <p className="font-sans text-white/60 max-w-2xl">
              One place for every approved SOP, policy, guideline and clinical pathway across Iwosan. Documents are
              organised by specialty and function, to maintain a unified view across teams.
            </p>
          </AnimateOnScroll>
        </div>
      </section>

      {/* Separate resource downloads destination; the Standards Library below remains unchanged. */}
      <section className="border-y border-border/50 bg-muted/20 px-6 py-10 sm:px-8 lg:px-16">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 rounded-xl border border-border/60 bg-background p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/10"><Files className="h-6 w-6 text-accent" /></div>
            <div>
              <p className="mb-1 font-sans text-xs font-medium uppercase tracking-[0.2em] text-accent">Shared across our entities</p>
              <h2 className="mb-2 text-xl font-bold text-foreground sm:text-2xl">Brand guidelines, templates &amp; resources</h2>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">Download approved brand guidance, ready-to-use templates, and other useful documents from our shared resource centre.</p>
            </div>
          </div>
          <Link to="/resource-downloads" className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90">
            Browse and download <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* Purpose */}
      <section className="px-6 py-14 sm:px-8 lg:px-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:items-start">
          <AnimateOnScroll direction="left">
            <div>
              <p className="font-sans uppercase tracking-[0.2em] text-accent text-xs font-medium mb-2">Purpose</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">One version of the truth</h2>
              <p className="font-sans text-muted-foreground leading-relaxed">
                As one integrated network, we deliver care through shared specialties and shared support functions, not
                separate hospitals working in isolation. This library is the single home for every signed-off policy,
                procedure, SOP and pathway, so the same standard applies wherever a patient enters the network.
              </p>
            </div>
          </AnimateOnScroll>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {pillars.map((pillar, i) => (
              <AnimateOnScroll key={pillar.title} delay={i * 0.15}>
                <div className="h-full rounded-lg border border-border/60 bg-muted/30 p-6">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                    <pillar.icon className="h-5 w-5 text-accent" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-foreground mb-2">{pillar.title}</h3>
                  <p className="font-sans text-sm text-muted-foreground leading-relaxed">{pillar.description}</p>
                </div>
              </AnimateOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Browse */}
      <section className="px-6 pb-16 sm:px-8 lg:px-16">
        <div className="max-w-6xl mx-auto">
          <AnimateOnScroll>
            <div className="mb-8 max-w-2xl">
              <p className="font-sans uppercase tracking-[0.2em] text-accent text-xs font-medium mb-2">Browse</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
                Browse by Specialty, Function or Service
              </h2>
            </div>
          </AnimateOnScroll>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {libraryGroups.map((group, i) => (
              <AnimateOnScroll key={group.title} delay={i * 0.12}>
                <div className="flex h-full flex-col rounded-lg border border-border/60 bg-background">
                  <div className="flex items-start gap-3 border-b border-border/60 p-5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                      <group.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-foreground">{group.title}</h3>
                      <p className="font-sans text-xs text-muted-foreground">{group.description}</p>
                    </div>
                  </div>
                  <ul className="flex-1 p-2">
                    {group.items.map((item) => (
                      <li key={item.name} className="flex items-center gap-3 px-3 py-2.5">
                        <item.icon className="h-4 w-4 shrink-0 text-accent" />
                        <span className="font-sans text-sm text-foreground">{item.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </AnimateOnScroll>
            ))}
          </div>

          <AnimateOnScroll delay={0.1}>
            <div className="mt-10 flex flex-col gap-5 rounded-lg bg-iwosan-navy p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="max-w-xl">
                <p className="font-sans uppercase tracking-[0.2em] text-accent text-[10px] font-medium mb-2">
                  SharePoint Access
                </p>
                <h2 className="text-xl sm:text-2xl font-bold mb-2">Explore the Standards Library</h2>
                <p className="font-sans text-sm text-white/65 leading-relaxed">
                  View every approved SOP, policy, guideline and clinical pathway in one place, organised by
                  specialty, function and service on SharePoint.
                </p>
              </div>
              <a
                href={libraryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex shrink-0 items-center justify-between gap-2 rounded-full bg-accent px-5 py-3 text-sm font-sans font-semibold text-accent-foreground transition-opacity hover:opacity-90"
              >
                Open the library
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </AnimateOnScroll>
        </div>
      </section>
    </>
  );
};

export default ResourcesPage;
