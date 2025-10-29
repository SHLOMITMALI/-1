import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRight, ChevronLeft, Send, Sparkles, Palette,
  Briefcase, Rocket, Laptop, TrendingUp, PenTool, Target, GraduationCap,
  Bot, Sprout, Smartphone, Zap,
  Megaphone, FileText, DollarSign, Settings, Palette as PaletteIcon, BarChart3, Clock,
  HelpCircle, Star, CheckCircle, Trophy, Shield, Users, Heart, Mail,
  Calendar, User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import ProgressBar from '@/components/ProgressBar';
import ParticleEffect from '@/components/ParticleEffect';
import Confetti from '@/components/Confetti';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useKeyboardNavigation } from '@/hooks/useKeyboardNavigation';
import { useToast } from '@/hooks/use-toast';
import type { Question } from '@shared/schema';
import type { LucideIcon } from 'lucide-react';

type Theme = 'purple' | 'blue' | 'green';

interface ThemeConfig {
  name: string;
  icon: LucideIcon;
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  accent: string;
  glow: string;
}

const THEMES: Record<Theme, ThemeConfig> = {
  purple: {
    name: 'סגול קסום',
    icon: Heart,
    gradientFrom: 'from-purple-600',
    gradientVia: 'via-pink-600',
    gradientTo: 'to-blue-600',
    accent: 'from-purple-500 to-pink-500',
    glow: 'shadow-purple-500/50'
  },
  blue: {
    name: 'כחול שמיים',
    icon: Zap,
    gradientFrom: 'from-blue-600',
    gradientVia: 'via-cyan-600',
    gradientTo: 'to-teal-600',
    accent: 'from-blue-500 to-cyan-500',
    glow: 'shadow-blue-500/50'
  },
  green: {
    name: 'ירוק טבע',
    icon: Sprout,
    gradientFrom: 'from-green-600',
    gradientVia: 'via-emerald-600',
    gradientTo: 'to-teal-600',
    accent: 'from-green-500 to-emerald-500',
    glow: 'shadow-green-500/50'
  }
};

const ICON_MAP: Record<string, LucideIcon> = {
  'briefcase': Briefcase,
  'rocket': Rocket,
  'laptop': Laptop,
  'trending-up': TrendingUp,
  'pen-tool': PenTool,
  'target': Target,
  'graduation-cap': GraduationCap,
  'bot': Bot,
  'sprout': Sprout,
  'smartphone': Smartphone,
  'zap': Zap,
  'megaphone': Megaphone,
  'file-text': FileText,
  'dollar-sign': DollarSign,
  'settings': Settings,
  'palette': PaletteIcon,
  'bar-chart-3': BarChart3,
  'clock': Clock,
  'help-circle': HelpCircle,
  'star': Star,
  'check-circle': CheckCircle,
  'trophy': Trophy,
  'shield': Shield,
  'users': Users,
  'mail': Mail,
  'sparkles': Sparkles,
  'calendar': Calendar,
  'user': User
};

