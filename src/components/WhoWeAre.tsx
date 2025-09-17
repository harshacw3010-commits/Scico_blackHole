import React, { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { Telescope, Rocket, Sparkles } from 'lucide-react';

// Step data
const steps = [
  {
    id: "vision",
    icon: Telescope,
    title: "VISION",
    oneliner: "Curiosity compounding into progress for everyone.",
    bullets: [
      "Science that feels human.",
      "Tools that improve daily life.",
      "Wonder without the fluff."
    ]
  },
  {
    id: "mission",
    icon: Rocket,
    title: "MISSION",
    oneliner: "Translate cutting-edge research into practical stories, systems, and tools.",
    bullets: [
      "Explain clearly.",
      "Test rigorously.",
      "Share playfully."
    ]
  },
  {
    id: "values",
    icon: Sparkles,
    title: "VALUES",
    oneliner: "How we behave when no one is watching.",
    bullets: [
      "Evidence first.",
      "Playful rigor.",
      "Compounding habits.",
      "Ownership."
    ]
  }
];

// Custom hook for step progress
export const useStepProgress = (scrollProgress: number): number => {
  const stepIndex = Math.floor(scrollProgress * 3);
  return Math.min(stepIndex, 2);
};

// Starfield component
const Starfield: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Generate stars
    const stars: Array<{ x: number; y: number; opacity: number; size: number }> = [];
    for (let i = 0; i < 150; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        opacity: Math.random() * 0.3 + 0.1,
        size: Math.random() * 1.5 + 0.5
      });
    }

    const drawStars = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(183, 217, 216, ${star.opacity})`;
        ctx.fill();
      });
    };

    drawStars();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ opacity: 0.4 }}
    />
  );
};

// Energy Core component
const EnergyCore: React.FC<{ 
  activeStep: number; 
  rotation: number; 
  prefersReducedMotion: boolean 
}> = ({ activeStep, rotation, prefersReducedMotion }) => {
  return (
    <div className="relative flex items-center justify-center">
      {/* Core circle */}
      <div 
        className="relative w-60 h-60 md:w-[420px] md:h-[420px] rounded-full"
        style={{
          background: `radial-gradient(circle at center, rgba(55, 230, 220, ${0.12 + activeStep * 0.03}) 0%, transparent 60%)`,
          boxShadow: `inset 0 0 60px rgba(55, 230, 220, ${0.15 + activeStep * 0.05})`
        }}
      >
        {/* Rotating ring */}
        <div
          className="absolute inset-0 rounded-full border border-teal-400/20"
          style={{
            transform: prefersReducedMotion ? 'none' : `rotate(${rotation}deg)`,
            boxShadow: `0 0 20px rgba(55, 230, 220, ${0.1 + activeStep * 0.05})`
          }}
        />
        
        {/* Inner glow ring */}
        <div
          className="absolute inset-4 rounded-full border border-teal-400/10"
          style={{
            boxShadow: `inset 0 0 40px rgba(55, 230, 220, ${0.08 + activeStep * 0.02})`
          }}
        />
      </div>
    </div>
  );
};

// Step content component
const StepContent: React.FC<{
  step: typeof steps[0];
  index: number;
  isActive: boolean;
  opacity: number;
  scale: number;
}> = ({ step, index, isActive, opacity, scale }) => {
  const Icon = step.icon;

  return (
    <motion.div
      className="space-y-6"
      style={{ opacity, scale }}
      transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {/* Step indicator */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-mono text-teal-400 tracking-wider">
          {String(index + 1).padStart(2, '0')}
        </span>
        <Icon className="w-5 h-5 text-teal-400" />
      </div>

      {/* Title */}
      <h2 className="text-4xl md:text-5xl font-semibold text-slate-50 tracking-wide font-['Space_Grotesk']">
        {step.title}
      </h2>

      {/* One-liner */}
      <p className="text-xl md:text-2xl text-slate-200 leading-relaxed font-medium">
        {step.oneliner}
      </p>

      {/* Bullets */}
      <ul className="space-y-3">
        {step.bullets.map((bullet, i) => (
          <li key={i} className="flex items-start gap-3 text-slate-300">
            <span className="w-1.5 h-1.5 bg-teal-400 rounded-full mt-2.5 flex-shrink-0" />
            <span className="text-lg leading-relaxed">{bullet}</span>
          </li>
        ))}
      </ul>

      {/* Ghost button */}
      <motion.button
        className="group relative mt-8 px-6 py-3 border border-teal-400/30 rounded-lg text-teal-400 hover:text-teal-300 transition-colors duration-200"
        whileHover={{ scale: 1.02 }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          e.currentTarget.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px) scale(1.02)`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translate(0px, 0px) scale(1)';
        }}
      >
        <span className="relative z-10">
          {index === 0 ? 'Explore Vision' : index === 1 ? 'Work with us' : 'Join the team'}
        </span>
        <div className="absolute inset-0 bg-teal-400/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
      </motion.button>
    </motion.div>
  );
};

