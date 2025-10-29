import { motion } from 'framer-motion';
import { Clock, CheckCircle } from 'lucide-react';

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  completedTime: number;
  totalTime: number;
  themeColors: {
    from: string;
    via: string;
    to: string;
    accent: string;
    glow: string;
  };
}

export default function ProgressBar({ 
  currentStep, 
  totalSteps, 
  completedTime, 
  totalTime, 
  themeColors 
}: ProgressBarProps) {
  const progress = (currentStep / totalSteps) * 100;
  const remainingTime = Math.max(0, totalTime - completedTime);

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds} שניות`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0 ? `${minutes}:${secs.toString().padStart(2, '0')} דקות` : `${minutes} דקות`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className={`w-10 h-10 rounded-full bg-gradient-to-br ${themeColors.accent} flex items-center justify-center shadow-lg`}
              data-testid="progress-current-step-badge"
            >
              <span className="text-white font-bold text-sm">{currentStep}</span>
            </motion.div>
            <div>
              <h3 className="text-white font-bold text-lg" data-testid="progress-question-title">שאלה {currentStep} מתוך {totalSteps}</h3>
              <p className="text-white/70 text-sm" data-testid="progress-percentage">{Math.round(progress)}% הושלם</p>
            </div>
          </div>

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.5 }}
            className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full"
            data-testid="progress-time-remaining"
          >
            <Clock className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-medium">
              נותרו {formatTime(remainingTime)}
            </span>
          </motion.div>
        </div>

        {/* Progress Bar */}
        <div className="relative h-4 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm" data-testid="progress-bar-container">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={`absolute inset-y-0 right-0 bg-gradient-to-l ${themeColors.accent} rounded-full shadow-lg`}
            data-testid="progress-bar-fill"
          >
            <motion.div
              animate={{
                x: [0, 100, 0]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "linear"
              }}
              className="absolute inset-0 bg-gradient-to-l from-transparent via-white/30 to-transparent"
            />
          </motion.div>
        </div>

        {/* Step Indicators */}
        <div className="flex justify-between mt-4 px-1" data-testid="progress-step-indicators">
          {Array.from({ length: totalSteps }).map((_, index) => (
            <motion.div
              key={index}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: index * 0.05 }}
              className="flex flex-col items-center"
              data-testid={`progress-step-${index + 1}`}
            >
              <motion.div
                animate={{
                  scale: currentStep === index + 1 ? [1, 1.2, 1] : 1,
                }}
                transition={{
                  duration: 0.5,
                  repeat: currentStep === index + 1 ? Infinity : 0
                }}
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  index < currentStep
                    ? `bg-gradient-to-br ${themeColors.accent} shadow-lg ${themeColors.glow}`
                    : index === currentStep
                    ? 'bg-white/30 border-2 border-white shadow-lg'
                    : 'bg-white/10'
                }`}
                data-testid={`progress-step-badge-${index + 1}`}
              >
                {index < currentStep ? (
                  <CheckCircle className="w-5 h-5 text-white" data-testid={`progress-step-checkmark-${index + 1}`} />
                ) : (
                  <span className={`text-xs font-bold ${
                    index === currentStep ? 'text-white' : 'text-white/40'
                  }`}>
                    {index + 1}
                  </span>
                )}
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: index === currentStep ? 1 : 0 }}
                className="mt-1 text-white/70 text-xs font-medium"
                data-testid={`progress-step-label-${index + 1}`}
              >
                נוכחי
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Motivational Text */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="mt-4 text-center"
        >
          <p className="text-white/80 text-sm font-medium" data-testid="progress-motivational-message">
            {progress < 25 && 'מתחילים חזק!'}
            {progress >= 25 && progress < 50 && 'כל הכבוד! ממשיכים טוב!'}
            {progress >= 50 && progress < 75 && 'אתה במחצית הדרך!'}
            {progress >= 75 && progress < 100 && 'כמעט סיימנו!'}
            {progress === 100 && 'סיימת!'}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