const QUESTIONS: Question[] = [
  {
    id: 1,
    name: 'contact',
    title: 'בואו נתחיל! מה הפרטים שלך?',
    subtitle: 'נשמח להכיר ולשלוח לך את כל החומרים הבלעדיים',
    icon: 'user',
    type: 'contact',
    required: true,
    estimatedTime: 15,
    placeholder: 'פרטי קשר'
  },
  {
    id: 2,
    name: 'occupation',
    title: 'מה תחום העיסוק שלך?',
    subtitle: 'בחר את התחום הקרוב ביותר לעסק שלך',
    icon: 'briefcase',
    type: 'radio',
    required: true,
    estimatedTime: 10,
    options: [
      { value: 'entrepreneur', label: 'יזם / בעל עסק', icon: 'rocket' },
      { value: 'freelancer', label: 'עצמאי / פרילנסר', icon: 'laptop' },
      { value: 'marketing', label: 'שיווק ומכירות', icon: 'trending-up' },
      { value: 'content', label: 'יצירת תוכן', icon: 'pen-tool' },
      { value: 'consulting', label: 'ייעוץ', icon: 'target' },
      { value: 'education', label: 'חינוך והדרכה', icon: 'graduation-cap' }
    ],
    hasOther: true,
    otherPlaceholder: 'תחום אחר...'
  },
  {
    id: 3,
    name: 'ai_usage',
    title: 'מה רמת השימוש שלך ב-AI כיום?',
    subtitle: 'עזור לנו להבין את נקודת המוצא שלך',
    icon: 'bot',
    type: 'radio',
    required: true,
    estimatedTime: 10,
    options: [
      { value: 'never', label: 'עוד לא השתמשתי', icon: 'sprout' },
      { value: 'basic', label: 'שימוש בסיסי (ChatGPT)', icon: 'smartphone' },
      { value: 'intermediate', label: 'שימוש קבוע במספר כלים', icon: 'zap' },
      { value: 'advanced', label: 'שימוש מתקדם ומקצועי', icon: 'rocket' }
    ]
  },
  {
    id: 4,
    name: 'improvement_areas',
    title: 'באילו תחומים תרצה לשפר את העסק שלך עם AI?',
    subtitle: 'ניתן לבחור מספר תחומים',
    icon: 'target',
    type: 'checkbox',
    required: true,
    estimatedTime: 15,
    options: [
      { value: 'marketing', label: 'שיווק ופרסום', icon: 'megaphone' },
      { value: 'content', label: 'יצירת תוכן', icon: 'file-text' },
      { value: 'sales', label: 'מכירות ושירות לקוחות', icon: 'dollar-sign' },
      { value: 'automation', label: 'אוטומציה של תהליכים', icon: 'settings' },
      { value: 'design', label: 'עיצוב גרפי', icon: 'palette' },
      { value: 'data', label: 'ניתוח נתונים', icon: 'bar-chart-3' },
      { value: 'productivity', label: 'פרודוקטיביות אישית', icon: 'clock' }
    ],
    hasOther: true,
    otherPlaceholder: 'תחום אחר...'
  },
  {
    id: 5,
    name: 'main_problem',
    title: 'מה האתגר הגדול ביותר שלך כיום?',
    subtitle: 'שתף אותנו בפירוט - ככל שתהיה יותר ספציפי, נוכל לעזור לך יותר',
    icon: 'help-circle',
    type: 'textarea',
    required: true,
    estimatedTime: 30,
    placeholder: 'לדוגמה: אני משקיע שעות על יצירת תוכן ורוצה לייעל את התהליך...',
    minLength: 20
  },
  {
    id: 6,
    name: 'important_factor',
    title: 'מה הכי חשוב לך בקורס AI?',
    subtitle: 'בחר את הגורם המשמעותי ביותר עבורך',
    icon: 'star',
    type: 'radio',
    required: true,
    estimatedTime: 10,
    options: [
      { value: 'practical', label: 'כלים מעשיים שאפשר ליישם מיד', icon: 'settings' },
      { value: 'strategy', label: 'אסטרטגיה ותכנון', icon: 'target' },
      { value: 'automation', label: 'אוטומציות וחיסכון בזמן', icon: 'zap' },
      { value: 'community', label: 'קהילה ותמיכה', icon: 'users' },
      { value: 'results', label: 'תוצאות מדידות', icon: 'trending-up' }
    ]
  },
  {
    id: 7,
    name: 'conversion_factor',
    title: 'מה יגרום לך להצטרף לקורס?',
    subtitle: 'עזור לנו להבין מה יכריע את ההחלטה שלך',
    icon: 'sparkles',
    type: 'radio',
    required: true,
    estimatedTime: 10,
    options: [
      { value: 'testimonials', label: 'המלצות וסיפורי הצלחה', icon: 'star' },
      { value: 'demo', label: 'ראיית דוגמאות מעשיות', icon: 'calendar' },
      { value: 'guarantee', label: 'אחריות להחזר כספי', icon: 'shield' },
      { value: 'price', label: 'מחיר משתלם', icon: 'dollar-sign' },
      { value: 'support', label: 'תמיכה אישית', icon: 'users' }
    ]
  }
];

const TOTAL_TIME = QUESTIONS.reduce((sum, q) => sum + (q.estimatedTime || 0), 0);

