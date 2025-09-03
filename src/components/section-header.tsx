import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  subtitle: string;
  titleSize?: "sm" | "md" | "lg" | "xl";
  subtitleSize?: "sm" | "md" | "lg";
  className?: string;
}

export function SectionHeader({ 
  title, 
  subtitle, 
  titleSize = "lg", 
  subtitleSize = "md",
  className 
}: SectionHeaderProps) {
  const titleClasses = {
    sm: "text-3xl md:text-4xl",
    md: "text-4xl md:text-5xl", 
    lg: "text-5xl md:text-6xl",
    xl: "text-6xl md:text-7xl"
  };

  const subtitleClasses = {
    sm: "text-base md:text-lg",
    md: "text-lg md:text-xl",
    lg: "text-xl md:text-2xl"
  };

  return (
    <div className={cn("text-center", className)}>
      <h2 className={cn(
        "font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-10 break-words",
        titleClasses[titleSize],
        "leading-normal md:leading-normal"
      )}>
        {title}
      </h2>
      <p className={cn(
        "text-muted-foreground max-w-2xl mx-auto leading-relaxed break-words",
        subtitleClasses[subtitleSize]
      )}>
        {subtitle}
      </p>
    </div>
  );
}
