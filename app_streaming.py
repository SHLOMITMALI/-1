"""
Advanced version with STREAMING support
Provides real-time response generation for better UX
"""

import streamlit as st
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, TextIteratorStreamer
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from threading import Thread
import os

st.set_page_config(page_title="AI Chat (Streaming)", page_icon="⚡", layout="wide")

DB_FAISS_PATH = "vectorstore/db_faiss"

# ========================
# Load Models
# ========================
@st.cache_resource
def load_models():
    device = 'cuda' if torch.cuda.is_available() else 'cpu'

    # Embeddings
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={'device': device}
    )

    # Vector DB
    if not os.path.exists(DB_FAISS_PATH):
        return None, None, None, device

    db = FAISS.load_local(DB_FAISS_PATH, embeddings, allow_dangerous_deserialization=True)

    # LLM with streaming support
    model_name = "TinyLlama/TinyLlama-1.1B-Chat-v1.0"
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForCausalLM.from_pretrained(
        model_name,
        torch_dtype=torch.float16 if device == 'cuda' else torch.float32,
        device_map=device
    )

    return db, model, tokenizer, device

db, model, tokenizer, device = load_models()

if db is None:
    st.error(f"❌ Database not found at: {DB_FAISS_PATH}")
    st.stop()

# ========================
# Sidebar
# ========================
with st.sidebar:
    st.success(f"✅ Running on: **{device.upper()}**")
    temperature = st.slider("Temperature", 0.1, 1.0, 0.7)
    max_tokens = st.slider("Max Tokens", 100, 500, 300)
    top_k_docs = st.slider("Top-K Documents", 1, 5, 3)

# ========================
# Chat Logic
# ========================
if "messages" not in st.session_state:
    st.session_state.messages = []

for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

if prompt := st.chat_input("Ask your question..."):
    st.chat_message("user").markdown(prompt)
    st.session_state.messages.append({"role": "user", "content": prompt})

    with st.chat_message("assistant"):
        # Search
        docs = db.similarity_search(prompt, k=top_k_docs)
        context = "\n\n".join([d.page_content[:500] for d in docs])

        # Build prompt
        full_prompt = f"""<|system|>
Answer based on context below. Be concise.
Context: {context}</s>
<|user|>
{prompt}</s>
<|assistant|>
"""

        # Streaming generation
        streamer = TextIteratorStreamer(tokenizer, skip_special_tokens=True)
        inputs = tokenizer(full_prompt, return_tensors="pt").to(device)

        generation_kwargs = dict(
            inputs,
            streamer=streamer,
            max_new_tokens=max_tokens,
            temperature=temperature,
            do_sample=True,
            top_p=0.95
        )

        # Start generation in background thread
        thread = Thread(target=model.generate, kwargs=generation_kwargs)
        thread.start()

        # Stream to UI
        response_placeholder = st.empty()
        collected_text = ""

        for new_text in streamer:
            # Filter out the prompt
            if "<|assistant|>" in new_text:
                new_text = new_text.split("<|assistant|>")[-1]
            collected_text += new_text
            response_placeholder.markdown(collected_text + "▌")  # Cursor effect

        response_placeholder.markdown(collected_text)
        st.session_state.messages.append({"role": "assistant", "content": collected_text})

        # Sources
        with st.expander("📄 Sources"):
            st.text(context)

st.caption("⚡ Streaming enabled for real-time responses")
