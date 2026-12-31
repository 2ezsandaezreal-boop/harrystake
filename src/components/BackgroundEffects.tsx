import './BackgroundEffects.css'

const BackgroundEffects = () => {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none -z-10">
      {/* Sky colours come from the time-of-day variables in index.css */}
      <div className="absolute inset-0 blur-3xl opacity-90 -z-0" style={{ background: "var(--gradient-hero)" }} />

      <div className="aurora top-[10%]"></div>
      <div className="aurora aurora--slow top-[55%]"></div>

      <div className="blob top-1/3 right-[70%] -z-10"></div>
      <div className="blob top-2/3 left-5/6 -z-10"></div>
      <div className="blob top-1/2 left-2/3 -z-10"></div>
      <div className="blob bottom-10 left-3/3 -z-10"></div>


    </div>
  );
};

export default BackgroundEffects;