export default function Survey() {
  const { toast } = useToast();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useLocalStorage<Record<string, any>>('survey-responses', {});
  const [startTime] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [theme, setTheme] = useLocalStorage<Theme>('survey-theme', 'purple');
  const [direction, setDirection] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const themeConfig = THEMES[theme];

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime]);

  const validateQuestion = (question: Question): boolean => {
    const value = responses[question.name];

    if (question.required) {
      if (question.type === 'checkbox') {
        if (!value || (Array.isArray(value) && value.length === 0)) {
          setErrors({ ...errors, [question.name]: 'יש לבחור לפחות אפשרות אחת' });
          return false;
        }
      } else if (question.type === 'textarea') {
        if (!value || value.trim().length < (question.minLength || 0)) {
          setErrors({ 
            ...errors, 
            [question.name]: `יש להזין לפחות ${question.minLength} תווים` 
          });
          return false;
        }
      } else if (question.type === 'contact') {
        if (!responses.full_name || !responses.phone || !responses.email) {
          setErrors({ ...errors, [question.name]: 'יש למלא את כל פרטי הקשר (שם, טלפון ואימייל)' });
          return false;
        }
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(responses.email)) {
          setErrors({ ...errors, [question.name]: 'יש להזין כתובת אימייל תקינה' });
          return false;
        }
      } else if (!value) {
        setErrors({ ...errors, [question.name]: 'שדה חובה' });
        return false;
      }
    }

    setErrors({ ...errors, [question.name]: '' });
    return true;
  };

  const handleNext = () => {
    const question = QUESTIONS[currentQuestion];

    if (currentQuestion === 6 && responses.contact_interest === 'no') {
      handleSubmit();
      return;
    }

    if (!validateQuestion(question)) {
      toast({
        title: 'שגיאה',
        description: errors[question.name] || 'יש למלא את השדה',
        variant: 'destructive'
      });
      return;
    }

    if (currentQuestion < QUESTIONS.length - 1) {
      setDirection(1);
      setCurrentQuestion(currentQuestion + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setDirection(-1);
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    const finalData = {
      ...responses,
      time_taken_seconds: elapsedTime,
      submitted_at: new Date().toISOString(),
      completed: true
    };

    console.log('Survey submitted:', finalData);
    
    setIsComplete(true);

    toast({
      title: 'תודה רבה!',
      description: 'השאלון נשלח בהצלחה',
    });
  };

  const handleResponseChange = (name: string, value: any) => {
    setResponses({ ...responses, [name]: value });
    setErrors({ ...errors, [name]: '' });
  };

  const handleCheckboxChange = (name: string, optionValue: string, checked: boolean) => {
    const currentValues = responses[name] || [];
    const newValues = checked
      ? [...currentValues, optionValue]
      : currentValues.filter((v: string) => v !== optionValue);
    
    handleResponseChange(name, newValues);
  };

  useKeyboardNavigation({
    onNext: handleNext,
    onPrev: handlePrev,
    enabled: !isComplete
  });

  if (isComplete) {
    return (
      <div className={`min-h-screen bg-gradient-to-br ${themeConfig.gradientFrom} ${themeConfig.gradientVia} ${themeConfig.gradientTo} flex items-center justify-center p-4 overflow-hidden`}>
        <Confetti />
        <ParticleEffect count={50} />
        
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", bounce: 0.5, duration: 1 }}
          className="bg-white/10 backdrop-blur-2xl rounded-3xl p-12 max-w-2xl w-full border border-white/30 shadow-2xl text-center"
          data-testid="success-screen"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 10, -10, 0]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="flex justify-center mb-6"
            data-testid="success-trophy-icon"
          >
            <Trophy className="w-24 h-24 text-white" />
          </motion.div>

          <h1 className="text-5xl font-black text-white mb-4" data-testid="success-title">
            תודה רבה!
          </h1>

          <p className="text-2xl text-white/90 mb-8" data-testid="success-message">
            סיימת את השאלון בהצלחה
          </p>

          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 mb-8" data-testid="success-stats">
            <div className="grid grid-cols-2 gap-4 text-white">
              <div>
                <p className="text-white/70 text-sm mb-1">זמן השלמה</p>
                <p className="text-3xl font-bold" data-testid="success-completion-time">
                  {Math.floor(elapsedTime / 60)}:{(elapsedTime % 60).toString().padStart(2, '0')}
                </p>
              </div>
              <div>
                <p className="text-white/70 text-sm mb-1">שאלות שהושלמו</p>
                <p className="text-3xl font-bold" data-testid="success-questions-completed">7/7</p>
              </div>
            </div>
          </div>

          {/* Coupon Code Section */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-r from-yellow-400/20 via-orange-400/20 to-yellow-400/20 backdrop-blur-sm rounded-2xl p-6 mb-8 border-2 border-yellow-400/50 shadow-lg shadow-yellow-400/30"
            data-testid="success-coupon-section"
          >
            <div className="flex justify-center mb-3">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles className="w-8 h-8 text-yellow-300" />
              </motion.div>
            </div>
            
            <h3 className="text-white text-xl font-bold mb-2">🎁 מתנה בשבילך!</h3>
            <p className="text-white/90 text-base mb-4">
              קוד קופון להנחה של 100₪ לקורס<br />
              <span className="font-bold">בינה מלאכותית מתקדמת לעסקים</span><br />
              <span className="text-sm">של משה דויטש</span>
            </p>
            
            <div className="bg-white/30 backdrop-blur-md rounded-xl p-4 border-2 border-white/50">
              <p className="text-white/70 text-xs mb-1">קוד הקופון שלך:</p>
              <motion.p
                animate={{ 
                  scale: [1, 1.05, 1],
                }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="text-white text-3xl font-black tracking-widest"
                data-testid="success-coupon-code"
              >
                moishiai222
              </motion.p>
            </div>
            
            <p className="text-white/80 text-sm mt-3">
              💌 הקוד נשלח גם למייל שלך
            </p>
          </motion.div>

          <p className="text-white/80 text-lg mb-6" data-testid="success-follow-up-message">
            נשלח אליך את כל החומרים הבלעדיים בקרוב!
          </p>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="flex justify-center"
            data-testid="success-sparkles-icon"
          >
            <Sparkles className="w-16 h-16 text-white" />
          </motion.div>
        </motion.div>
      </div>
    );
  }

  const question = QUESTIONS[currentQuestion];
  const shouldShowQuestion = !(currentQuestion === 7 && responses.contact_interest === 'no');
  const QuestionIcon = ICON_MAP[question.icon];

  return (
    <div className={`min-h-screen bg-gradient-to-br ${themeConfig.gradientFrom} ${themeConfig.gradientVia} ${themeConfig.gradientTo} p-4 md:p-8 overflow-hidden`}>
      <ParticleEffect />

      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        className="fixed top-4 left-4 z-50"
      >
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-3 border border-white/20 shadow-xl">
          <div className="flex gap-2">
            {(Object.keys(THEMES) as Theme[]).map((t) => {
              const ThemeIcon = THEMES[t].icon;
              return (
                <Button
                  key={t}
                  data-testid={`button-theme-${t}`}
                  onClick={() => setTheme(t)}
                  variant={theme === t ? 'default' : 'ghost'}
                  size="icon"
                  className={`relative ${
                    theme === t
                      ? `bg-gradient-to-br ${THEMES[t].accent} ${THEMES[t].glow} text-white`
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  <ThemeIcon className="w-5 h-5" />
                  {theme === t && (
                    <motion.div
                      layoutId="theme-indicator"
                      className="absolute inset-0 border-2 border-white rounded-md"
                    />
                  )}
                </Button>
              );
            })}
          </div>
          <p className="text-white/70 text-xs text-center mt-2">
            <Palette className="w-3 h-3 inline mr-1" />
            בחר ערכת צבעים
          </p>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto pt-20">
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.div
            animate={{ 
              rotate: [0, 5, -5, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="flex justify-center mb-4"
            data-testid="header-bot-icon"
          >
            <Bot className="w-20 h-20 text-white" />
          </motion.div>
          <h1 className="text-5xl md:text-6xl font-black text-white mb-3" data-testid="header-title">
            שאלון AI לבעלי עסקים
          </h1>
          <p className="text-xl text-white/80" data-testid="header-subtitle">
            עזור לנו להכיר אותך ונעזור לך להצליח עם AI
          </p>
        </motion.div>

        <ProgressBar
          currentStep={currentQuestion + 1}
          totalSteps={QUESTIONS.length}
          themeColors={{
            from: themeConfig.gradientFrom,
            via: themeConfig.gradientVia,
            to: themeConfig.gradientTo,
            accent: themeConfig.accent,
            glow: themeConfig.glow
          }}
        />

        {shouldShowQuestion && (
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentQuestion}
              custom={direction}
              initial={{ 
                rotateY: direction > 0 ? 90 : -90,
                opacity: 0,
                scale: 0.8
              }}
              animate={{ 
                rotateY: 0,
                opacity: 1,
                scale: 1
              }}
              exit={{ 
                rotateY: direction > 0 ? -90 : 90,
                opacity: 0,
                scale: 0.8
              }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 30
              }}
              style={{ transformStyle: 'preserve-3d' }}
              className="bg-white/10 backdrop-blur-2xl rounded-3xl p-8 md:p-12 border border-white/30 shadow-2xl"
            >
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", bounce: 0.6 }}
                  className="flex justify-center mb-4"
                  data-testid={`question-${question.id}-icon`}
                >
                  <div className={`p-6 rounded-3xl bg-gradient-to-br ${themeConfig.accent} ${themeConfig.glow}`}>
                    <QuestionIcon className="w-16 h-16 text-white" />
                  </div>
                </motion.div>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-3" data-testid={`question-${question.id}-title`}>
                  {question.title}
                </h2>
                {question.subtitle && (
                  <p className="text-lg text-white/70" data-testid={`question-${question.id}-subtitle`}>
                    {question.subtitle}
                  </p>
                )}
              </div>

              <div className="space-y-4" dir="rtl">
                {question.type === 'radio' && (
                  <div className="space-y-3">
                    {question.options?.map((option) => {
                      const OptionIcon = ICON_MAP[option.icon];
                      return (
                        <motion.div
                          key={option.value}
                          initial={{ x: -50, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          whileHover={{ scale: 1.02, x: 5 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <label
                            className={`flex items-center gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                              responses[question.name] === option.value
                                ? `border-white bg-white/20 ${themeConfig.glow}`
                                : 'border-white/30 bg-white/5 hover:bg-white/10'
                            }`}
                          >
                            <input
                              type="radio"
                              data-testid={`radio-${question.name}-${option.value}`}
                              name={question.name}
                              value={option.value}
                              checked={responses[question.name] === option.value}
                              onChange={(e) => handleResponseChange(question.name, e.target.value)}
                              className="sr-only"
                            />
                            <OptionIcon className="w-8 h-8 text-white flex-shrink-0" />
                            <span className="text-white text-lg font-medium flex-1">
                              {option.label}
                            </span>
                            {responses[question.name] === option.value && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className={`p-1 rounded-full bg-gradient-to-br ${themeConfig.accent}`}
                              >
                                <CheckCircle className="w-5 h-5 text-white" />
                              </motion.div>
                            )}
                          </label>
                        </motion.div>
                      );
                    })}

                    {question.hasOther && (
                      <motion.div
                        initial={{ x: -50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                      >
                        <Input
                          data-testid={`input-${question.name}-other`}
                          type="text"
                          placeholder={question.otherPlaceholder}
                          value={responses[`${question.name}_other`] || ''}
                          onChange={(e) => handleResponseChange(`${question.name}_other`, e.target.value)}
                          className="bg-white/10 border-white/30 text-white placeholder:text-white/50 text-lg p-5 rounded-2xl backdrop-blur-sm"
                        />
                      </motion.div>
                    )}
                  </div>
                )}

                {question.type === 'checkbox' && (
                  <div className="space-y-3">
                    {question.options?.map((option) => {
                      const isChecked = (responses[question.name] || []).includes(option.value);
                      const OptionIcon = ICON_MAP[option.icon];
                      
                      return (
                        <motion.div
                          key={option.value}
                          initial={{ x: -50, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          whileHover={{ scale: 1.02, x: 5 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <label
                            className={`flex items-center gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                              isChecked
                                ? `border-white bg-white/20 ${themeConfig.glow}`
                                : 'border-white/30 bg-white/5 hover:bg-white/10'
                            }`}
                          >
                            <Checkbox
                              data-testid={`checkbox-${question.name}-${option.value}`}
                              checked={isChecked}
                              onCheckedChange={(checked) => 
                                handleCheckboxChange(question.name, option.value, checked as boolean)
                              }
                              className="border-white/50"
                            />
                            <OptionIcon className="w-8 h-8 text-white flex-shrink-0" />
                            <span className="text-white text-lg font-medium flex-1">
                              {option.label}
                            </span>
                          </label>
                        </motion.div>
                      );
                    })}

                    {question.hasOther && (
                      <motion.div
                        initial={{ x: -50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                      >
                        <Input
                          data-testid={`input-${question.name}-other`}
                          type="text"
                          placeholder={question.otherPlaceholder}
                          value={responses[`${question.name}_other`] || ''}
                          onChange={(e) => handleResponseChange(`${question.name}_other`, e.target.value)}
                          className="bg-white/10 border-white/30 text-white placeholder:text-white/50 text-lg p-5 rounded-2xl backdrop-blur-sm"
                        />
                      </motion.div>
                    )}
                  </div>
                )}

                {question.type === 'textarea' && (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  >
                    <Textarea
                      data-testid={`textarea-${question.name}`}
                      placeholder={question.placeholder}
                      value={responses[question.name] || ''}
                      onChange={(e) => handleResponseChange(question.name, e.target.value)}
                      className="bg-white/10 border-white/30 text-white placeholder:text-white/50 text-lg p-5 rounded-2xl backdrop-blur-sm min-h-[200px] resize-none"
                      rows={6}
                    />
                    {question.minLength && (
                      <p className="text-white/60 text-sm mt-2">
                        {(responses[question.name]?.length || 0)} / {question.minLength} תווים מינימום
                      </p>
                    )}
                  </motion.div>
                )}

                {question.type === 'contact' && (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="space-y-4"
                  >
                    <div>
                      <Label className="text-white text-lg mb-2 block">שם מלא</Label>
                      <Input
                        data-testid="input-full-name"
                        type="text"
                        placeholder="השם המלא שלך"
                        value={responses.full_name || ''}
                        onChange={(e) => handleResponseChange('full_name', e.target.value)}
                        className="bg-white/10 border-white/30 text-white placeholder:text-white/50 text-lg p-5 rounded-2xl backdrop-blur-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-white text-lg mb-2 block">מספר טלפון</Label>
                      <Input
                        data-testid="input-phone"
                        type="tel"
                        placeholder="05X-XXXXXXX"
                        value={responses.phone || ''}
                        onChange={(e) => handleResponseChange('phone', e.target.value)}
                        className="bg-white/10 border-white/30 text-white placeholder:text-white/50 text-lg p-5 rounded-2xl backdrop-blur-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-white text-lg mb-2 block">כתובת אימייל</Label>
                      <Input
                        data-testid="input-email"
                        type="email"
                        placeholder="example@email.com"
                        value={responses.email || ''}
                        onChange={(e) => handleResponseChange('email', e.target.value)}
                        className="bg-white/10 border-white/30 text-white placeholder:text-white/50 text-lg p-5 rounded-2xl backdrop-blur-sm"
                      />
                    </div>
                  </motion.div>
                )}

                {errors[question.name] && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-300 text-sm mt-2"
                  >
                    {errors[question.name]}
                  </motion.p>
                )}
              </div>

              <div className="flex gap-4 mt-8">
                <Button
                  data-testid="button-prev"
                  onClick={handlePrev}
                  disabled={currentQuestion === 0}
                  variant="outline"
                  size="lg"
                  className="flex-1 bg-white/10 border-white/30 text-white hover:bg-white/20 disabled:opacity-30 text-lg py-6 rounded-2xl backdrop-blur-sm"
                >
                  <ChevronRight className="w-5 h-5 ml-2" />
                  הקודם
                </Button>

                <Button
                  data-testid="button-next"
                  onClick={handleNext}
                  size="lg"
                  className={`flex-1 bg-gradient-to-r ${themeConfig.accent} text-white hover:opacity-90 text-lg py-6 rounded-2xl ${themeConfig.glow} transition-all`}
                >
                  {currentQuestion === QUESTIONS.length - 1 ? (
                    <>
                      <Send className="w-5 h-5 mr-2" />
                      שלח
                    </>
                  ) : (
                    <>
                      הבא
                      <ChevronLeft className="w-5 h-5 mr-2" />
                    </>
                  )}
                </Button>
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-6 text-center text-white/50 text-sm flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                טיפ: השתמש במקשי החצים או Enter למעבר בין שאלות
              </motion.div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
