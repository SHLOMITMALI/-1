import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, CheckCircle, Brain, Rocket, Save, Zap, Trophy, Star } from 'lucide-react';
import ProgressBar from './components/ProgressBar';
import QuestionCard from './components/QuestionCard';
import Confetti from './components/Confetti';
import ParticleEffect from './components/ParticleEffect';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useKeyboardNavigation } from './hooks/useKeyboardNavigation';

const questions = [
  {
    id: 1,
    name: 'occupation',
    title: '1. מה העיסוק שלך כיום?',
    emoji: '💼',
    type: 'radio',
    required: true,
    estimatedTime: 15,
    options: [
      { value: 'בעל עסק קטן / עצמאי', label: 'בעל/ת עסק קטן / עצמאי/ת', emoji: '🚀' },
      { value: 'שכיר בארגון', label: 'שכיר/ה בארגון', emoji: '🏢' },
      { value: 'מנהל צוות', label: 'מנהל/ת צוות / שיווק / תפעול', emoji: '👥' },
      { value: 'אחר', label: 'אחר', emoji: '✨' }
    ],
    hasOther: true,
    otherPlaceholder: "אם בחרת 'אחר', פרט כאן..."
  },
  {
    id: 2,
    name: 'ai_usage',
    title: '2. עד כמה אתה מנצל את היכולות של בינה מלאכותית בעבודה?',
    emoji: '🤖',
    type: 'radio',
    required: true,
    estimatedTime: 12,
    options: [
      { value: 'בכלל לא', label: 'בכלל לא - לא הכרתי', emoji: '🆕' },
      { value: 'שמעתי אבל לא משתמש', label: 'שמעתי, אבל עדיין לא משתמש', emoji: '🤔' },
      { value: 'משתמש מדי פעם', label: 'משתמש מדי פעם', emoji: '👍' },
      { value: 'משתמש באופן קבוע', label: 'משתמש באופן קבוע', emoji: '💪' },
      { value: 'מלמד אחרים', label: 'אני מלמד אחרים 😎', emoji: '🎓' }
    ]
  },
  {
    id: 3,
    name: 'improvement_areas',
    title: '3. באילו תחומים היית רוצה לשפר בעזרת בינה מלאכותית?',
    subtitle: '(אפשר לסמן כמה שרוצים)',
    emoji: '🎯',
    type: 'checkbox',
    estimatedTime: 20,
    options: [
      { value: 'ניהול זמן ותהליכים', label: 'ניהול זמן ותהליכים', emoji: '⏱️' },
      { value: 'שיווק ופרסום', label: 'שיווק ופרסום', emoji: '📢' },
      { value: 'כתיבת תוכן', label: 'כתיבת תוכן (פוסטים, מיילים, הצעות מחיר)', emoji: '✍️' },
      { value: 'עיצוב גרפי', label: 'עיצוב גרפי / מצגות / סרטונים', emoji: '🎨' },
      { value: 'אוטומציה', label: 'אוטומציה וחיסכון בכוח אדם', emoji: '⚡' },
      { value: 'ניתוח נתונים', label: 'ניתוח נתונים / דוחות / החלטות עסקיות', emoji: '📊' },
      { value: 'שירות לקוחות', label: 'שירות לקוחות וצ\'אטבוטים', emoji: '💬' }
    ],
    hasOther: true,
    otherPlaceholder: 'אחר - פרט כאן...'
  },
  {
    id: 4,
    name: 'main_problem',
    title: '4. אם היית יכול/ה לפתור בעיה אחת בעסק שלך בעזרת AI - מה זה היה?',
    subtitle: '(תאר/י במשפט-שניים)',
    emoji: '💡',
    type: 'textarea',
    required: true,
    estimatedTime: 30,
    placeholder: 'לדוגמה: חיסכון זמן בכתיבת מיילים ללקוחות, יצירת תוכן לרשתות חברתיות...',
    minLength: 10
  },
  {
    id: 5,
    name: 'important_factor',
    title: '5. מה הכי חשוב לך כשאתה שוקל/ת להירשם לקורס AI?',
    emoji: '⭐',
    type: 'radio',
    required: true,
    estimatedTime: 15,
    options: [
      { value: 'מעשי עם תרגול', label: 'שיהיה מעשי עם תרגול אמיתי', emoji: '🛠️' },
      { value: 'קצר וממוקד', label: 'שיהיה קצר וממוקד', emoji: '⚡' },
      { value: 'מותאם לעסקים קטנים', label: 'מותאם לעסקים קטנים / אנשי שטח', emoji: '🏪' },
      { value: 'בעברית פשוטה', label: 'בעברית פשוטה וברורה', emoji: '📖' },
      { value: 'יחס אישי', label: 'יחס אישי וליווי', emoji: '🤝' },
      { value: 'מחיר נגיש', label: 'מחיר נגיש', emoji: '💰' }
    ]
  },
  {
    id: 6,
    name: 'conversion_factor',
    title: '6. מה היה גורם לך לומר "כן, אני נרשם"?',
    subtitle: '(לדוגמה: תוצאות מהירות, כלים בעברית, קהילה, תעודה מוכרת וכו\')',
    emoji: '🎁',
    type: 'textarea',
    required: true,
    estimatedTime: 25,
    placeholder: 'מה ישכנע אותך להירשם?',
    minLength: 10
  },
  {
    id: 7,
    name: 'contact_interest',
    title: '7. תרצה/י שניצור קשר כשנפתח ההרשמה?',
    emoji: '📞',
    type: 'radio',
    required: true,
    estimatedTime: 10,
    options: [
      { value: 'כן בהחלט', label: 'כן, בהחלט - עדכנו אותי', emoji: '✅' },
      { value: 'אולי', label: 'אולי - שלחו מידע נוסף קודם', emoji: '🤷' },
      { value: 'לא כרגע', label: 'לא כרגע', emoji: '❌' }
    ]
  },
  {
    id: 8,
    name: 'contact_details',
    title: 'פרטי יצירת קשר',
    subtitle: 'כדי שנוכל לעדכן אותך',
    emoji: '📧',
    type: 'contact',
    required: true,
    estimatedTime: 20
  }
];

