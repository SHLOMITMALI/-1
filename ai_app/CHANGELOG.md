# 📝 Changelog

כל השינויים המשמעותיים בפרויקט מתועדים כאן.

---

## [v2.0.0] - 2025-12-31 - 🚀 Major Upgrade

### 🔧 תיקונים קריטיים

#### ✅ פורמט Phi-3 נכון
**לפני:**
```python
formatted_prompt = f"<|user|>\n{system_prompt}\nQuestion: {prompt}<|end|>\n<|assistant|>"
```

**אחרי:**
```python
formatted_prompt = f"<|system|>\n{system_prompt}<|end|>\n<|user|>\n{prompt}<|end|>\n<|assistant|>"
```

**השפעה:** המודל עכשיו מבין את ההוראות בצורה נכונה ונותן תשובות איכותיות יותר.

---

#### ✅ ניהול היסטוריית שיחה
**בעיה:** כל שאלה התייחסה אליה כאילו היא הראשונה. המודל לא זכר את ההקשר.

**פתרון:** הוספת `format_phi3_prompt()` שמנהלת את ה-6 הודעות האחרונות.

**דוגמה:**
```
משתמש: מה זה Python?
בוט: Python היא שפת תכנות...

משתמש: תן לי דוגמה  ← עכשיו זה עובד!
בוט: הנה דוגמה ב-Python... (זוכר על מה דיברנו)
```

---

#### ✅ ניקוי זיכרון GPU אוטומטי
**בעיה:** אחרי 5-10 שאלות הזיכרון התמלא וקרס.

**פתרון:** הוספת `clean_gpu_memory()` שרצה אחרי כל תשובה.

**תוצאה:** ניתן לשאול אינסוף שאלות בלי קריסות.

---

### 🆕 פיצ'רים חדשים

#### 📊 GPU Monitoring
- תצוגה בזמן אמת של שימוש בזיכרון
- Progress bar ויזואלי
- התראות כשהזיכרון מתמלא

```
GPU Used: 4.2 GB
GPU Free: 1.8 GB
Progress: ████████░░ 70%
```

---

#### ⚙️ Advanced Settings Panel
משתמשים יכולים כעת לשלוט על:
- **Max Response Length:** 100-1500 טוקנים
- **Temperature:** 0.1-2.0
- **RAG Top-K:** 1-10 מסמכים

**לפני:** הגדרות קשיחות בקוד
**אחרי:** שליטה דינמית מה-UI

---

#### 🧹 Clean GPU Button
כפתור ידני לניקוי זיכרון GPU במקרה של בעיות.

---

#### 📈 Better Logging
```python
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
```

כעת כל פעולה נרשמת עם timestamps:
```
2025-12-31 15:30:45 - INFO - Loading models on cuda...
2025-12-31 15:31:12 - INFO - ✅ Vector Database loaded
2025-12-31 15:31:45 - INFO - Generating response for: מה זה...
```

---

### 📈 שיפורי ביצועים

| פרמטר | לפני | אחרי | השפעה |
|--------|------|------|--------|
| `max_new_tokens` | 500 | 800 | תשובות מפורטות יותר |
| `RAG top_k` | 3 | 5 | חיפוש טוב יותר |
| `history_length` | 0 | 6 | זיכרון שיחה |
| `pad_token_id` | ❌ | ✅ | אין אזהרות |
| `low_cpu_mem_usage` | ❌ | ✅ | חוסך RAM |

---

### 🛠️ שיפורים טכניים

#### קוד נקי ומתועד יותר
- הוספת docstrings לכל הפונקציות
- הפרדה לוגית של אזורים בקוד
- קומנטים מפורטים בעברית

#### טיפול בשגיאות משופר
```python
try:
    # ...
except Exception as e:
    logger.error(error_msg, exc_info=True)  # לוגים מפורטים
    clean_gpu_memory()  # ניסיון שחזור
```

---

### 📦 קבצים חדשים

1. **setup_check.py** - בודק שהכל מוכן
2. **config.example.py** - הגדרות למשתמשים מתקדמים
3. **QUICKSTART.md** - התחלה מהירה
4. **CHANGELOG.md** - הקובץ הזה
5. **.gitignore** - מונע העלאת קבצים גדולים

---

### 🔐 שיפורי אבטחה

- ⚠️ הוספת אזהרה על `allow_dangerous_deserialization`
- 📝 תיעוד של best practices
- 🔒 הוספת `.gitignore` למניעת דליפת מודלים

---

## [v1.0.0] - 2025-12-30 - 🎉 גרסה ראשונית

### תכונות בסיסיות:
- ✅ טעינת Phi-3 Mini
- ✅ Streamlit UI
- ✅ תמיכה ב-RAG (FAISS)
- ✅ Chat mode
- ✅ תמיכה ב-GPU (CUDA)

### בעיות ידועות:
- ❌ פורמט פרומפט לא נכון
- ❌ אין ניהול היסטוריה
- ❌ זליגת זיכרון GPU
- ❌ הגדרות קשיחות

---

## 🎯 מה הלאה? (Roadmap)

### v2.1.0 (מתוכנן)
- [ ] Streaming responses (מילה אחרי מילה)
- [ ] תמיכה במודלים נוספים
- [ ] Export/Import שיחות
- [ ] Multi-language embeddings

### v2.2.0 (עתיד)
- [ ] Voice input/output
- [ ] Image generation
- [ ] PDF export של שיחות
- [ ] Web scraping for RAG

---

## 🙏 תודות

תודה לכל מי שתרם, דיווח על באגים, והציע שיפורים!

---

**Format:** [Version] - Date - Title
- Added: תכונות חדשות
- Fixed: תיקוני באגים
- Changed: שינויים בתכונות קיימות
- Removed: תכונות שהוסרו
