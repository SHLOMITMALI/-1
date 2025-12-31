import streamlit as st
import torch
from transformers import pipeline, TextIteratorStreamer
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from threading import Thread
import os

# ========================
# 1. הגדרת עמוד (Page Config)
# ========================
st.set_page_config(
    page_title="My Private AI",
    page_icon="🤖",
    layout="wide",
    initial_sidebar_state="expanded"
)

st.title("🤖 On-Premise Secure AI Chat")
st.markdown("### 💬 Private AI running on your GPU")

# ========================
# 2. בדיקות תקינות
# ========================
DB_FAISS_PATH = "vectorstore/db_faiss"

if not os.path.exists(DB_FAISS_PATH):
    st.error(f"❌ Vector database not found at: {DB_FAISS_PATH}")
    st.info("💡 Create the database first by running the ingestion script")
    st.stop()

# ========================
# 3. טעינת מודלים (עם Cache)
# ========================
@st.cache_resource
def load_models():
    """Load embeddings, vector DB, and LLM model"""

    # בדיקת זמינות GPU
    device = 'cuda' if torch.cuda.is_available() else 'cpu'

    with st.spinner(f"🔄 Loading models on {device.upper()}..."):
        # Embeddings
        embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2",
            model_kwargs={'device': device}
        )

        # Vector DB
        db = FAISS.load_local(
            DB_FAISS_PATH,
            embeddings,
            allow_dangerous_deserialization=True  # ⚠️ Use only with trusted data
        )

        # LLM Pipeline
        pipe = pipeline(
            "text-generation",
            model="TinyLlama/TinyLlama-1.1B-Chat-v1.0",
            torch_dtype=torch.float16 if device == 'cuda' else torch.float32,
            device=device  # Explicit device setting
        )

    return db, pipe, device

db, pipe, device = load_models()

# הצגת סטטוס במסך צד
with st.sidebar:
    st.success(f"✅ Models loaded on: **{device.upper()}**")
    st.info(f"🧠 Model: TinyLlama-1.1B")

    # הגדרות
    st.divider()
    st.subheader("⚙️ Settings")
    temperature = st.slider("Temperature", 0.1, 1.0, 0.7, 0.1)
    max_tokens = st.slider("Max Tokens", 50, 500, 300, 50)
    top_k = st.slider("Top-K Results", 1, 5, 3, 1)

    if st.button("🗑️ Clear Chat"):
        st.session_state.messages = []
        st.rerun()

# ========================
# 4. ניהול היסטוריית צ'אט
# ========================
if "messages" not in st.session_state:
    st.session_state.messages = []

# הצגת הודעות קודמות
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])
        if "sources" in message:
            with st.expander("📄 View Sources"):
                st.text(message["sources"])

# ========================
# 5. לוגיקת צ'אט
# ========================
if prompt := st.chat_input("Ask me anything about your documents..."):
    # הצגת שאלת המשתמש
    st.chat_message("user").markdown(prompt)
    st.session_state.messages.append({"role": "user", "content": prompt})

    # תשובת העוזר
    with st.chat_message("assistant"):
        message_placeholder = st.empty()

        try:
            # א. חיפוש במאגר
            with st.spinner("🔍 Searching documents..."):
                search_results = db.similarity_search(prompt, k=top_k)
                context_text = "\n\n".join([
                    f"[Source {i+1}]: {doc.page_content[:500]}"  # הגבלה למניעת פרומפט ארוך מדי
                    for i, doc in enumerate(search_results)
                ])

            # ב. בניית פרומפט
            full_prompt = f"""<|system|>
You are a helpful AI assistant. Answer the question based ONLY on the context provided.
If you cannot find the answer in the context, say "I don't have enough information to answer that."
Keep your answer concise and relevant.

Context:
{context_text}</s>
<|user|>
{prompt}</s>
<|assistant|>
"""

            # ג. יצירת תשובה
            message_placeholder.markdown("💭 Generating answer...")

            outputs = pipe(
                full_prompt,
                max_new_tokens=max_tokens,
                do_sample=True,
                temperature=temperature,
                top_p=0.95,
                return_full_text=False  # מחזיר רק את התשובה החדשה
            )

            # ד. עיבוד התשובה
            raw_response = outputs[0]["generated_text"]

            # ניקוי - הסרת תגיות אם קיימות
            response = raw_response.split("<|assistant|>")[-1].strip()
            response = response.split("</s>")[0].strip()

            # ה. הצגת התשובה
            message_placeholder.markdown(response)

            # שמירת התשובה עם מקורות
            st.session_state.messages.append({
                "role": "assistant",
                "content": response,
                "sources": context_text
            })

            # ו. הצגת מקורות
            with st.expander("📄 View Source Documents"):
                st.text(context_text)

        except Exception as e:
            st.error(f"❌ Error: {str(e)}")
            st.exception(e)  # הצגת traceback מפורט

# ========================
# 6. Sidebar עם מידע נוסף
# ========================
with st.sidebar:
    st.divider()
    st.caption("💡 **Tips:**")
    st.caption("• Ask specific questions")
    st.caption("• Check sources for accuracy")
    st.caption("• Clear chat to start fresh")
