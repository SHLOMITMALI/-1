import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface ConfettiPiece {
  id: number;
  color: string;
  shape: 'circle' | 'square' | 'triangle' | 'star' | 'diamond';
  startX: number;
  endX: number;
  delay: number;
  duration: number;
  rotation: number;
  size: number;
}

export default function Confetti() {
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const pieces: ConfettiPiece[] = [];
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
    const shapes: Array<'circle' | 'square' | 'triangle' | 'star' | 'diamond'> = ['circle', 'square', 'triangle', 'star', 'diamond'];

    for (let i = 0; i < 150; i++) {
      pieces.push({
        id: i,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        startX: Math.random() * window.innerWidth,
        endX: Math.random() * window.innerWidth,
        delay: Math.random() * 0.5,
        duration: 2 + Math.random() * 2,
        rotation: Math.random() * 720 - 360,
        size: 8 + Math.random() * 20
      });
    }

    setConfetti(pieces);
  }, []);

  const getShapeClipPath = (shape: string) => {
    switch (shape) {
      case 'triangle':
        return 'polygon(50% 0%, 0% 100%, 100% 100%)';
      case 'star':
        return 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)';
      case 'diamond':
        return 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)';
      default:
        return 'none';
    }
  };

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
            borderRadius: piece.shape === 'circle' ? '50%' : '0',
            clipPath: getShapeClipPath(piece.shape)
          }}
        />
      ))}
    </div>
  );
}
