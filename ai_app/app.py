import streamlit as st
import torch
from transformers import pipeline, AutoModelForCausalLM, AutoTokenizer, TextIteratorStreamer
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
import logging
import gc
from threading import Thread

# ==========================================
# הגדרות לוגים
# ==========================================
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ==========================================
# 1. הגדרות ועיצוב (UI Configuration)
# ==========================================
st.set_page_config(
    page_title="My Private AI Pro",
    page_icon="🚀",
    layout="wide",
    initial_sidebar_state="expanded"
)

# עיצוב CSS מודרני ואפל
st.markdown("""
<style>
    .stApp { background-color: #0e1117; color: #ffffff; }
    .stChatInput { border-color: #4a4a4a !important; }
    .stChatMessage { background-color: #262730; border-radius: 10px; padding: 10px; margin-bottom: 10px; }
    h1 { color: #00e5ff !important; }
    h3 { color: #b3b3b3 !important; }
    .metric-card {
        background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
        padding: 15px;
        border-radius: 10px;
        margin: 10px 0;
    }
</style>
""", unsafe_allow_html=True)

st.title("🚀 Private AI Pro (RTX 4050 Edition)")
st.markdown("### מודל חכם (Phi-3) שרץ מקומית אצלך במחשב")

# ==========================================
# 2. הגדרות המודל והחומרה
# ==========================================
MODEL_ID = "microsoft/Phi-3-mini-4k-instruct"
MAX_HISTORY_LENGTH = 6  # כמה הודעות לשמור בהיסטוריה
RAG_TOP_K = 5  # כמה מסמכים למשוך ב-RAG (הועלה מ-3)

@st.cache_resource
def load_resources():
    """
    טעינת המודלים לזיכרון - גרסה משופרת עם ניהול זיכרון
    """
    # בדיקת חומרה
    device_name = "cuda" if torch.cuda.is_available() else "cpu"

    logger.info(f"Loading models on {device_name}...")

    # --- א. טעינת הזיכרון (RAG) ---
    DB_PATH = "vectorstore/db_faiss"
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={'device': 'cpu'}
    )

    try:
        db = FAISS.load_local(
            DB_PATH,
            embeddings,
            allow_dangerous_deserialization=True  # ⚠️ השתמש בזה רק עם מסמכים מהימנים
        )
        logger.info("✅ Vector Database loaded successfully.")
    except Exception as e:
        db = None
        logger.warning(f"⚠️ No vector database found: {e}")

    # --- ב. טעינת המודל הגנרטיבי (המוח) ---
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID, trust_remote_code=True)

    # טעינת המודל עצמו - נותן למחשב לנהל את הזיכרון
    model = AutoModelForCausalLM.from_pretrained(
        MODEL_ID,
        device_map="auto",
        torch_dtype=torch.float16,
        trust_remote_code=True,
        low_cpu_mem_usage=True  # ✅ חדש: חוסך זיכרון CPU
    )

    # יצירת Pipeline לשיחה (עם max_new_tokens משופר)
    pipe = pipeline(
        "text-generation",
        model=model,
        tokenizer=tokenizer,
        max_new_tokens=800,  # ✅ הועלה מ-500 לתשובות ארוכות יותר
        temperature=0.7,
        do_sample=True,
        return_full_text=False,
        pad_token_id=tokenizer.eos_token_id  # ✅ חדש: מונע אזהרות
    )

    return db, pipe, device_name, model, tokenizer

# טעינה עם ספינר יפה
with st.spinner("🚀 Waking up the beast (Loading Microsoft Phi-3)..."):
    db, pipe, device_used, model, tokenizer = load_resources()

# ==========================================
# 3. פונקציות עזר
# ==========================================
def format_phi3_prompt(messages, system_prompt=""):
    """
    ✅ פורמט נכון ל-Phi-3 עם היסטוריית שיחה
    """
    formatted = ""

    # הוספת System Prompt
    if system_prompt:
        formatted += f"<|system|>\n{system_prompt}<|end|>\n"

    # הוספת ההיסטוריה
    for msg in messages:
        role = msg["role"]
        content = msg["content"]

        if role == "user":
            formatted += f"<|user|>\n{content}<|end|>\n"
        elif role == "assistant":
            formatted += f"<|assistant|>\n{content}<|end|>\n"

    # הכנה לתשובה חדשה
    formatted += "<|assistant|>\n"

    return formatted

def clean_gpu_memory():
    """
    ✅ ניקוי זיכרון GPU
    """
    if torch.cuda.is_available():
        gc.collect()
        torch.cuda.empty_cache()
        torch.cuda.synchronize()

def get_gpu_stats():
    """
    ✅ קבלת סטטיסטיקות GPU
    """
    if torch.cuda.is_available():
        allocated = torch.cuda.memory_allocated() / 1e9
        reserved = torch.cuda.memory_reserved() / 1e9
        total = torch.cuda.get_device_properties(0).total_memory / 1e9
        return {
            "allocated": allocated,
            "reserved": reserved,
            "total": total,
            "free": total - allocated
        }
    return None

