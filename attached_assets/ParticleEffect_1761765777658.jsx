import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function ParticleEffect({ count = 30 }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const newParticles = [];
    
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

      {/* Floating sparkles */}
      {['✨', '💫', '⭐'].map((emoji, i) => (
        <motion.div
          key={emoji + i}
          initial={{
            x: `${Math.random() * 100}vw`,
            y: `${Math.random() * 100}vh`,
            opacity: 0,
            scale: 0,
            rotate: 0
          }}
          animate={{
            opacity: [0, 0.6, 0],
            scale: [0, 1.2, 0],
            rotate: [0, 180, 360],
            y: [`${Math.random() * 100}vh`, `${Math.random() * 100}vh`]
          }}
          transition={{
            duration: 8 + Math.random() * 4,
            delay: Math.random() * 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute text-2xl"
        >
          {emoji}
        </motion.div>
      ))}
    </div>
  );
}
