import { useEffect, useState } from 'react';
import { FileText, Pencil, Plus, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  createResourceDocument, deleteResourceDocument, getResourceDocuments, updateResourceDocument,
  type ResourceDocument, type ResourceDocumentInput,
} from '@/services/cmsService';

const categories = ['Brand Guidelines', 'Approved Templates', 'Corporate Resources', 'Entity Resources', 'Other'];
const emptyForm: ResourceDocumentInput = { title: '', description: '', category: categories[0], sortOrder: 0 };

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read file'));
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export default function ResourceDocumentsManagePage() {
  const [documents, setDocuments] = useState<ResourceDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ResourceDocument | null>(null);
  const [form, setForm] = useState<ResourceDocumentInput>(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const result = await getResourceDocuments();
    if (result.error) setError(result.error);
    else { setDocuments(result.documents ?? []); setError(''); }
    setLoading(false);
  };
  useEffect(() => { void load(); }, []);

  const reset = () => { setEditing(null); setForm(emptyForm); setFile(null); setError(''); };
  const beginEdit = (item: ResourceDocument) => {
    setEditing(item);
    setForm({ title: item.title, description: item.description, category: item.category, sortOrder: item.sortOrder });
    setFile(null); setError('');
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing && !file) { setError('Choose a document to upload.'); return; }
    setSaving(true); setError('');
    try {
      const input: ResourceDocumentInput = { ...form };
      if (file) { input.fileName = file.name; input.fileData = await readFile(file); }
      const result = editing
        ? await updateResourceDocument(editing.id, input)
        : await createResourceDocument(input);
      if (result.error || !result.document) { setError(result.error || 'Could not save resource.'); return; }
      setDocuments((current) => {
        const exists = current.some((item) => item.id === result.document!.id);
        return exists ? current.map((item) => item.id === result.document!.id ? result.document! : item) : [...current, result.document!];
      });
      toast.success(editing ? 'Resource updated' : 'Resource added');
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read document.');
    } finally { setSaving(false); }
  };

  const remove = async (item: ResourceDocument) => {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    const result = await deleteResourceDocument(item.id);
    if (result.error) { toast.error(result.error); return; }
    setDocuments((current) => current.filter((entry) => entry.id !== item.id));
    toast.success('Resource deleted');
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-foreground">Shared Resources</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Manage brand guidelines, approved templates, and other downloads for all entities.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading} className="gap-2">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <Card className="border-border/60"><CardContent className="p-5">
        <form onSubmit={save} className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold">{editing ? 'Edit resource' : 'Add a resource'}</h3>
            {editing && <Button type="button" variant="ghost" size="sm" onClick={reset}><X className="mr-1 h-4 w-4" /> Cancel</Button>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="resource-title">Title</Label><Input id="resource-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Iwosan brand guidelines" required /></div>
            <div className="space-y-1.5"><Label htmlFor="resource-category">Category</Label><select id="resource-category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">{categories.map((category) => <option key={category}>{category}</option>)}</select></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="resource-description">Description</Label><textarea id="resource-description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Briefly explain what this resource is for." /></div>
          <div className="space-y-1.5"><Label htmlFor="resource-file">Document {editing && '(optional replacement)'}</Label><Input id="resource-file" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required={!editing} />{editing && <p className="text-xs text-muted-foreground">Current file: {editing.fileName}</p>}<p className="text-xs text-muted-foreground">PDF, Word, PowerPoint, or Excel. Maximum 15 MB.</p></div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={saving} className="gap-2"><Upload className="h-4 w-4" />{saving ? 'Saving…' : editing ? 'Save changes' : 'Upload resource'}</Button>
        </form>
      </CardContent></Card>

      {loading ? <p className="text-sm text-muted-foreground">Loading resources…</p> : documents.length === 0 ? <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No shared resources yet.</p> : (
        <div className="space-y-3">{documents.map((item) => <Card key={item.id} className="border-border/60"><CardContent className="flex flex-wrap items-center gap-3 p-4">
          <FileText className="h-5 w-5 shrink-0 text-accent" />
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.title}</p><p className="text-xs text-muted-foreground">{item.category} · {item.fileName}</p></div>
          <Button variant="outline" size="sm" onClick={() => beginEdit(item)}><Pencil className="mr-1 h-3.5 w-3.5" /> Edit</Button>
          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => void remove(item)}><Trash2 className="mr-1 h-3.5 w-3.5" /> Delete</Button>
        </CardContent></Card>)}</div>
      )}
    </div>
  );
}
