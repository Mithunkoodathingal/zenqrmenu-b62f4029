import { useTranslation } from "react-i18next";
import { Globe, Check } from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@live/i18n/translations";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@live/components/ui/dropdown-menu";
import { Button } from "@live/components/ui/button";
import { cn } from "@live/lib/utils";

interface LanguageSwitcherProps {
  variant?: "icon" | "compact";
  className?: string;
}

const LanguageSwitcher = ({ variant = "icon", className }: LanguageSwitcherProps) => {
  const { i18n, t } = useTranslation();
  const current = i18n.resolvedLanguage || i18n.language || "en";
  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === current) ?? SUPPORTED_LANGUAGES[0];

  const change = (code: string) => {
    i18n.changeLanguage(code);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn("gap-2", className)}
          aria-label={t("nav.language")}
        >
          <Globe className="h-4 w-4" />
          {variant === "compact" ? (
            <span className="text-sm">{currentLang.native}</span>
          ) : (
            <span className="hidden sm:inline text-sm">{currentLang.native}</span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-[70vh] overflow-y-auto w-56">
        {SUPPORTED_LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => change(lang.code)}
            className="flex items-center justify-between cursor-pointer"
          >
            <span className="flex flex-col">
              <span className="font-medium">{lang.native}</span>
              <span className="text-xs text-muted-foreground">{lang.english}</span>
            </span>
            {lang.code === current && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSwitcher;