const WhoWeAre: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    
    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Scroll progress
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"]
  });

  // Smooth scroll progress
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001
  });

  // Transform values
  const rotation = useTransform(smoothProgress, [0, 1], [0, 240]);
  const activeStep = useStepProgress(smoothProgress.get());

  // URL hash sync
  useEffect(() => {
    const currentStep = useStepProgress(smoothProgress.get());
    const stepId = steps[currentStep]?.id;
    if (stepId && window.location.hash !== `#${stepId}`) {
      window.history.replaceState(null, '', `#${stepId}`);
    }
  }, [smoothProgress]);

  return (
    <section
      id="who-we-are"
      ref={sectionRef}
      className="relative min-h-[320vh] bg-slate-950"
      style={{ backgroundColor: '#05090A' }}
    >
      {/* Background elements */}
      <div className="absolute inset-0">
        {/* Starfield */}
        <Starfield />
        
        {/* Center vignette */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(circle at center, transparent 0%, rgba(5, 9, 10, 0.3) 70%)'
          }}
        />
        
        {/* Energy rails */}
        <div 
          className="absolute left-1/4 top-0 w-px h-full opacity-20"
          style={{
            background: 'linear-gradient(to bottom, transparent 0%, rgba(55, 230, 220, 0.1) 20%, rgba(55, 230, 220, 0.1) 80%, transparent 100%)'
          }}
        />
        <div 
          className="absolute right-1/4 top-0 w-px h-full opacity-20"
          style={{
            background: 'linear-gradient(to bottom, transparent 0%, rgba(55, 230, 220, 0.1) 20%, rgba(55, 230, 220, 0.1) 80%, transparent 100%)'
          }}
        />
      </div>

      {/* Sticky container */}
      <div className="sticky top-0 min-h-screen flex items-center justify-center px-6 md:px-24">
        <div className="w-full max-w-7xl mx-auto">
          {/* Kicker label */}
          <div className="text-center mb-12">
            <span className="text-sm font-mono text-teal-400 tracking-[0.2em] uppercase">
              Who We Are
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
            {/* Content column */}
            <div className="order-2 lg:order-1 space-y-8">
              {steps.map((step, index) => {
                const progress = smoothProgress.get();
                const stepProgress = progress * 3 - index;
                const isActive = stepProgress >= 0 && stepProgress < 1;
                const opacity = isActive ? 1 : stepProgress > 1 ? 0 : 0.4;
                const scale = isActive ? 1.02 : 1;

                return (
                  <div key={step.id} className={isActive ? 'block' : 'hidden lg:block'}>
                    <StepContent
                      step={step}
                      index={index}
                      isActive={isActive}
                      opacity={opacity}
                      scale={scale}
                    />
                  </div>
                );
              })}
            </div>

            {/* Energy core */}
            <div className="order-1 lg:order-2 flex justify-center">
              <EnergyCore
                activeStep={activeStep}
                rotation={rotation.get()}
                prefersReducedMotion={prefersReducedMotion}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhoWeAre;