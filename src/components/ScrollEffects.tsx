import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
  type Variants,
} from "framer-motion";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

const spring = { type: "spring", stiffness: 260, damping: 24 } as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: spring },
};

export const slideFrom = (x: number): Variants => ({
  hidden: { opacity: 0, x },
  show: { opacity: 1, x: 0, transition: spring },
});

export const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.85 },
  show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 220, damping: 18 } },
};

export const staggerContainer = (stagger = 0.08, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

type StaggerProps = HTMLMotionProps<"div"> & { stagger?: number; delay?: number; amount?: number };

// Children wrapped in StaggerItem animate in one after another the first time this scrolls into view.
export const Stagger = ({ stagger, delay, amount = 0.2, ...props }: StaggerProps) => (
  <motion.div
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount }}
    variants={staggerContainer(stagger, delay)}
    {...props}
  />
);

export const StaggerItem = ({ variants = fadeUp, ...props }: HTMLMotionProps<"div">) => (
  <motion.div variants={variants} {...props} />
);

const wordVariants: Variants = {
  hidden: { opacity: 0, y: "0.5em", rotateX: -75, filter: "blur(8px)" },
  show: { opacity: 1, y: "0em", rotateX: 0, filter: "blur(0px)", transition: { type: "spring", stiffness: 200, damping: 20 } },
};

// Words flip up one at a time; the parent needs a staggerContainer variant to set the pace.
export const SplitText = ({ text, className }: { text: string; className?: string }) => (
  <>
    {text.split(" ").map((word, i) => (
      <span key={i}>
        {i > 0 && " "}
        <motion.span variants={wordVariants} className={cn("inline-block origin-bottom", className)}>
          {word}
        </motion.span>
      </span>
    ))}
  </>
);

const isMouse = (e: PointerEvent) => e.pointerType === "mouse";

