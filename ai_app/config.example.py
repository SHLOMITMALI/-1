"""
⚙️ Configuration File (Optional)
---------------------------------
קובץ הגדרות אופציונלי למשתמשים מתקדמים
"""

# ==========================================
# הגדרות מודל
# ==========================================

# מודל ראשי (ניתן לשנות למודלים אחרים תואמי HuggingFace)
MODEL_ID = "microsoft/Phi-3-mini-4k-instruct"

# חלופות פופולריות:
# MODEL_ID = "microsoft/Phi-3-mini-128k-instruct"  # גרסה עם context גדול יותר
# MODEL_ID = "TinyLlama/TinyLlama-1.1B-Chat-v1.0"  # קטן יותר, מהיר יותר
# MODEL_ID = "meta-llama/Llama-2-7b-chat-hf"       # דורש רישום ב-HuggingFace

# ==========================================
# הגדרות RAG
# ==========================================

# נתיב למסמכים
DATA_DIR = "data"

# נתיב ל-Vector Database
DB_PATH = "vectorstore/db_faiss"

# מודל Embeddings
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"

# חלופות embeddings (טובות יותר, אבל איטיות יותר):
# EMBEDDING_MODEL = "sentence-transformers/all-mpnet-base-v2"
# EMBEDDING_MODEL = "BAAI/bge-small-en-v1.5"

# ==========================================
# הגדרות Text Splitting
# ==========================================

CHUNK_SIZE = 1000           # גודל כל chunk
CHUNK_OVERLAP = 200         # חפיפה בין chunks
RAG_TOP_K = 5              # כמה מסמכים למשוך

# ==========================================
# הגדרות גנרציה
# ==========================================

DEFAULT_MAX_TOKENS = 800
DEFAULT_TEMPERATURE = 0.7
MAX_HISTORY_LENGTH = 6      # כמה הודעות היסטוריה

# ==========================================
# הגדרות GPU
# ==========================================

# אם יש בעיות זיכרון, שנה ל-8bit
USE_8BIT = False  # ⚠️ דורש bitsandbytes (בעייתי ב-Windows)

# שימוש ב-CPU בלבד (אם אין GPU)
FORCE_CPU = False

# ==========================================
# הגדרות UI
# ==========================================

PAGE_TITLE = "My Private AI Pro"
PAGE_ICON = "🚀"
THEME = "dark"  # או "light"

# ==========================================
# הגדרות מתקדמות
# ==========================================

# Logging level
LOG_LEVEL = "INFO"  # או "DEBUG" לפרטים נוספים

# Auto-cleanup GPU memory
AUTO_CLEANUP_GPU = True

# Maximum context window (תלוי במודל)
MAX_CONTEXT_WINDOW = 4096