export default function Survey() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useLocalStorage('survey-data', {});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSaveNotification, setShowSaveNotification] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [startTime] = useState(Date.now());
  const [showConfetti, setShowConfetti] = useState(false);
  const [theme, setTheme] = useState('purple'); // purple, blue, green

  const currentQuestion = questions[currentStep];
  const isLastStep = currentStep === questions.length - 1;
  const totalEstimatedTime = questions.reduce((sum, q) => sum + (q.estimatedTime || 0), 0);
  const completedTime = questions.slice(0, currentStep).reduce((sum, q) => sum + (q.estimatedTime || 0), 0);

  // Auto-save notification
  useEffect(() => {
    if (Object.keys(formData).length > 0) {
      setShowSaveNotification(true);
      const timer = setTimeout(() => setShowSaveNotification(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [formData]);

  // Keyboard navigation
  useKeyboardNavigation({
    onNext: () => canProceed() && handleNext(),
    onPrev: () => currentStep > 0 && handlePrev(),
    enabled: !loading
  });

  const handleChange = useCallback((name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  }, [validationErrors]);

  const validateCurrentQuestion = () => {
    const errors = {};
    const question = currentQuestion;

    if (question.required) {
      const value = formData[question.name];
      
      if (question.type === 'contact') {
        if (!formData.full_name || formData.full_name.trim().length < 2) {
          errors.full_name = 'נא להזין שם מלא (לפחות 2 תווים)';
        }
        if (!formData.contact || formData.contact.trim().length < 5) {
          errors.contact = 'נא להזין טלפון או אימייל תקין';
        }
      } else if (question.type === 'textarea') {
        if (!value || value.trim().length < (question.minLength || 10)) {
          errors[question.name] = `נא לכתוב לפחות ${question.minLength || 10} תווים`;
        }
      } else if (question.type === 'checkbox') {
        if (!value || value.length === 0) {
          errors[question.name] = 'נא לבחור לפחות אפשרות אחת';
        }
      } else {
        if (!value) {
          errors[question.name] = 'שדה חובה';
        }
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const canProceed = () => {
    return validateCurrentQuestion();
  };

  const handleNext = async () => {
    if (!canProceed()) {
      return;
    }

    if (isLastStep) {
      await handleSubmit();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateCurrentQuestion()) {
      return;
    }

    setLoading(true);
    
    // Simulate API call (replace with your actual API)
    try {
      // Calculate time taken
      const timeTaken = Math.round((Date.now() - startTime) / 1000);
      
      const payload = {
        ...formData,
        time_taken_seconds: timeTaken,
        submitted_at: new Date().toISOString(),
        completed: true
      };

      console.log('Submitting survey:', payload);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Success!
      setShowConfetti(true);
      setSubmitted(true);
      
      // Clear localStorage after successful submission
      localStorage.removeItem('survey-data');
      
      // Optional: Play success sound
      // new Audio('/success.mp3').play().catch(() => {});
      
    } catch (error) {
      console.error('Error submitting survey:', error);
      alert('אופס! משהו השתבש. נא לנסות שוב.');
    }
    
    setLoading(false);
  };

  const getThemeColors = () => {
    const themes = {
      purple: {
        from: 'from-purple-600',
        via: 'via-pink-600',
        to: 'to-blue-600',
        accent: 'from-purple-500 to-pink-500',
        glow: 'shadow-purple-500/50'
      },
      blue: {
        from: 'from-blue-600',
        via: 'via-cyan-600',
        to: 'to-teal-600',
        accent: 'from-blue-500 to-cyan-500',
        glow: 'shadow-blue-500/50'
      },
      green: {
        from: 'from-green-600',
        via: 'via-emerald-600',
        to: 'to-teal-600',
        accent: 'from-green-500 to-emerald-500',
        glow: 'shadow-green-500/50'
      }
    };
    return themes[theme];
  };

  const colors = getThemeColors();

  if (submitted) {
    return (
      <div className={`min-h-screen bg-gradient-to-br ${colors.from} ${colors.via} ${colors.to} flex items-center justify-center p-4 relative overflow-hidden`} dir="rtl">
        {showConfetti && <Confetti />}
        
        <ParticleEffect count={50} />
        
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
          className="max-w-2xl w-full relative z-10"
        >
          <div className="bg-white/10 backdrop-blur-2xl rounded-3xl p-12 text-center shadow-2xl border border-white/20">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: "spring", bounce: 0.6 }}
              className={`w-28 h-28 mx-auto mb-6 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center shadow-2xl ${colors.glow}`}
            >
              <Trophy className="w-16 h-16 text-white" />
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-6xl font-black text-white mb-4"
            >
              תודה רבה! 🙏
            </motion.h1>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
              className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-6 py-3 rounded-full mb-6"
            >
              <Star className="w-5 h-5 text-yellow-300" />
              <span className="text-white font-bold">השאלון הושלם בהצלחה!</span>
              <Star className="w-5 h-5 text-yellow-300" />
            </motion.div>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="text-2xl text-white/90 mb-8 leading-relaxed"
            >
              התשובות שלך נקלטו בהצלחה.
              <br />
              נחזור אליך בהקדם עם המידע המלא על הקורס!
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="flex justify-center gap-6 text-white/70 text-sm"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex flex-col items-center"
              >
                <Rocket className="w-8 h-8 mb-2" />
                <span>מתכוננים למשהו גדול</span>
              </motion.div>
              
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="flex flex-col items-center"
              >
                <Brain className="w-8 h-8 mb-2" />
                <span>AI מתקדם</span>
              </motion.div>
              
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="flex flex-col items-center"
              >
                <Zap className="w-8 h-8 mb-2" />
                <span>תוצאות מהירות</span>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${colors.from} ${colors.via} ${colors.to} overflow-hidden relative`} dir="rtl">
      <ParticleEffect count={30} />
      
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-br from-yellow-400/20 to-pink-400/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            rotate: [360, 180, 0],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"
        />
      </div>

      {/* Theme Switcher */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-4 left-4 z-20 flex gap-2"
      >
        {['purple', 'blue', 'green'].map((t) => (
          <button
            key={t}
            onClick={() => setTheme(t)}
            className={`w-10 h-10 rounded-full border-2 ${
              theme === t ? 'border-white scale-110' : 'border-white/30'
            } transition-all ${
              t === 'purple' ? 'bg-gradient-to-br from-purple-500 to-pink-500' :
              t === 'blue' ? 'bg-gradient-to-br from-blue-500 to-cyan-500' :
              'bg-gradient-to-br from-green-500 to-emerald-500'
            }`}
          />
        ))}
      </motion.div>

      {/* Save Notification */}
      <AnimatePresence>
        {showSaveNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-2"
          >
            <Save className="w-5 h-5" />
            <span className="font-bold">נשמר אוטומטית ✓</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 mt-8"
        >
          <motion.div
            animate={{ 
              rotate: [0, 10, -10, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-block mb-4"
          >
            <Sparkles className="w-20 h-20 text-yellow-300 drop-shadow-2xl" />
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-5xl md:text-7xl font-black text-white mb-4 leading-tight drop-shadow-2xl"
          >
            שאלון קצר - בינה מלאכותית
            <br />
            <span className={`bg-gradient-to-r ${colors.accent} bg-clip-text text-transparent`}>
              לבעלי עסקים
            </span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-white/90 max-w-2xl mx-auto leading-relaxed"
          >
            אנחנו בונים קורס מעשי ל-AI בעברית, ממוקד בעסקים קטנים ובינוניים.
            <br />
            עזרו לנו להבין מה באמת חשוב לכם - זה ייקח רק 2 דקות ⏱️
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-4 text-white/70 text-sm"
          >
            ⌨️ טיפ: השתמשו ב-Enter כדי להמשיך ו-Backspace לחזור
          </motion.div>
        </motion.div>

        {/* Progress Bar */}
        <ProgressBar 
          currentStep={currentStep + 1} 
          totalSteps={questions.length}
          completedTime={completedTime}
          totalTime={totalEstimatedTime}
          themeColors={colors}
        />

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <QuestionCard
            key={currentQuestion.id}
            question={currentQuestion}
            value={formData[currentQuestion.name]}
            otherValue={formData[`${currentQuestion.name}_other`]}
            onChange={handleChange}
            onNext={handleNext}
            onPrev={handlePrev}
            isFirst={currentStep === 0}
            isLast={isLastStep}
            loading={loading}
            validationErrors={validationErrors}
            formData={formData}
            themeColors={colors}
          />
        </AnimatePresence>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-8 text-center text-white/50 text-sm"
        >
          💾 ההתקדמות שלך נשמרת אוטומטית
        </motion.div>
      </div>
    </div>
  );
}