// Card leans toward the cursor in 3D with a soft glare that follows it. Mouse only, so touch scrolling is untouched.
export const Tilt = ({ children, className, max = 10 }: { children: ReactNode; className?: string; max?: number }) => {
  const reduceMotion = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 200, damping: 20 });
  const sy = useSpring(py, { stiffness: 200, damping: 20 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const glareX = useTransform(sx, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(sy, [0, 1], ["0%", "100%"]);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.16), transparent 55%)`;

  if (reduceMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={cn("group/tilt relative", className)}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={(e) => {
        if (!isMouse(e)) return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
    >
      {children}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
        style={{ background: glare }}
      />
    </motion.div>
  );
};

// Pulls its child toward the cursor while hovered, then springs back.
export const Magnetic = ({ children, strength = 0.3 }: { children: ReactNode; strength?: number }) => {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 250, damping: 15, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 250, damping: 15, mass: 0.3 });

  if (reduceMotion) return <>{children}</>;

  return (
    <motion.div
      className="inline-block"
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (!isMouse(e)) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
};

// Soft violet light that trails the mouse across the whole page.
export const CursorGlow = () => {
  const reduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const sx = useSpring(x, { stiffness: 300, damping: 40 });
  const sy = useSpring(y, { stiffness: 300, damping: 40 });

  useEffect(() => {
    if (reduceMotion || !window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    const move = (e: globalThis.PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [reduceMotion, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed -left-56 -top-56 z-[60] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.13),transparent_65%)] mix-blend-screen"
      style={{ x: sx, y: sy }}
    />
  );
};

// Thin bar along the top of the screen that fills as the page is read.
export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[10000] h-[3px] origin-left bg-gradient-to-r from-violet-600 via-violet-300 to-white shadow-[0_0_12px_rgba(167,139,250,0.8)]"
      style={{ scaleX }}
    />
  );
};

// Hero drifts down and fades as the next section slides over it.
export const HeroParallax = ({ children }: { children: ReactNode }) => {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, 160]);
  const scale = useTransform(scrollY, [0, 900], [1, 0.94]);
  const opacity = useTransform(scrollY, [0, 750], [1, 0.25]);

  if (reduceMotion) return <>{children}</>;

  return (
    <motion.div style={{ y, scale, opacity, transformOrigin: "50% 0%" }}>
      {children}
    </motion.div>
  );
};

// Section rises, scales up and fades in, tied to scroll position, with a glow line drawn across its top.
// Don't wrap anything with position: fixed children; the transform would re-anchor them.
export const ScrollReveal = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.6"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const y = useTransform(progress, [0, 1], [90, 0]);
  const scale = useTransform(progress, [0, 1], [0.95, 1]);
  const opacity = useTransform(progress, [0, 1], [0.1, 1]);
  const lineScale = useTransform(progress, [0.3, 1], [0, 1]);

  if (reduceMotion) return <div ref={ref}>{children}</div>;

  return (
    <div ref={ref} className="relative">
      <motion.div style={{ y, scale, opacity, transformOrigin: "50% 0%" }}>
        {children}
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto h-px max-w-5xl bg-gradient-to-r from-transparent via-violet-300/70 to-transparent"
        style={{ scaleX: lineScale }}
      />
    </div>
  );
};

// Floating button with a ring that tracks how far down the page you are.
export const BackToTop = () => {
  const { scrollY, scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);
  const ring = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });

  useMotionValueEvent(scrollY, "change", (value) => setVisible(value > 700));

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 320, damping: 22 }}
          // Sits above the FAQ chat button in the same corner.
          className="fixed bottom-[5.5rem] right-5 z-[9000] grid h-12 w-12 place-items-center rounded-full border border-white/10 bg-[#050608]/90 text-white shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl sm:bottom-[6.5rem] sm:right-7"
        >
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
            <motion.circle
              cx="24"
              cy="24"
              r="22"
              fill="none"
              stroke="#a78bfa"
              strokeWidth="2"
              strokeLinecap="round"
              style={{ pathLength: ring }}
            />
          </svg>
          <ArrowUp className="relative h-4 w-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};

type Star = { x: number; y: number; r: number; depth: number; phase: number; speed: number };
type Ember = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number };
type Meteor = { x: number; y: number; vx: number; vy: number; life: number };

// Twinkling stars that drift with scroll, embers rising from the bottom and the odd shooting star.
// One fixed, screen-blended canvas over the sections (most have solid backgrounds) but under the nav; pauses while the tab is hidden and stays still for reduced motion.
export const StarField = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    let embers: Ember[] = [];
    let meteor: Meteor | null = null;
    let nextMeteor = performance.now() + 2500;
    let frame = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(220, Math.round((w * h) / 8000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.3,
        depth: Math.random() * 0.8 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.002 + 0.0008,
      }));
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const scroll = window.scrollY;

      for (const s of stars) {
        const y = (((s.y - scroll * s.depth * 0.12) % h) + h) % h;
        const twinkle = reduceMotion ? 0.7 : 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.globalAlpha = twinkle * s.depth * 0.7;
        ctx.fillStyle = s.depth > 0.75 ? "#ede9fe" : "#c4b5fd";
        ctx.beginPath();
        ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (reduceMotion) {
        ctx.globalAlpha = 1;
        return;
      }

      if (embers.length < 36 && Math.random() < 0.25) {
        const max = 260 + Math.random() * 260;
        embers.push({
          x: Math.random() * w,
          y: h + 10,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -(Math.random() * 0.6 + 0.35),
          r: Math.random() * 1.8 + 0.6,
          life: max,
          max,
        });
      }
      embers = embers.filter((e) => e.life > 0);
      for (const e of embers) {
        e.life -= 1;
        e.x += e.vx + Math.sin((e.max - e.life) * 0.03) * 0.25;
        e.y += e.vy;
        const fade = Math.sin((e.life / e.max) * Math.PI);
        ctx.globalAlpha = fade * 0.5;
        const glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4);
        glow.addColorStop(0, "rgba(196,181,253,1)");
        glow.addColorStop(1, "rgba(139,92,246,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!meteor && t > nextMeteor) {
        const speed = 9 + Math.random() * 5;
        const angle = Math.PI * (0.15 + Math.random() * 0.1);
        meteor = {
          x: Math.random() * w * 0.7 + w * 0.15,
          y: Math.random() * h * 0.3,
          vx: -Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 70,
        };
      }
      if (meteor) {
        const { x, y, vx, vy } = meteor;
        const tail = ctx.createLinearGradient(x, y, x - vx * 12, y - vy * 12);
        tail.addColorStop(0, "rgba(255,255,255,0.95)");
        tail.addColorStop(1, "rgba(167,139,250,0)");
        ctx.globalAlpha = Math.min(1, meteor.life / 25);
        ctx.strokeStyle = tail;
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - vx * 12, y - vy * 12);
        ctx.stroke();
        meteor.x += vx;
        meteor.y += vy;
        meteor.life -= 1;
        if (meteor.life <= 0) {
          meteor = null;
          nextMeteor = t + 3500 + Math.random() * 6000;
        }
      }

      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      draw(t);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reduceMotion) draw(0);
      else frame = requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else start();
    };

    const onResize = () => {
      resize();
      if (reduceMotion) draw(0);
    };

    // Without the animation loop, redraw on scroll so the star parallax still follows the page.
    const onScroll = () => draw(0);

    resize();
    start();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (reduceMotion) window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduceMotion]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[11] h-full w-full mix-blend-screen"
    />
  );
};

type Burst = { id: number; x: number; y: number };

const BURST_SPARKS = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2;
  const distance = 34 + (i % 3) * 12;
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, size: i % 2 ? 5 : 7 };
});

// Every click or tap throws a ring and a spray of violet sparks from the pointer.
export const ClickBurst = () => {
  const reduceMotion = useReducedMotion();
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    if (reduceMotion) return;
    let id = 0;
    const onDown = (e: globalThis.PointerEvent) => {
      const burst = { id: ++id, x: e.clientX, y: e.clientY };
      setBursts((current) => [...current.slice(-5), burst]);
      window.setTimeout(() => setBursts((current) => current.filter((b) => b.id !== burst.id)), 800);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [reduceMotion]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[10001]">
      {bursts.map((burst) => (
        <div key={burst.id} className="absolute" style={{ left: burst.x, top: burst.y }}>
          <motion.span
            className="absolute -left-5 -top-5 h-10 w-10 rounded-full border-2 border-violet-300"
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          />
          {BURST_SPARKS.map((spark, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full bg-gradient-to-br from-white to-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.9)]"
              style={{ width: spark.size, height: spark.size, left: -spark.size / 2, top: -spark.size / 2 }}
              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
              animate={{ x: spark.x, y: spark.y + 10, scale: 0, opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.2, 0.8, 0.3, 1] }}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
