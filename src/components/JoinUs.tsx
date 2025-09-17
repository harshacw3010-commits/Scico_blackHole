import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './JoinUs.css';

gsap.registerPlugin(ScrollTrigger);

interface JoinUsProps {
  onJoinClick?: () => void;
}

const JoinUs: React.FC<JoinUsProps> = ({ onJoinClick }) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const [isAnimating, setIsAnimating] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const [currentText, setCurrentText] = useState('');
  const [showCursor, setShowCursor] = useState(false);

  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const cameraRef = useRef<THREE.OrthographicCamera>();
  const blackHoleRef = useRef<THREE.Group>();
  const starfieldRef = useRef<THREE.Points>();

  const targetText = "VIBE WITH THE TRIBE";
  const animationTimelineRef = useRef<gsap.core.Timeline>();

  // Initialize Three.js scene
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(
      -window.innerWidth / 2, window.innerWidth / 2,
      window.innerHeight / 2, -window.innerHeight / 2,
      0.1, 1000
    );

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;

    camera.position.z = 1;

    // Create starfield
    createStarfield(scene);

    // Create black hole
    createBlackHole(scene);

    // Initialize elements as hidden to prevent glitch
    if (textRef.current) {
      gsap.set(textRef.current, { opacity: 0 });
    }

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      const time = Date.now() * 0.001;

      // Update star twinkling
      if (starfieldRef.current) {
        const material = starfieldRef.current.material as THREE.ShaderMaterial;
        if (material.uniforms) {
          material.uniforms.time.value = time;
        }
      }

      // Update black hole animations
      if (blackHoleRef.current) {
        blackHoleRef.current.children.forEach((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.ShaderMaterial) {
            if (child.material.uniforms && child.material.uniforms.time) {
              child.material.uniforms.time.value = time;
            }
          } else if (child instanceof THREE.Points && child.material instanceof THREE.ShaderMaterial) {
            if (child.material.uniforms && child.material.uniforms.time) {
              child.material.uniforms.time.value = time;
            }
          }
        });

        // Slow rotation for the entire black hole system
        blackHoleRef.current.rotation.z += 0.001;
      }

      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      camera.left = -window.innerWidth / 2;
      camera.right = window.innerWidth / 2;
      camera.top = window.innerHeight / 2;
      camera.bottom = -window.innerHeight / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  // Create starfield
  const createStarfield = (scene: THREE.Scene) => {
    const starCount = 800;
    const positions = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);

    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 4000;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4000;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1000;

      sizes[i] = Math.random() * 2 + 0.5;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 }
      },
      vertexShader: `
        attribute float size;
        uniform float time;
        varying float vAlpha;
        
        void main() {
          vAlpha = 0.3 + 0.2 * sin(time * 2.0 + position.x * 0.01);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        
        void main() {
          float dist = distance(gl_PointCoord, vec2(0.5));
          if (dist > 0.5) discard;
          
          float alpha = (1.0 - dist * 2.0) * vAlpha;
          gl_FragColor = vec4(1.0, 1.0, 1.0, alpha * 0.8);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending
    });

    const stars = new THREE.Points(geometry, material);
    starfieldRef.current = stars;
    scene.add(stars);
  };

  // Create black hole with accretion disk
  const createBlackHole = (scene: THREE.Scene) => {
    const blackHoleGroup = new THREE.Group();

    // Event horizon (pure black circle with subtle edge)
    const horizonGeometry = new THREE.CircleGeometry(45, 64);
    const horizonMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        varying vec2 vUv;
        
        void main() {
          vec2 center = vec2(0.5);
          float dist = distance(vUv, center);
          
          // Pure black with very subtle edge distortion
          float edgeGlow = smoothstep(0.48, 0.5, dist) * 0.1;
          gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0 - edgeGlow);
        }
      `,
      transparent: false
    });
    const horizon = new THREE.Mesh(horizonGeometry, horizonMaterial);
    blackHoleGroup.add(horizon);

    // Gravitational lensing ring with realistic colors
    const ringGeometry = new THREE.RingGeometry(45, 120, 128);
    const ringMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying float vDistance;
        void main() {
          vUv = uv;
          vec2 center = vec2(0.5);
          vDistance = distance(uv, center);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        varying vec2 vUv;
        varying float vDistance;
        
        void main() {
          vec2 center = vec2(0.5);
          float dist = vDistance * 2.0;
          
          // Create realistic lensing effect
          float innerEdge = smoothstep(0.85, 0.95, dist);
          float outerFade = 1.0 - smoothstep(1.8, 2.4, dist);
          float ringMask = innerEdge * outerFade;
          
          // Realistic accretion disk colors - hot plasma
          vec3 innerColor = vec3(1.0, 0.9, 0.7); // Hot white-yellow
          vec3 middleColor = vec3(0.3, 0.8, 1.0); // Cyan (matching site theme)
          vec3 outerColor = vec3(0.1, 0.3, 0.8); // Deep blue
          
          // Temperature gradient
          float tempGradient = smoothstep(0.9, 1.6, dist);
          vec3 color = mix(innerColor, middleColor, tempGradient * 0.7);
          color = mix(color, outerColor, tempGradient);
          
          // Add turbulence and rotation
          float angle = atan(vUv.y - 0.5, vUv.x - 0.5);
          float rotation = time * 0.5 + dist * 3.0;
          float turbulence = sin(angle * 8.0 + rotation) * 0.3 + 
                           sin(angle * 16.0 - rotation * 1.5) * 0.2;
          
          float intensity = ringMask * (0.6 + 0.4 * turbulence);
          intensity *= (0.8 + 0.2 * sin(time * 2.0 + dist * 5.0));
          
          gl_FragColor = vec4(color, intensity * 0.9);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });

    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    blackHoleGroup.add(ring);

    // Accretion plumes (realistic plasma jets)
    createAccretionPlumes(blackHoleGroup);

    blackHoleGroup.scale.set(0, 0, 1);
    blackHoleRef.current = blackHoleGroup;
    scene.add(blackHoleGroup);
  };

  // Create realistic accretion plumes and jets
  const createAccretionPlumes = (group: THREE.Group) => {
    // Main accretion disk particles
    const particleCount = 2000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 50 + Math.random() * 80;
      const height = (Math.random() - 0.5) * 20;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius;
      positions[i * 3 + 2] = height;

      // Color based on distance (temperature)
      const temp = 1.0 - (radius - 50) / 80;
      colors[i * 3] = Math.min(1.0, temp * 1.2); // Red
      colors[i * 3 + 1] = temp * 0.8 + 0.2; // Green
      colors[i * 3 + 2] = Math.min(1.0, (1.0 - temp) * 1.5 + 0.3); // Blue

      sizes[i] = Math.random() * 3 + 1;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const particleMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 }
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        uniform float time;
        varying vec3 vColor;
        varying float vAlpha;
        
        void main() {
          vColor = color;
          
          // Orbital motion
          float angle = atan(position.y, position.x);
          float radius = length(position.xy);
          float speed = 1.0 / (radius * 0.01 + 1.0);
          
          vec3 newPos = position;
          newPos.x = cos(angle + time * speed) * radius;
          newPos.y = sin(angle + time * speed) * radius;
          
          vAlpha = 0.7 + 0.3 * sin(time * 3.0 + radius * 0.1);
          
          vec4 mvPosition = modelViewMatrix * vec4(newPos, 1.0);
          gl_PointSize = size * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        
        void main() {
          float dist = distance(gl_PointCoord, vec2(0.5));
          if (dist > 0.5) discard;
          
          float alpha = (1.0 - dist * 2.0) * vAlpha;
          gl_FragColor = vec4(vColor, alpha * 0.6);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      vertexColors: true
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    group.add(particles);

    // Polar jets (realistic black hole jets)
    for (let pole = 0; pole < 2; pole++) {
      const jetGeometry = new THREE.ConeGeometry(8, 200, 8, 1, true);
      const jetMaterial = new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 }
        },
        vertexShader: `
          varying vec2 vUv;
          varying float vHeight;
          void main() {
            vUv = uv;
            vHeight = position.y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float time;
          varying vec2 vUv;
          varying float vHeight;
          
          void main() {
            float intensity = (1.0 - abs(vHeight) / 100.0) * 0.3;
            intensity *= (0.8 + 0.2 * sin(time * 4.0 + vHeight * 0.1));
            
            // Cyan jet color matching site theme
            vec3 jetColor = vec3(0.3, 0.8, 1.0);
            gl_FragColor = vec4(jetColor, intensity);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });

      const jet = new THREE.Mesh(jetGeometry, jetMaterial);
      jet.position.y = pole === 0 ? 100 : -100;
      jet.rotation.x = pole === 0 ? 0 : Math.PI;
      group.add(jet);
    }
  };

  // Typewriter effect
  const typeText = () => {
    let index = 0;
    setCurrentText('');
    setShowCursor(true);

    const typeInterval = setInterval(() => {
      if (index < targetText.length) {
        // Cursor blink before each character
        setShowCursor(false);
        setTimeout(() => {
          setCurrentText(targetText.substring(0, index + 1));
          setShowCursor(true);
          index++;
        }, 30);
      } else {
        clearInterval(typeInterval);
        setTimeout(() => setShowCursor(false), 500);
      }
    }, 150); // Slowed down from 100ms to 150ms per character
  };

  // Start animation sequence (no glitch reset)
  const startAnimation = () => {
    // Kill any existing timeline to prevent conflicts
    if (animationTimelineRef.current) {
      animationTimelineRef.current.kill();
    }

    // Immediately hide elements to prevent glitch (synchronous)
    if (textRef.current) {
      gsap.set(textRef.current, { opacity: 0 });
    }
    if (buttonRef.current) {
      gsap.set(buttonRef.current, { opacity: 0, pointerEvents: 'none' });
    }

    // Reset states immediately (no visual elements)
    setIsAnimating(true);
    setShowButton(false);
    setCurrentText('');
    setShowCursor(false);

    // Reset visual elements smoothly
    if (blackHoleRef.current) {
      gsap.set(blackHoleRef.current.scale, { x: 0, y: 0, z: 1 });
    }

    // Create new timeline
    const tl = gsap.timeline();

    // Timeline sequence
    tl.to({}, { duration: 0.6 }) // Initial pause
      .call(() => {
        // Show text container and start typing
        if (textRef.current) {
          gsap.set(textRef.current, { opacity: 1 });
        }
        typeText();
      }) // Start typing
      .to({}, { duration: 2.8 }) // Typing duration (slower for better effect)
      .call(() => {
        if (blackHoleRef.current) {
          gsap.to(blackHoleRef.current.scale, {
            x: 1,
            y: 1,
            duration: 1.2,
            ease: "power2.inOut"
          });
        }
      }) // Portal unfold
      .to({}, { duration: 1.2 })
      .call(() => {
        if (blackHoleRef.current) {
          gsap.to(blackHoleRef.current.scale, {
            x: 3,
            y: 3,
            duration: 1.6,
            ease: "power2.inOut"
          });
        }
      }) // Grow & intensify
      .to({}, { duration: 1.6 })
      .call(() => {
        if (blackHoleRef.current) {
          gsap.to(blackHoleRef.current.scale, {
            x: 15,
            y: 15,
            duration: 1.0,
            ease: "power2.inOut"
          });
        }
        if (textRef.current) {
          gsap.to(textRef.current, {
            opacity: 0,
            duration: 0.4
          });
        }
      }) // Total cover & fade text
      .to({}, { duration: 1.3 }) // Hold black
      .call(() => {
        setShowButton(true);
        // Show button smoothly
        if (buttonRef.current) {
          gsap.set(buttonRef.current, { pointerEvents: 'auto' });
          gsap.fromTo(buttonRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.3 }
          );
        }
      }); // Show CTA

    // Update the timeline reference
    animationTimelineRef.current = tl;
  };

  // Main animation timeline setup
  useEffect(() => {
    if (!sectionRef.current) return;

    // Scroll trigger - triggers every time
    ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top center",
      end: "bottom top",
      onEnter: () => {
        startAnimation();
      },
      onEnterBack: () => {
        startAnimation(); // Play animation when scrolling back up too
      }
    });

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []); // No dependencies - this should only run once

  return (
    <section ref={sectionRef} className="join-us-section">
      <canvas ref={canvasRef} className="join-us-canvas" />

      <div ref={textRef} className="join-us-text">
        <span className="typewriter-text">{currentText}</span>
        {showCursor && <span className="cursor">█</span>}
      </div>

      <AnimatePresence>
        {showButton && (
          <motion.div
            ref={buttonRef}
            className="vmv-container"
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 20
            }}
          >


            {/* Mission - Left */}
            <div className="vmv-item mission" data-position="left">
              <div className="vmv-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z"
                    fill="currentColor" />
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
              </div>
              <span className="vmv-text">Mission</span>
              <div className="vmv-tooltip">
                Advancing human potential through scientific curiosity and practical innovation
              </div>
            </div>

            {/* Values - Top Center */}
            <div className="vmv-item values" data-position="top-center">
              <div className="vmv-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L15.09 8.26L22 9L15.09 9.74L12 16L8.91 9.74L2 9L8.91 8.26L12 2Z"
                    stroke="currentColor" strokeWidth="1.5" fill="none" />
                  <path d="M12 6L13.5 10.5L18 12L13.5 13.5L12 18L10.5 13.5L6 12L10.5 10.5L12 6Z"
                    fill="currentColor" />
                </svg>
              </div>
              <span className="vmv-text">Values</span>
              <div className="vmv-tooltip">
                Integrity, curiosity, collaboration, and relentless pursuit of excellence
              </div>
            </div>

            {/* Vision - Right */}
            <div className="vmv-item vision" data-position="right">
              <div className="vmv-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22"
                    stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="12" cy="12" r="1" fill="currentColor" />
                </svg>
              </div>
              <span className="vmv-text">Vision</span>
              <div className="vmv-tooltip">
                A world where science seamlessly integrates into daily life for human flourishing
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default JoinUs;