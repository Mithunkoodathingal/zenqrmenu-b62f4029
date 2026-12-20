import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Mail, Plus, Send, Trash2, Users, Link2, CheckCircle2, XCircle } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Textarea } from "@live/components/ui/textarea";
import { Badge } from "@live/components/ui/badge";
import { Checkbox } from "@live/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@live/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { ServerPending } from "@live/components/common/ServerPending";
import { EmptyState } from "@live/components/common/EmptyState";
import { isNotAvailable, plannedApi, type Campaign, type CampaignAudience } from "@live/lib/api/planned";
import { useCoupons } from "@live/hooks/useCoupons";
import { normalizeError } from "@live/api/client";
import { notify } from "@live/lib/notify";

const onErr = (e: unknown) => notify.error(isNotAvailable(e) ? e.message : normalizeError(e).message);
const AUD: Record<CampaignAudience, string> = { all_opted_in: "Everyone who agreed to emails", recent: "Ordered in the last 30 days", selected: "Pick customers" };

export default function MarketingManager() {
  const customers = useQuery({ queryKey: ["marketing-customers"], queryFn: plannedApi.marketingCustomers, retry: false });
  const campaigns = useQuery({ queryKey: ["campaigns"], queryFn: plannedApi.campaigns, retry: false });
  const [composing, setComposing] = useState<Partial<Campaign> | null>(null);
  if (isNotAvailable(customers.error)) return <ServerPending feature="Marketing" endpoint={customers.error.endpoint} />;
  const list = customers.data ?? [];
  const consenting = list.filter((c) => c.can_email).length;
  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold font-heading">Marketing</h1>
          <p className="text-sm text-muted-foreground">Email your diners and send them offers. Only customers who agreed to marketing emails receive them; every email has an unsubscribe link.</p>
        </div>
        <Button variant="hero" onClick={() => setComposing({ audience: "all_opted_in", customer_emails: [], coupon_id: null })}><Plus className="h-4 w-4 mr-1" />New email campaign</Button>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4"><p className="text-xs text-muted-foreground">Customers</p><p className="text-2xl font-bold">{list.length}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted-foreground">Can be emailed</p><p className="text-2xl font-bold text-primary">{consenting}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted-foreground">Campaigns sent</p><p className="text-2xl font-bold">{(campaigns.data ?? []).filter((c) => c.status === "sent").length}</p></Card>
      </div>
      {composing && <Composer draft={composing} onClose={() => setComposing(null)} />}
      <Tabs defaultValue="campaigns">
        <TabsList><TabsTrigger value="campaigns">Campaigns</TabsTrigger><TabsTrigger value="customers">Customers & consent</TabsTrigger></TabsList>
        <TabsContent value="campaigns" className="space-y-3">
          {campaigns.isLoading ? <Loader2 className="h-5 w-5 animate-spin text-primary" />
            : !campaigns.data?.length ? <EmptyState title="No campaigns yet" description="Write an email and pick who should get it." icon={<Mail className="h-5 w-5 text-muted-foreground" />} />
            : campaigns.data.map((c) => <CampaignRow key={c.id} c={c} onEdit={() => setComposing(c)} />)}
        </TabsContent>
        <TabsContent value="customers"><CustomerTable /></TabsContent>
      </Tabs>
    </div>
  );
}

