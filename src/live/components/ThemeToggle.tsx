import { Moon, Sun } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { useTheme } from "./ThemeProvider";
import { cn } from "@live/lib/utils";

interface Props {
  className?: string;
  size?: "sm" | "icon";
}

const ThemeToggle = ({ className, size = "sm" }: Props) => {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  return (
    <Button
      variant="ghost"
      size={size === "icon" ? "icon" : "sm"}
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn("gap-2", className)}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
};

export default ThemeToggle;
