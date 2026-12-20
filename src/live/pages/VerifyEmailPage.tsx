import { useState } from "react";
import { Link, useLocation } from "@live/router-compat";
import { useTranslation } from "react-i18next";
import { QrCode, MailCheck, Loader2 } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { useToast } from "@live/hooks/use-toast";
import { apiResendVerification } from "@live/lib/api";

const VerifyEmailPage = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const email = (location.state as { email?: string })?.email || "";
  const [resending, setResending] = useState(false);
  const { toast } = useToast();

  const handleResend = async () => {
    if (!email) {
      toast({ title: "Error", description: "No email address available. Please register again.", variant: "destructive" });
      return;
    }
    setResending(true);
    try {
      const res = await apiResendVerification(email);
      if (res.error) {
        toast({ title: "Error", description: res.error, variant: "destructive" });
      } else {
        toast({ title: "Email Sent!", description: res.message || "Verification email has been resent." });
      }
    } catch {
      toast({ title: "Error", description: "Could not connect to server.", variant: "destructive" });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-primary">
              <QrCode className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold font-heading text-gradient">OrbitDine</span>
          </Link>
        </div>

        <div className="bg-card rounded-xl shadow-elevated p-8 border text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <MailCheck className="h-8 w-8 text-primary" />
          </div>

          <h1 className="text-2xl font-bold font-heading text-primary mb-2">{t("auth.checkEmail")}</h1>

          <p className="text-muted-foreground mb-2">
            {t("auth.sentTo")}
          </p>
          {email && (
            <p className="font-semibold text-foreground mb-4">{email}</p>
          )}
          <p className="text-muted-foreground text-sm mb-6">
            {t("auth.checkEmailSub")}
          </p>

          <div className="space-y-3">
            <Button variant="hero" className="w-full" asChild>
              <Link to="/login">{t("auth.goToLogin")}</Link>
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={handleResend}
              disabled={resending || !email}
            >
              {resending ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> {t("auth.resending")}</> : t("auth.resend")}
            </Button>
            <p className="text-xs text-muted-foreground">
              {t("auth.resentSpam")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
