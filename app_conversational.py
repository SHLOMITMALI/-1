import streamlit as st
import torch
from transformers import pipeline
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
import random

# ========================
# הגדרות עמוד
# ========================
st.set_page_config(
    page_title="My Private AI",
    page_icon="🧠",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Custom CSS for better UI
st.markdown("""
<style>
    .stChatMessage {
        padding: 1rem;
        border-radius: 0.5rem;
    }
    .suggestion-box {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 1.5rem;
        border-radius: 1rem;
        color: white;
        margin: 1rem 0;
    }
    .suggestion-button {
        background: rgba(255,255,255,0.2);
        border: 1px solid rgba(255,255,255,0.3);
        padding: 0.75rem 1rem;
        border-radius: 0.5rem;
        margin: 0.5rem;
        cursor: pointer;
        transition: all 0.3s;
    }
    .suggestion-button:hover {
        background: rgba(255,255,255,0.3);
        transform: translateY(-2px);
    }
</style>
""", unsafe_allow_html=True)

st.title("🧠 Private AI Assistant")
st.markdown("### Your intelligent companion - knows your documents and loves to chat")

# ========================
# טעינת המודלים
# ========================
@st.cache_resource
def load_models():
    DB_FAISS_PATH = "vectorstore/db_faiss"

    # המרת המחרוזת למזהה מספרי ש-Pipeline אוהב
    device_id = 0 if torch.cuda.is_available() else -1
    device_name = "cuda" if torch.cuda.is_available() else "cpu"

    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={'device': device_name}
    )

    # טעינת הזיכרון (אם קיים)
    try:
        db = FAISS.load_local(DB_FAISS_PATH, embeddings, allow_dangerous_deserialization=True)
        has_docs = True
    except:
        db = None
        has_docs = False

    pipe = pipeline(
        "text-generation",
        model="TinyLlama/TinyLlama-1.1B-Chat-v1.0",
        torch_dtype=torch.float16 if device_name == 'cuda' else torch.float32,
        device=device_id  # שינוי: שימוש במספר (0) במקום במחרוזת
    )

    return db, pipe, has_docs, device_name

with st.spinner("🌟 Initializing AI brain..."):
    db, pipe, has_docs, device = load_models()

# ========================
# הודעת פתיחה מקצועית
# ========================
def get_welcome_message():
    """Generate a welcoming opening message like ChatGPT/Claude"""

    if has_docs:
        return """👋 **Hello! I'm your AI assistant.**

I'm here to help you with:
- 📚 **Answering questions** about your uploaded documents
- 💬 **General conversation** on any topic
- 🤔 **Problem-solving** and brainstorming ideas

I have access to your document library and I'm ready to assist. What would you like to explore today?"""
    else:
        return """👋 **Hello! I'm your AI assistant.**

I'm ready to chat with you about anything! While I don't have access to any documents yet, I can still:
- 💬 Have a friendly conversation
- 🤔 Help you think through problems
- 💡 Brainstorm ideas

What's on your mind today?"""

# ========================
# Suggested Prompts (כמו ChatGPT)
# ========================
def get_suggested_prompts():
    """Return context-aware suggested prompts"""

    if has_docs:
        return [
            "📄 Summarize the main points from my documents",
            "🔍 What does my document say about...",
            "💡 Give me 3 key insights from the files",
            "❓ Can you explain [concept] from my docs?",
        ]
    else:
        return [
            "💬 Tell me an interesting fact",
            "🎯 Help me brainstorm ideas for...",
            "📚 Explain a complex topic in simple terms",
            "🤔 What's your opinion on...",
        ]

# ========================
# היסטוריית צ'אט
# ========================
if "messages" not in st.session_state:
    st.session_state.messages = [
        {"role": "assistant", "content": get_welcome_message()}
    ]
    st.session_state.show_suggestions = True
else:
    if "show_suggestions" not in st.session_state:
        st.session_state.show_suggestions = False

