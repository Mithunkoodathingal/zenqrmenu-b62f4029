import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Eye,
  EyeOff,
  Loader2,
  Save,
  ShieldCheck,
  ShieldAlert,
  CreditCard,
  Banknote,
  Truck,
  CheckCircle2,
  XCircle,
  Zap,
  PlugZap,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  usePaymentSettings,
  useSavePaymentSettings,
  useVerifyRazorpay,
  useTestRazorpayConnection,
} from "@/hooks/usePaymentSettings";
import type { PaymentEnvironment } from "@/lib/paymentSettingsApi";

const PaymentSettings = () => {
  const { data, isLoading, refetch } = usePaymentSettings();
  const saveMutation = useSavePaymentSettings();
  const verifyMutation = useVerifyRazorpay();
  const testMutation = useTestRazorpayConnection();
  const { toast } = useToast();

  const exists = !!data;

  const [keyId, setKeyId] = useState("");
  const [keySecret, setKeySecret] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [showWebhook, setShowWebhook] = useState(false);
  const [acceptOnline, setAcceptOnline] = useState(false);
  const [acceptDelivery, setAcceptDelivery] = useState(false);
  const [acceptPickup, setAcceptPickup] = useState(true);
  const [environment, setEnvironment] = useState<PaymentEnvironment>("live");
  const [currency, setCurrency] = useState("INR");
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!data || initialized) return;
    setKeyId(data.razorpay_key_id || "");
    setAcceptOnline(data.accept_online_payment);
    setAcceptDelivery(data.accept_cash_delivery);
    setAcceptPickup(data.accept_cash_pickup);
    setEnvironment(data.environment || "live");
    setCurrency(data.currency || "INR");
    setInitialized(true);
  }, [data, initialized]);

  const handleSave = async () => {
    if (acceptOnline) {
      const missingKey = !keyId.trim();
      const missingSecret = !data?.has_secret && !keySecret.trim();
      if (missingKey || missingSecret) {
        toast({
          title: "Missing Razorpay credentials",
          description:
            "Razorpay Key ID and Key Secret are required when online payments are enabled.",
          variant: "destructive",
        });
        return;
      }
    }

    const payload: Record<string, unknown> = {
      razorpay_key_id: keyId.trim(),
      accept_online_payment: acceptOnline,
      accept_cash_delivery: acceptDelivery,
      accept_cash_pickup: acceptPickup,
      environment,
      currency,
      is_active: true,
    };
    if (keySecret.trim()) payload.razorpay_key_secret = keySecret.trim();
    if (webhookSecret.trim()) payload.webhook_secret = webhookSecret.trim();

    try {
      await saveMutation.mutateAsync({ payload, exists });
      setKeySecret("");
      setWebhookSecret("");
      setShowSecret(false);
      setShowWebhook(false);
      await refetch();
      toast({
        title: "Payment settings saved",
        description: "Your payment configuration has been updated.",
      });
    } catch (err) {
      toast({
        title: "Could not save",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleVerify = async () => {
    if (!keyId.trim()) {
      toast({ title: "Enter Razorpay Key ID first", variant: "destructive" });
      return;
    }
    if (!data?.has_secret && !keySecret.trim()) {
      toast({
        title: "Enter Razorpay Key Secret",
        description: "Key Secret is required to verify your Razorpay account.",
        variant: "destructive",
      });
      return;
    }
    try {
      const res = await verifyMutation.mutateAsync({
        razorpay_key_id: keyId.trim(),
        razorpay_key_secret: keySecret.trim() || undefined,
        environment,
      });
      await refetch();
      if (res.verified) {
        toast({
          title: "✓ Razorpay account connected",
          description:
            res.merchant_name ||
            res.message ||
            "Credentials verified successfully.",
        });
        setKeySecret("");
      } else {
        toast({
          title: "Verification failed",
          description: res.message || "Razorpay rejected these credentials.",
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "Verification failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const handleTest = async () => {
    try {
      const res = await testMutation.mutateAsync();
      if (res.verified) {
        toast({
          title: "Connection healthy",
          description: res.merchant_name
            ? `Connected to ${res.merchant_name}`
            : res.message || "Razorpay credentials are working.",
        });
      } else {
        toast({
          title: "Connection problem",
          description: res.message || "Razorpay credentials are not working.",
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "Test failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const secretPlaceholder = data?.has_secret
    ? data.razorpay_key_secret_masked || "•••••••• (saved)"
    : "Enter your Razorpay Key Secret";
  const webhookPlaceholder = data?.has_webhook_secret
    ? data.webhook_secret_masked || "•••••••• (saved)"
    : "Enter your Razorpay Webhook Secret";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold font-heading text-foreground">Payment Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure how your restaurant accepts payments. Online payments use your own Razorpay account.
          </p>
        </div>

        {data?.verified ? (
          <div className="flex items-center gap-2 rounded-lg bg-green-500/10 border border-green-500/30 px-3 py-2 text-sm">
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
            <div>
              <div className="font-semibold text-green-700 dark:text-green-300">Connected</div>
              {data.merchant_name && (
                <div className="text-xs text-muted-foreground">{data.merchant_name}</div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-lg bg-muted border px-3 py-2 text-sm">
            <XCircle className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">Not Connected</span>
          </div>
        )}
      </div>

      <Card className="p-6 space-y-5">
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          <h2 className="font-semibold text-foreground">Razorpay Credentials</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Environment</Label>
            <Select value={environment} onValueChange={(v) => setEnvironment(v as PaymentEnvironment)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="live">Live</SelectItem>
                <SelectItem value="test">Test</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Currency</Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="INR">INR — Indian Rupee</SelectItem>
                <SelectItem value="USD">USD — US Dollar</SelectItem>
                <SelectItem value="EUR">EUR — Euro</SelectItem>
                <SelectItem value="GBP">GBP — British Pound</SelectItem>
                <SelectItem value="AED">AED — UAE Dirham</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="key_id">Razorpay Key ID</Label>
          <Input
            id="key_id"
            placeholder="rzp_live_xxxxxxxxxxxx"
            value={keyId}
            onChange={(e) => setKeyId(e.target.value)}
            autoComplete="off"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="key_secret">Razorpay Key Secret</Label>
          <div className="relative">
            <Input
              id="key_secret"
              type={showSecret ? "text" : "password"}
              placeholder={secretPlaceholder}
              value={keySecret}
              onChange={(e) => setKeySecret(e.target.value)}
              autoComplete="new-password"
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowSecret((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
              aria-label={showSecret ? "Hide secret" : "Show secret"}
            >
              {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" />
            {data?.has_secret
              ? "A secret is already saved (encrypted at rest). Leave blank to keep it, or enter a new one to replace."
              : "Stored encrypted on the server and never returned by the API."}
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="webhook_secret">Webhook Secret (optional)</Label>
          <div className="relative">
            <Input
              id="webhook_secret"
              type={showWebhook ? "text" : "password"}
              placeholder={webhookPlaceholder}
              value={webhookSecret}
              onChange={(e) => setWebhookSecret(e.target.value)}
              autoComplete="new-password"
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowWebhook((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
              aria-label={showWebhook ? "Hide webhook secret" : "Show webhook secret"}
            >
              {showWebhook ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={handleVerify}
            disabled={verifyMutation.isPending}
          >
            {verifyMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Zap className="h-4 w-4 mr-2" />
            )}
            Verify Razorpay
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleTest}
            disabled={testMutation.isPending || !data?.has_secret}
          >
            {testMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <PlugZap className="h-4 w-4 mr-2" />
            )}
            Test Connection
          </Button>
          {data?.verified === false && data?.has_secret && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <ShieldAlert className="h-3 w-3" />
              Credentials saved but not yet verified.
            </span>
          )}
          {data?.last_verified_at && (
            <span className="text-xs text-muted-foreground ml-auto">
              Last verified: {new Date(data.last_verified_at).toLocaleString()}
            </span>
          )}
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Accepted Payment Methods</h2>

        <div className="flex items-start justify-between gap-4 py-2 border-b">
          <div className="flex gap-3">
            <CreditCard className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <Label className="text-sm font-medium">Accept Online Payments</Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                Customers pay via Razorpay (UPI, cards, netbanking, wallets).
              </p>
            </div>
          </div>
          <Switch checked={acceptOnline} onCheckedChange={setAcceptOnline} />
        </div>

        <div className="flex items-start justify-between gap-4 py-2 border-b">
          <div className="flex gap-3">
            <Truck className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <Label className="text-sm font-medium">Accept Cash on Delivery</Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                Customer pays cash when their delivery order arrives.
              </p>
            </div>
          </div>
          <Switch checked={acceptDelivery} onCheckedChange={setAcceptDelivery} />
        </div>

        <div className="flex items-start justify-between gap-4 py-2">
          <div className="flex gap-3">
            <Banknote className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <Label className="text-sm font-medium">Accept Cash on Pickup</Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                Customer pays cash when picking up or dining in.
              </p>
            </div>
          </div>
          <Switch checked={acceptPickup} onCheckedChange={setAcceptPickup} />
        </div>
      </Card>

      <div className="flex justify-end">
        <Button
          variant="hero"
          onClick={handleSave}
          disabled={saveMutation.isPending}
          className="min-w-[140px]"
        >
          {saveMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Save Settings
        </Button>
      </div>
    </div>
  );
};

export default PaymentSettings;
