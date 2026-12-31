import { useEffect, useRef, useState } from "react";

const AnimatedNumber = ({
  end,
  duration = 2000,
  separator = ",",
}: {
  end: number;
  duration?: number;
  separator?: string;
}) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLSpanElement | null>(null);
  const startTimestamp = useRef<number | null>(null);
  const frameId = useRef<number | null>(null);

  const formatNumber = (num: number) => {
    if (!separator) return Math.floor(num).toString();
    return Math.floor(num)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        } else {
          setIsVisible(false);
          setCount(0);
          startTimestamp.current = null;
          if (frameId.current) {
            cancelAnimationFrame(frameId.current);
            frameId.current = null;
          }
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);

    return () => {
      observer.disconnect();
      if (frameId.current) cancelAnimationFrame(frameId.current);
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const step = (timestamp: number) => {
      if (!startTimestamp.current) startTimestamp.current = timestamp;
      const progress = timestamp - startTimestamp.current;
      const progressRatio = Math.min(progress / duration, 1);
      const currentCount = end * progressRatio;

      setCount(currentCount);

      if (progress < duration) {
        frameId.current = requestAnimationFrame(step);
      }
    };

    frameId.current = requestAnimationFrame(step);

    return () => {
      if (frameId.current) cancelAnimationFrame(frameId.current);
      startTimestamp.current = null;
    };
  }, [end, duration, isVisible]);

  return (
    <span ref={ref} style={{ willChange: "contents" }}>
      {formatNumber(count)}+
    </span>
  );
};

export default AnimatedNumber;