# ==========================================
# 4. סרגל צד משופר (Sidebar)
# ==========================================
with st.sidebar:
    st.header("⚙️ Control Panel")

    # תצוגת חומרה
    device_emoji = "🚀" if device_used == "cuda" else "💻"
    st.success(f"{device_emoji} Hardware: {device_used.upper()}")

    # ✅ הוספת GPU Metrics
    if device_used == "cuda":
        gpu_stats = get_gpu_stats()
        if gpu_stats:
            col1, col2 = st.columns(2)
            with col1:
                st.metric("GPU Used", f"{gpu_stats['allocated']:.2f} GB")
            with col2:
                st.metric("GPU Free", f"{gpu_stats['free']:.2f} GB")

            # Progress bar לזיכרון
            usage_percent = (gpu_stats['allocated'] / gpu_stats['total']) * 100
            st.progress(usage_percent / 100)
            st.caption(f"Total: {gpu_stats['total']:.2f} GB")

    st.divider()

    # כפתור בחירת מצב
    mode = st.radio("מצב עבודה:", ["💬 Chat Only", "📄 Chat with Files (RAG)"])

    if db and mode == "📄 Chat with Files (RAG)":
        st.info(f"✅ מחובר למסמכים ({RAG_TOP_K} top results)")
    elif mode == "📄 Chat with Files (RAG)":
        st.error("⚠️ לא נמצאו מסמכים (הרץ את ingest_data.py)")

    # ✅ הוספת הגדרות מתקדמות
    with st.expander("🔧 Advanced Settings"):
        max_tokens = st.slider("Max Response Length", 100, 1500, 800)
        temperature = st.slider("Temperature", 0.1, 2.0, 0.7)
        top_k_rag = st.slider("RAG Documents", 1, 10, RAG_TOP_K)

    st.divider()

    # כפתורים
    col1, col2 = st.columns(2)
    with col1:
        if st.button("🗑️ Clear Chat"):
            st.session_state.messages = []
            clean_gpu_memory()
            st.rerun()
    with col2:
        if st.button("🧹 Clean GPU"):
            clean_gpu_memory()
            st.success("✅ GPU Cleaned!")

# ==========================================
# 5. לוגיקת הצ'אט המשופרת
# ==========================================
if "messages" not in st.session_state:
    st.session_state.messages = [{
        "role": "assistant",
        "content": "היי! אני Phi-3 Mini, מודל שפה חזק שרץ מקומית על המחשב שלך. איך אפשר לעזור?"
    }]

# הצגת הודעות
for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

# קלט משתמש
if prompt := st.chat_input("הקלד הודעה כאן..."):
    # הוספה להיסטוריה
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    # יצירת תשובה
    with st.chat_message("assistant"):
        placeholder = st.empty()
        placeholder.markdown("🤔 Thinking...")

        try:
            # ✅ הכנת System Prompt חכם יותר
            system_prompt = """You are Phi-3, a helpful and accurate AI assistant.
Answer questions concisely and clearly. If you don't know something, say so.
Always respond in the same language as the user's question."""

            # ✅ אם אנחנו במצב מסמכים - מחפשים מידע
            if mode == "📄 Chat with Files (RAG)" and db:
                with st.spinner("🔍 Searching documents..."):
                    docs = db.similarity_search(prompt, k=top_k_rag)

                    if docs:
                        # שילוב המסמכים הרלוונטיים
                        context = "\n\n".join([
                            f"Document {i+1}:\n{d.page_content[:500]}"
                            for i, d in enumerate(docs)
                        ])

                        system_prompt = f"""You are Phi-3, a helpful AI assistant with access to documents.
Use the following context to answer the user's question accurately.
If the answer is not in the context, say you don't have that information in the documents.

CONTEXT:
{context}

Answer in the same language as the question."""

            # ✅ ניהול היסטוריה - רק ההודעות האחרונות
            recent_messages = st.session_state.messages[-MAX_HISTORY_LENGTH:]

            # ✅ פורמט נכון ל-Phi-3
            formatted_prompt = format_phi3_prompt(recent_messages, system_prompt)

            # הרצה
            logger.info(f"Generating response for: {prompt[:50]}...")
            outputs = pipe(
                formatted_prompt,
                max_new_tokens=max_tokens,
                temperature=temperature
            )

            response = outputs[0]['generated_text'].strip()

            # ניקוי תשובה (הסרת טוקנים מיוחדים אם יש)
            response = response.replace("<|end|>", "").strip()

            # הצגה
            placeholder.markdown(response)
            st.session_state.messages.append({"role": "assistant", "content": response})

            # ✅ ניקוי זיכרון אחרי כל תשובה
            clean_gpu_memory()

            logger.info("✅ Response generated successfully")

        except Exception as e:
            error_msg = f"❌ Error: {str(e)}"
            logger.error(error_msg, exc_info=True)
            placeholder.error(error_msg)

            # ניסיון לשחזר
            clean_gpu_memory()

# ==========================================
# 6. Footer עם מידע
# ==========================================
st.divider()
st.caption(f"💡 Model: {MODEL_ID} | Device: {device_used.upper()} | Messages: {len(st.session_state.messages)}")
