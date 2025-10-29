import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, AlertCircle, CheckCircle2, Loader } from 'lucide-react';

export default function QuestionCard({ 
  question, 
  value, 
  otherValue,
  onChange, 
  onNext, 
  onPrev, 
  isFirst, 
  isLast, 
  loading,
  validationErrors,
  formData,
  themeColors
}) {
  const [touched, setTouched] = useState(false);
  const [hoveredOption, setHoveredOption] = useState(null);

  const handleOptionClick = (optionValue) => {
    onChange(question.name, optionValue);
    setTouched(true);
    
    // Auto-advance for radio buttons (optional)
    if (question.type === 'radio') {
      setTimeout(() => {
        onNext();
      }, 400);
    }
  };

  const handleCheckboxChange = (optionValue) => {
    const currentValues = value || [];
    const newValues = currentValues.includes(optionValue)
      ? currentValues.filter(v => v !== optionValue)
      : [...currentValues, optionValue];
    onChange(question.name, newValues);
    setTouched(true);
  };

  const getError = () => {
    if (question.type === 'contact') {
      return validationErrors.full_name || validationErrors.contact;
    }
    return validationErrors[question.name];
  };

  const hasError = touched && getError();

  const cardVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.8,
      rotateY: direction > 0 ? 45 : -45
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      rotateY: 0
    },
    exit: (direction) => ({
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.8,
      rotateY: direction < 0 ? 45 : -45
    })
  };

  if (question.type === 'contact') {
    return (
      <motion.div
        key="contact"
        custom={1}
        variants={cardVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 md:p-12 shadow-2xl border border-white/20"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-4 mb-4">
            <motion.span 
              animate={{ rotate: [0, 20, -20, 0] }}
              transition={{ duration: 1, repeat: Infinity, repeatDelay: 3 }}
              className="text-6xl"
            >
              {question.emoji}
            </motion.span>
            <div>
              <h2 className="text-4xl font-black text-white">{question.title}</h2>
              {question.subtitle && (
                <p className="text-white/70 text-lg italic mt-2">{question.subtitle}</p>
              )}
            </div>
          </div>
        </motion.div>
        
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <label className="text-white/80 font-medium mb-2 block text-sm">שם מלא</label>
            <input
              type="text"
              placeholder="איך קוראים לך?"
              value={formData.full_name || ''}
              onChange={(e) => onChange('full_name', e.target.value)}
              onBlur={() => setTouched(true)}
              className={`w-full bg-white/10 backdrop-blur-sm border-2 ${
                validationErrors.full_name ? 'border-red-400' : 'border-white/20'
              } focus:border-white/60 text-white placeholder:text-white/40 text-lg p-4 rounded-xl transition-all outline-none`}
            />
            {validationErrors.full_name && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-300 text-sm mt-2 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4" />
                {validationErrors.full_name}
              </motion.p>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <label className="text-white/80 font-medium mb-2 block text-sm">טלפון או אימייל</label>
            <input
              type="text"
              placeholder="איך ניצור איתך קשר?"
              value={formData.contact || ''}
              onChange={(e) => onChange('contact', e.target.value)}
              onBlur={() => setTouched(true)}
              className={`w-full bg-white/10 backdrop-blur-sm border-2 ${
                validationErrors.contact ? 'border-red-400' : 'border-white/20'
              } focus:border-white/60 text-white placeholder:text-white/40 text-lg p-4 rounded-xl transition-all outline-none`}
            />
            {validationErrors.contact && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-300 text-sm mt-2 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4" />
                {validationErrors.contact}
              </motion.p>
            )}
          </motion.div>
        </div>

        <div className="flex gap-4 mt-8">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onPrev}
            className="flex-1 bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 text-lg py-4 rounded-xl transition-all flex items-center justify-center gap-2 font-bold"
          >
            <ChevronRight className="w-5 h-5" />
            חזרה
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onNext}
            disabled={loading || !formData.full_name || !formData.contact}
            className={`flex-1 bg-gradient-to-r ${themeColors.accent} hover:shadow-2xl ${themeColors.glow} text-white font-black text-lg py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                שולח...
              </>
            ) : (
              <>
                שלח שאלון 🚀
                <ChevronLeft className="w-5 h-5" />
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      key={question.id}
      custom={1}
      variants={cardVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 md:p-12 shadow-2xl border border-white/20"
    >
      {/* Question Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-start gap-4 mb-4">
          <motion.span 
            animate={{ 
              rotate: [0, 20, -20, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ duration: 1, repeat: Infinity, repeatDelay: 3 }}
            className="text-6xl flex-shrink-0"
          >
            {question.emoji}
          </motion.span>
          <div className="flex-1">
            <h2 className="text-3xl md:text-4xl font-black text-white leading-tight">
              {question.title}
            </h2>
            {question.subtitle && (
              <p className="text-white/70 text-lg italic mt-2">{question.subtitle}</p>
            )}
          </div>
        </div>

        {/* Required indicator */}
        {question.required && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-white/80 text-sm"
          >
            <span className="text-red-400">*</span>
            שדה חובה
          </motion.div>
        )}
      </motion.div>

      {/* Question Content */}
      <div className="space-y-3">
        {question.type === 'radio' && (
          <>
            {question.options.map((option, index) => (
              <motion.div
                key={option.value}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onMouseEnter={() => setHoveredOption(option.value)}
                onMouseLeave={() => setHoveredOption(null)}
              >
                <motion.label
                  whileHover={{ scale: 1.02, x: -5 }}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    relative flex items-center gap-4 p-4 md:p-5 rounded-xl cursor-pointer transition-all
                    ${value === option.value
                      ? `bg-gradient-to-r ${themeColors.accent} shadow-xl ${themeColors.glow} border-2 border-white/40`
                      : 'bg-white/10 backdrop-blur-sm border-2 border-white/20 hover:bg-white/20 hover:border-white/40'
                    }
                  `}
                  onClick={() => handleOptionClick(option.value)}
                >
                  {/* Emoji */}
                  <motion.span 
                    animate={{ 
                      scale: value === option.value ? [1, 1.2, 1] : 1,
                      rotate: hoveredOption === option.value ? [0, -10, 10, 0] : 0
                    }}
                    transition={{ duration: 0.3 }}
                    className="text-4xl"
                  >
                    {option.emoji}
                  </motion.span>

                  {/* Label */}
                  <span className={`flex-1 text-lg font-medium ${
                    value === option.value ? 'text-white' : 'text-white/90'
                  }`}>
                    {option.label}
                  </span>

                  {/* Check indicator */}
                  <AnimatePresence>
                    {value === option.value && (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 180 }}
                        transition={{ type: "spring", bounce: 0.5 }}
                      >
                        <CheckCircle2 className="w-6 h-6 text-white" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.label>
              </motion.div>
            ))}
          </>
        )}

        {question.type === 'checkbox' && (
          <>
            {question.options.map((option, index) => (
              <motion.div
                key={option.value}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onMouseEnter={() => setHoveredOption(option.value)}
                onMouseLeave={() => setHoveredOption(null)}
              >
                <motion.label
                  whileHover={{ scale: 1.02, x: -5 }}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    relative flex items-center gap-4 p-4 md:p-5 rounded-xl cursor-pointer transition-all
                    ${(value || []).includes(option.value)
                      ? `bg-gradient-to-r ${themeColors.accent} shadow-xl ${themeColors.glow} border-2 border-white/40`
                      : 'bg-white/10 backdrop-blur-sm border-2 border-white/20 hover:bg-white/20 hover:border-white/40'
                    }
                  `}
                  onClick={() => handleCheckboxChange(option.value)}
                >
                  {/* Emoji */}
                  <motion.span 
                    animate={{ 
                      scale: (value || []).includes(option.value) ? [1, 1.2, 1] : 1,
                      rotate: hoveredOption === option.value ? [0, -10, 10, 0] : 0
                    }}
                    transition={{ duration: 0.3 }}
                    className="text-4xl"
                  >
                    {option.emoji}
                  </motion.span>

                  {/* Label */}
                  <span className={`flex-1 text-lg font-medium ${
                    (value || []).includes(option.value) ? 'text-white' : 'text-white/90'
                  }`}>
                    {option.label}
                  </span>

                  {/* Check indicator */}
                  <AnimatePresence>
                    {(value || []).includes(option.value) && (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 180 }}
                        transition={{ type: "spring", bounce: 0.5 }}
                      >
                        <CheckCircle2 className="w-6 h-6 text-white" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.label>
              </motion.div>
            ))}
          </>
        )}

        {question.type === 'textarea' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <textarea
              value={value || ''}
              onChange={(e) => {
                onChange(question.name, e.target.value);
                setTouched(true);
              }}
              placeholder={question.placeholder}
              rows={6}
              className={`w-full bg-white/10 backdrop-blur-sm border-2 ${
                hasError ? 'border-red-400' : 'border-white/20'
              } focus:border-white/60 text-white placeholder:text-white/40 text-lg p-4 rounded-xl transition-all outline-none resize-none`}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-white/60 text-sm">
                {(value || '').length} תווים
              </span>
              {question.minLength && (
                <span className={`text-sm ${
                  (value || '').length >= question.minLength ? 'text-green-400' : 'text-white/60'
                }`}>
                  מינימום {question.minLength} תווים
                </span>
              )}
            </div>
          </motion.div>
        )}

        {/* Other input for radio/checkbox with hasOther */}
        {question.hasOther && (value === 'אחר' || (Array.isArray(value) && value.length > 0)) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <input
              type="text"
              placeholder={question.otherPlaceholder}
              value={otherValue || ''}
              onChange={(e) => onChange(`${question.name}_other`, e.target.value)}
              className="w-full bg-white/10 backdrop-blur-sm border-2 border-white/20 focus:border-white/60 text-white placeholder:text-white/40 text-lg p-4 rounded-xl transition-all outline-none"
            />
          </motion.div>
        )}

        {/* Validation Error */}
        <AnimatePresence>
          {hasError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-red-500/20 backdrop-blur-sm border border-red-400/50 rounded-xl p-4 flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-300 flex-shrink-0" />
              <p className="text-red-200 text-sm font-medium">{getError()}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-4 mt-8">
        {!isFirst && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onPrev}
            className="flex-1 bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 text-lg py-4 rounded-xl transition-all flex items-center justify-center gap-2 font-bold"
          >
            <ChevronRight className="w-5 h-5" />
            חזרה
          </motion.button>
        )}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setTouched(true);
            onNext();
          }}
          className={`${isFirst ? 'w-full' : 'flex-1'} bg-gradient-to-r ${themeColors.accent} hover:shadow-2xl ${themeColors.glow} text-white font-black text-lg py-4 rounded-xl transition-all flex items-center justify-center gap-2`}
        >
          {isLast ? 'סיום ושליחה 🎉' : 'המשך'}
          <ChevronLeft className="w-5 h-5" />
        </motion.button>
      </div>
    </motion.div>
  );
}
