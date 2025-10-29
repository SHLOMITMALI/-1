import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function Confetti() {
  const [confetti, setConfetti] = useState([]);

  useEffect(() => {
    const pieces = [];
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
    const shapes = ['circle', 'square', 'triangle'];

    for (let i = 0; i < 100; i++) {
      pieces.push({
        id: i,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        startX: Math.random() * window.innerWidth,
        endX: Math.random() * window.innerWidth,
        delay: Math.random() * 0.5,
        duration: 2 + Math.random() * 2,
        rotation: Math.random() * 720 - 360,
        size: 10 + Math.random() * 15
      });
    }

    setConfetti(pieces);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {confetti.map((piece) => (
        <motion.div
          key={piece.id}
          initial={{
            x: piece.startX,
            y: -50,
            opacity: 1,
            rotate: 0,
            scale: 1
          }}
          animate={{
            x: piece.endX,
            y: window.innerHeight + 50,
            opacity: [1, 1, 0],
            rotate: piece.rotation,
            scale: [1, 1.2, 0.8]
          }}
          transition={{
            duration: piece.duration,
            delay: piece.delay,
            ease: "easeIn"
          }}
          style={{
            position: 'absolute',
            width: piece.size,
            height: piece.size,
            backgroundColor: piece.color,
            borderRadius: piece.shape === 'circle' ? '50%' : piece.shape === 'triangle' ? '0' : '0',
            clipPath: piece.shape === 'triangle' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : 'none'
          }}
        />
      ))}

      {/* Emoji celebration */}
      {['🎉', '🎊', '✨', '🌟', '💫', '⭐'].map((emoji, i) => (
        <motion.div
          key={emoji + i}
          initial={{
            x: Math.random() * window.innerWidth,
            y: -50,
            opacity: 1,
            scale: 0,
            rotate: 0
          }}
          animate={{
            y: window.innerHeight + 50,
            opacity: [0, 1, 1, 0],
            scale: [0, 1.5, 1.5, 0],
            rotate: 360
          }}
          transition={{
            duration: 3 + Math.random(),
            delay: Math.random() * 0.5,
            ease: "easeOut"
          }}
          className="absolute text-4xl"
        >
          {emoji}
        </motion.div>
      ))}
    </div>
  );
}