# הצגת הודעות
for idx, message in enumerate(st.session_state.messages):
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

        # הצגת suggested prompts רק אחרי ההודעה הראשונה
        if idx == 0 and st.session_state.show_suggestions:
            st.markdown("##### 💭 Try asking:")

            # יצירת 4 כפתורים בשתי שורות
            cols = st.columns(2)
            suggestions = get_suggested_prompts()

            for i, suggestion in enumerate(suggestions):
                with cols[i % 2]:
                    # כפתור שכשלוחצים עליו שולח את השאלה
                    if st.button(suggestion, key=f"suggest_{i}", use_container_width=True):
                        # הסרת האימוג'י מהטקסט
                        clean_prompt = suggestion.split(" ", 1)[1] if " " in suggestion else suggestion
                        st.session_state.pending_prompt = clean_prompt
                        st.rerun()

# ========================
# טיפול בהצעות שנלחצו
# ========================
if "pending_prompt" in st.session_state:
    prompt = st.session_state.pending_prompt
    del st.session_state.pending_prompt
    st.session_state.show_suggestions = False
else:
    prompt = st.chat_input("Ask me anything...")

# ========================
# לוגיקת התשובה
# ========================
if prompt:
    # הצגת שאלת המשתמש
    st.chat_message("user").markdown(prompt)
    st.session_state.messages.append({"role": "user", "content": prompt})
    st.session_state.show_suggestions = False  # הסתר הצעות אחרי שאלה ראשונה

    with st.chat_message("assistant"):
        message_placeholder = st.empty()

        # שלב 1: חיפוש במסמכים (אם קיימים)
        context_text = ""
        if db:
            try:
                search_results = db.similarity_search(prompt, k=2)
                context_text = "\n".join([doc.page_content[:500] for doc in search_results])
            except:
                context_text = ""

        # שלב 2: פרומפט היברידי חכם
        system_msg = """You are a helpful, friendly, and knowledgeable AI assistant.

Key traits:
- Warm and conversational (like talking to a smart friend)
- Clear and concise in your answers
- Honest when you don't know something
- Use the provided context when relevant, but don't force it"""

        if context_text:
            system_msg += f"\n\nContext from user's documents:\n{context_text}"

        full_prompt = f"""<|system|>
{system_msg}</s>
<|user|>
{prompt}</s>
<|assistant|>
"""

        # הרצה
        try:
            message_placeholder.markdown("💭 Thinking...")

            outputs = pipe(
                full_prompt,
                max_new_tokens=300,
                do_sample=True,
                temperature=0.7,
                top_p=0.95,
                return_full_text=False
            )

            # עיבוד התשובה
            response = outputs[0]["generated_text"]
            response = response.split("<|assistant|>")[-1].strip()
            response = response.split("</s>")[0].strip()

            # הצגה
            message_placeholder.markdown(response)
            st.session_state.messages.append({"role": "assistant", "content": response})

        except Exception as e:
            error_msg = "I encountered an issue. Please try rephrasing your question."
            message_placeholder.markdown(f"❌ {error_msg}\n\n`Error: {str(e)}`")
            st.session_state.messages.append({"role": "assistant", "content": error_msg})

# ========================
# Sidebar - מידע וכפתורים
# ========================
with st.sidebar:
    st.header("⚙️ Settings")

    # סטטוס
    status_color = "🟢" if device == "cuda" else "🟡"
    st.info(f"{status_color} Running on: **{device.upper()}**")

    if has_docs:
        st.success("📚 Document library loaded")
    else:
        st.warning("📭 No documents loaded")

    st.divider()

    # כפתור ניקוי
    if st.button("🗑️ Clear conversation", use_container_width=True):
        st.session_state.messages = [
            {"role": "assistant", "content": get_welcome_message()}
        ]
        st.session_state.show_suggestions = True
        st.rerun()

    # כפתור הצעות חדשות
    if not st.session_state.show_suggestions:
        if st.button("💡 Show suggestions", use_container_width=True):
            st.session_state.show_suggestions = True
            st.rerun()

    st.divider()

    # מידע
    st.caption("💡 **Tips:**")
    st.caption("• Ask about your documents")
    st.caption("• Have a casual conversation")
    st.caption("• Request summaries or insights")

    st.divider()
    st.caption(f"🧠 Model: TinyLlama-1.1B")
    st.caption(f"💬 Messages: {len(st.session_state.messages)}")