function CampaignRow({ c, onEdit }: { c: Campaign; onEdit: () => void }) {
  const qc = useQueryClient();
  const send = useMutation({ mutationFn: () => plannedApi.sendCampaign(c.id), onSuccess: (r) => { qc.invalidateQueries({ queryKey: ["campaigns"] }); notify.success(`Sent to ${r.recipients.length} customer${r.recipients.length === 1 ? "" : "s"}`, r.demo_note ?? (r.skipped ? `${r.skipped} skipped (no consent or unsubscribed).` : undefined)); }, onError: onErr });
  const del = useMutation({ mutationFn: () => plannedApi.deleteCampaign(c.id), onSuccess: () => qc.invalidateQueries({ queryKey: ["campaigns"] }), onError: onErr });
  return (
    <Card className="p-4 space-y-2">
      <div className="flex justify-between gap-3 flex-wrap">
        <div><p className="font-semibold">{c.name}</p><p className="text-sm text-muted-foreground">Subject: {c.subject}</p></div>
        <div className="flex items-center gap-2">
          {c.status === "sent" ? <Badge variant="secondary">Sent {c.sent_at ? new Date(c.sent_at).toLocaleString() : ""}</Badge> : <Badge variant="outline">Draft</Badge>}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{AUD[c.audience]}{c.status === "sent" ? ` · delivered to ${c.recipients.length}, skipped ${c.skipped}` : ""}</p>
      {c.status === "draft" && (
        <div className="flex gap-2">
          <Button size="sm" variant="hero" disabled={send.isPending} onClick={() => confirm(`Send "${c.name}" now?`) && send.mutate()}>{send.isPending ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Send className="h-3.5 w-3.5 mr-1" />}Send</Button>
          <Button size="sm" variant="outline" onClick={onEdit}>Edit</Button>
          <Button size="sm" variant="ghost" aria-label="Delete campaign" onClick={() => confirm("Delete this draft?") && del.mutate()}><Trash2 className="h-3.5 w-3.5" /></Button>
        </div>
      )}
    </Card>
  );
}

function Composer({ draft, onClose }: { draft: Partial<Campaign>; onClose: () => void }) {
  const qc = useQueryClient();
  const customers = useQuery({ queryKey: ["marketing-customers"], queryFn: plannedApi.marketingCustomers, retry: false });
  const coupons = useCoupons();
  const [f, setF] = useState<Partial<Campaign>>({ name: "", subject: "", body: "", ...draft });
  const preview = useQuery({
    queryKey: ["audience-preview", f.audience, f.customer_emails],
    queryFn: () => plannedApi.previewAudience(f.audience ?? "all_opted_in", f.customer_emails ?? []),
  });
  const save = useMutation({ mutationFn: () => plannedApi.saveCampaign(f), onSuccess: () => { qc.invalidateQueries({ queryKey: ["campaigns"] }); notify.success("Campaign saved as draft"); onClose(); }, onError: onErr });
  const coupon = (coupons.data ?? []).find((c) => Number(c.id) === f.coupon_id);
  const emails = f.customer_emails ?? [];
  const valid = !!f.name?.trim() && !!f.subject?.trim() && (f.body ?? "").trim().length >= 10 && (f.audience !== "selected" || emails.length > 0);
  return (
    <Card className="p-4 space-y-3 border-primary/40">
      <p className="font-semibold">{f.id ? "Edit campaign" : "New email campaign"}</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <div><Label htmlFor="cm-name">Campaign name</Label><Input id="cm-name" value={f.name ?? ""} onChange={(e) => setF({ ...f, name: e.target.value })} className="mt-1" placeholder="e.g. Weekend biryani offer" /></div>
        <div><Label htmlFor="cm-subj">Email subject</Label><Input id="cm-subj" value={f.subject ?? ""} onChange={(e) => setF({ ...f, subject: e.target.value })} className="mt-1" /></div>
      </div>
      <div><Label htmlFor="cm-body">Message</Label><Textarea id="cm-body" rows={5} value={f.body ?? ""} onChange={(e) => setF({ ...f, body: e.target.value })} className="mt-1" placeholder="Hi {name}, …" />
        <p className="text-xs text-muted-foreground mt-1">{"{name}"} is replaced with the customer's name. An unsubscribe link is added automatically.</p></div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div><Label>Send to</Label>
          <Select value={f.audience ?? "all_opted_in"} onValueChange={(v) => setF({ ...f, audience: v as CampaignAudience })}>
            <SelectTrigger className="mt-1" aria-label="Send to"><SelectValue /></SelectTrigger>
            <SelectContent>{(Object.keys(AUD) as CampaignAudience[]).map((a) => <SelectItem key={a} value={a}>{AUD[a]}</SelectItem>)}</SelectContent>
          </Select></div>
        <div><Label>Attach an offer (optional)</Label>
          <Select value={f.coupon_id ? String(f.coupon_id) : "none"} onValueChange={(v) => setF({ ...f, coupon_id: v === "none" ? null : Number(v) })}>
            <SelectTrigger className="mt-1" aria-label="Attach an offer"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="none">No offer</SelectItem>{(coupons.data ?? []).filter((c) => c.is_active).map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.code}{c.description ? ` — ${c.description}` : ""}</SelectItem>)}</SelectContent>
          </Select>
          {coupon && <p className="text-xs text-muted-foreground mt-1">{coupon.audience === "selected" ? "Recipients are added to this personal offer when you send." : coupon.show_on_menu ? "This code is also visible on your menu." : "Hidden code — only people who get this email will know it."}</p>}
        </div>
      </div>
      {f.audience === "selected" && (
        <div className="space-y-1">
          <p className="text-sm font-medium">Customers</p>
          <div className="grid sm:grid-cols-2 gap-1">
            {(customers.data ?? []).map((c) => (
              <label key={c.id} className={`flex items-center gap-2 text-sm ${c.can_email ? "" : "text-muted-foreground"}`}>
                <Checkbox checked={emails.includes(c.email)} onCheckedChange={(v) => setF({ ...f, customer_emails: v ? [...emails, c.email] : emails.filter((e) => e !== c.email) })} />
                {c.name} <span className="text-xs">({c.can_email ? c.email : c.unsubscribed_at ? "unsubscribed" : "no consent"})</span>
              </label>
            ))}
          </div>
        </div>
      )}
      <div className="rounded-md bg-muted/50 p-3 text-sm flex items-center gap-2"><Users className="h-4 w-4 text-primary" />
        {preview.isLoading ? "Counting…" : preview.data ? <>Will reach <span className="font-semibold">{preview.data.recipients.length}</span> customer{preview.data.recipients.length === 1 ? "" : "s"}{preview.data.skipped ? `; ${preview.data.skipped} skipped because they haven't agreed or unsubscribed` : ""}.</> : "—"}
      </div>
      <div className="flex gap-2">
        <Button disabled={!valid || save.isPending} onClick={() => save.mutate()}>{save.isPending && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}Save draft</Button>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
      </div>
    </Card>
  );
}

