import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Star, Zap } from 'lucide-react';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

interface FloatingIcon {
  id: number;
  x: number;
  y: number;
  Icon: typeof Sparkles;
  duration: number;
  delay: number;
}

interface ParticleEffectProps {
  count?: number;
}

export default function ParticleEffect({ count = 30 }: ParticleEffectProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [floatingIcons, setFloatingIcons] = useState<FloatingIcon[]>([]);

  useEffect(() => {
    const newParticles: Particle[] = [];
    
    for (let i = 0; i < count; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 2 + Math.random() * 4,
        duration: 10 + Math.random() * 20,
        delay: Math.random() * 5,
        opacity: 0.1 + Math.random() * 0.3
      });
    }
    
    setParticles(newParticles);

    const icons = [Sparkles, Star, Zap];
    const newFloatingIcons: FloatingIcon[] = [];
    
    for (let i = 0; i < 6; i++) {
      newFloatingIcons.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        Icon: icons[Math.floor(Math.random() * icons.length)],
        duration: 8 + Math.random() * 4,
        delay: Math.random() * 3
      });
    }
    
    setFloatingIcons(newFloatingIcons);
  }, [count]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          initial={{
            x: `${particle.x}vw`,
            y: `${particle.y}vh`,
            opacity: 0,
            scale: 0
          }}
          animate={{
            x: [
              `${particle.x}vw`,
              `${particle.x + (Math.random() * 30 - 15)}vw`,
              `${particle.x}vw`
            ],
            y: [
              `${particle.y}vh`,
              `${particle.y + (Math.random() * 30 - 15)}vh`,
              `${particle.y}vh`
            ],
            opacity: [0, particle.opacity, 0],
            scale: [0, 1, 0]
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute rounded-full bg-white blur-sm"
          style={{
            width: particle.size,
            height: particle.size
          }}
        />
      ))}

      {floatingIcons.map((item) => {
        const Icon = item.Icon;
        return (
          <motion.div
            key={item.id}
            initial={{
              x: `${item.x}vw`,
              y: `${item.y}vh`,
              opacity: 0,
              scale: 0,
              rotate: 0
            }}
            animate={{
              opacity: [0, 0.6, 0],
              scale: [0, 1.2, 0],
              rotate: [0, 180, 360],
              y: [`${item.y}vh`, `${(item.y + 30) % 100}vh`]
            }}
            transition={{
              duration: item.duration,
              delay: item.delay,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute"
          >
            <Icon className="w-6 h-6 text-white" />
          </motion.div>
        );
      })}
    </div>
  );
}
