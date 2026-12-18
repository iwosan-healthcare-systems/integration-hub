import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { AnimateOnScroll } from '@/hooks/useScrollAnimation';
import { Seo } from '@/components/Seo';
import { downloadResourceDocument, getResourceDocuments, type ResourceDocument } from '@/services/cmsService';

export default function ResourceDownloadsPage() {
  const [documents, setDocuments] = useState<ResourceDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getResourceDocuments().then(({ documents: items }) => {
      setDocuments(items ?? []);
      setLoading(false);
    });
  }, []);

  const groupedDocuments = useMemo(() => documents.reduce<Record<string, ResourceDocument[]>>((groups, item) => {
    (groups[item.category] ??= []).push(item);
    return groups;
  }, {}), [documents]);

  return (
    <>
      <Seo title="Shared Resource Downloads" description="Download approved brand guidelines, templates, and shared resources for Iwosan entities." path="/resource-downloads" />
      <section className="bg-resources-header px-6 py-12 sm:px-8 sm:py-16 lg:px-16">
        <div className="mx-auto max-w-6xl">
          <Link to="/resources" className="mb-6 inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white"><ArrowLeft className="h-4 w-4" /> Resources &amp; Knowledge</Link>
          <AnimateOnScroll>
            <p className="mb-2 font-sans text-xs font-medium uppercase tracking-[0.2em] text-accent">Shared across our entities</p>
            <h1 className="mb-3 text-3xl font-bold text-white sm:text-4xl">Resource Downloads</h1>
            <p className="max-w-2xl font-sans leading-relaxed text-white/65">Find approved brand guidelines, templates, and other helpful documents for teams across Iwosan. Use the latest versions provided here.</p>
          </AnimateOnScroll>
        </div>
      </section>

      <section className="px-6 py-12 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-6xl">
          {loading ? <p className="py-12 text-center text-sm text-muted-foreground">Loading resources…</p> : documents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border px-6 py-14 text-center">
              <FileText className="mx-auto mb-3 h-8 w-8 text-muted-foreground/60" />
              <h2 className="font-semibold text-foreground">Resources are being prepared</h2>
              <p className="mt-1 text-sm text-muted-foreground">Approved downloads will appear here when they are published.</p>
            </div>
          ) : (
            <div className="space-y-10">
              {Object.entries(groupedDocuments).map(([category, items]) => (
                <div key={category}>
                  <h2 className="mb-4 font-serif text-xl font-semibold text-foreground">{category}</h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    {items.map((item) => (
                      <article key={item.id} className="flex items-start gap-4 rounded-xl border border-border/60 bg-background p-5 shadow-sm">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10"><FileText className="h-5 w-5 text-accent" /></div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-foreground">{item.title}</h3>
                          {item.description && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p>}
                          <p className="mt-3 break-all text-xs text-muted-foreground">{item.fileName} · {item.fileSize < 1024 * 1024 ? `${Math.max(1, Math.round(item.fileSize / 1024))} KB` : `${(item.fileSize / (1024 * 1024)).toFixed(1)} MB`}</p>
                        </div>
                        <button type="button" onClick={async () => { const { error } = await downloadResourceDocument(item.id, item.fileName); if (error) toast.error(error); }} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90" aria-label={`Download ${item.title}`}>
                          <Download className="h-4 w-4" /><span className="hidden sm:inline">Download</span>
                        </button>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
