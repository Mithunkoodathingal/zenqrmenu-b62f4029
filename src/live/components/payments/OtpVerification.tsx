import { useEffect, useState } from "react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@live/components/ui/input-otp";
import { Button } from "@live/components/ui/button";
import { Loader2, ShieldCheck } from "lucide-react";
import { useOtp } from "@live/hooks/usePayments";
import { notify } from "@live/lib/notify";
import { StatusBadge } from "@live/components/common/StatusBadge";

interface Props {
  orderId: string | number;
  channel?: "sms" | "email" | "whatsapp";
  onVerified?: () => void;
  autoGenerate?: boolean;
  length?: number;
}

/**
 * Reusable OTP center — generate / verify / resend with countdown.
 * Automatically hidden by parent for dine-in flows.
 */
export function OtpVerification({
  orderId, channel = "sms", onVerified, autoGenerate = true, length = 6,
}: Props) {
  const { generate, verify, resend } = useOtp();
  const [code, setCode] = useState("");
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [status, setStatus] = useState<"pending" | "verified" | "expired">("pending");

  useEffect(() => {
    if (autoGenerate && !expiresAt) {
      generate.mutate({ order_id: orderId, channel }, {
        onSuccess: (r: any) => {
          if (r?.expires_at) setExpiresAt(new Date(r.expires_at).getTime());
          notify.success("OTP sent", `Check your ${channel}`);
        },
        onError: (e: Error) => notify.error("Could not send OTP", e),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => {
      const s = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(s);
      if (s === 0) setStatus((prev) => (prev === "verified" ? prev : "expired"));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const handleVerify = () => {
    if (code.length !== length) return;
    verify.mutate({ order_id: orderId, code }, {
      onSuccess: (r: any) => {
        if (r?.verified) {
          setStatus("verified");
          notify.success("OTP verified");
          onVerified?.();
        } else {
          notify.error("Incorrect OTP");
        }
      },
      onError: (e: Error) => notify.error("Verification failed", e),
    });
  };

  const handleResend = () => {
    resend.mutate({ order_id: orderId }, {
      onSuccess: (r: any) => {
        if (r?.expires_at) setExpiresAt(new Date(r.expires_at).getTime());
        setCode("");
        setStatus("pending");
        notify.success("New OTP sent");
      },
      onError: (e: Error) => notify.error("Resend failed", e),
    });
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="rounded-lg border p-4 space-y-4 bg-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="h-4 w-4 text-primary" /> OTP Verification
        </div>
        <StatusBadge kind="order" value={status === "verified" ? "confirmed" : status === "expired" ? "cancelled" : "pending"} />
      </div>

      <div className="flex justify-center">
        <InputOTP
          maxLength={length}
          value={code}
          onChange={setCode}
          disabled={status === "verified" || status === "expired"}
        >
          <InputOTPGroup>
            {Array.from({ length }).map((_, i) => <InputOTPSlot key={i} index={i} />)}
          </InputOTPGroup>
        </InputOTP>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {status === "verified" ? "Verified ✓" :
           status === "expired" ? "OTP expired" :
           expiresAt ? `Expires in ${mm}:${ss}` : "Sending OTP..."}
        </span>
        <Button variant="link" size="sm" onClick={handleResend} disabled={resend.isPending || (secondsLeft > 0 && status !== "expired")}>
          {resend.isPending ? "Sending..." : "Resend OTP"}
        </Button>
      </div>

      <Button
        onClick={handleVerify}
        disabled={code.length !== length || verify.isPending || status !== "pending"}
        className="w-full"
      >
        {verify.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
        Verify OTP
      </Button>
    </div>
  );
}
