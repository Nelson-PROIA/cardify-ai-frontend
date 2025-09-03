"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedStatProps {
  value: number;
  suffix: string;
  label: string;
  delay: number;
}

export function AnimatedStat({ value, suffix, label, delay }: AnimatedStatProps) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const formatCount = (count: number) => {
    if (suffix === "★") {
      return count.toFixed(1);
    } else if (suffix === "%") {
      return count.toString();
    } else {
      return count.toLocaleString();
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            
            // Start animation after delay
            setTimeout(() => {
              const duration = 2000; // 2 seconds
              const steps = 60;
              const startValue = suffix === "★" ? 3.0 : 0;
              const increment = (value - startValue) / steps;
              let current = startValue;
              
              const timer = setInterval(() => {
                current += increment;
                if (current >= value) {
                  setCount(value);
                  clearInterval(timer);
                } else {
                  setCount(suffix === "★" ? Math.round(current * 10) / 10 : Math.floor(current));
                }
              }, duration / steps);
            }, delay);
          }
        });
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [value, delay, hasAnimated, suffix]);

  return (
    <div ref={ref} className="text-center">
      <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
        {formatCount(count)}{suffix}
      </div>
      <div className="text-muted-foreground text-sm md:text-base">
        {label}
      </div>
    </div>
  );
}