function CustomerTable() {
  const q = useQuery({ queryKey: ["marketing-customers"], queryFn: plannedApi.marketingCustomers, retry: false });
  const copyLink = async (email: string) => {
    try { const { url } = await plannedApi.unsubscribeLink(email); await navigator.clipboard.writeText(url).catch(() => undefined); notify.success("Unsubscribe link copied", url); }
    catch (e) { onErr(e); }
  };
  if (q.isLoading) return <Loader2 className="h-5 w-5 animate-spin text-primary" />;
  if (!q.data?.length) return <EmptyState title="No customers yet" description="Diners appear here after they order while signed in." />;
  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground"><tr><th className="p-3">Customer</th><th className="p-3">Orders</th><th className="p-3">Spend</th><th className="p-3">Marketing emails</th><th className="p-3" /></tr></thead>
        <tbody>
          {q.data.map((c) => (
            <tr key={c.id} className="border-t">
              <td className="p-3"><div className="font-medium">{c.name}</div><div className="text-xs text-muted-foreground">{c.email}</div></td>
              <td className="p-3">{c.orders}</td>
              <td className="p-3">₹{c.spend.toFixed(0)}</td>
              <td className="p-3">{c.can_email ? <span className="inline-flex items-center gap-1 text-primary"><CheckCircle2 className="h-3.5 w-3.5" />Agreed</span>
                : <span className="inline-flex items-center gap-1 text-muted-foreground"><XCircle className="h-3.5 w-3.5" />{c.unsubscribed_at ? `Unsubscribed ${new Date(c.unsubscribed_at).toLocaleDateString()}` : "Not agreed"}</span>}</td>
              <td className="p-3 text-right"><Button size="sm" variant="ghost" onClick={() => copyLink(c.email)}><Link2 className="h-3.5 w-3.5 mr-1" />Unsubscribe link</Button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
