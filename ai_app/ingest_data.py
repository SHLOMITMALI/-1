"""
📚 Data Ingestion Script for RAG
---------------------------------
סקריפט זה טוען מסמכים ויוצר vector database ל-FAISS
"""

import os
from pathlib import Path
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import (
    TextLoader,
    PyPDFLoader,
    DirectoryLoader
)
import logging

# הגדרת לוגים
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ==========================================
# הגדרות
# ==========================================
DATA_DIR = "data"  # תיקיית המסמכים שלך
DB_PATH = "vectorstore/db_faiss"

# הגדרות Text Splitting
CHUNK_SIZE = 1000  # גודל כל חלק
CHUNK_OVERLAP = 200  # חפיפה בין חלקים


def load_documents(data_dir: str):
    """
    טעינת כל המסמכים מהתיקייה
    תומך ב: TXT, PDF, MD
    """
    documents = []

    # טעינת קבצי טקסט
    logger.info("📄 Loading text files...")
    try:
        txt_loader = DirectoryLoader(
            data_dir,
            glob="**/*.txt",
            loader_cls=TextLoader,
            loader_kwargs={'encoding': 'utf-8'},
            show_progress=True
        )
        documents.extend(txt_loader.load())
    except Exception as e:
        logger.warning(f"No .txt files found: {e}")

    # טעינת קבצי Markdown
    logger.info("📝 Loading markdown files...")
    try:
        md_loader = DirectoryLoader(
            data_dir,
            glob="**/*.md",
            loader_cls=TextLoader,
            loader_kwargs={'encoding': 'utf-8'},
            show_progress=True
        )
        documents.extend(md_loader.load())
    except Exception as e:
        logger.warning(f"No .md files found: {e}")

    # טעינת PDFs
    logger.info("📕 Loading PDF files...")
    try:
        pdf_files = list(Path(data_dir).rglob("*.pdf"))
        for pdf_file in pdf_files:
            try:
                pdf_loader = PyPDFLoader(str(pdf_file))
                documents.extend(pdf_loader.load())
                logger.info(f"✅ Loaded: {pdf_file.name}")
            except Exception as e:
                logger.error(f"❌ Failed to load {pdf_file.name}: {e}")
    except Exception as e:
        logger.warning(f"No .pdf files found: {e}")

    logger.info(f"✅ Total documents loaded: {len(documents)}")
    return documents


def split_documents(documents):
    """
    חלוקת המסמכים לחלקים קטנים יותר
    """
    logger.info("✂️ Splitting documents into chunks...")

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        length_function=len,
        separators=["\n\n", "\n", " ", ""]
    )

    chunks = text_splitter.split_documents(documents)
    logger.info(f"✅ Created {len(chunks)} chunks")

    return chunks


def create_vectorstore(chunks, db_path: str):
    """
    יצירת Vector Database
    """
    logger.info("🧠 Creating embeddings and vector store...")

    # יצירת Embeddings
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={'device': 'cpu'}
    )

    # יצירת FAISS Vector Store
    vectorstore = FAISS.from_documents(chunks, embeddings)

    # שמירה
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    vectorstore.save_local(db_path)

    logger.info(f"✅ Vector database saved to: {db_path}")
    return vectorstore


def main():
    """
    פונקציה ראשית
    """
    print("=" * 60)
    print("🚀 Starting RAG Data Ingestion")
    print("=" * 60)

    # 1. בדיקה שיש תיקיית data
    if not os.path.exists(DATA_DIR):
        logger.warning(f"⚠️ Data directory '{DATA_DIR}' not found!")
        logger.info(f"📁 Creating directory: {DATA_DIR}")
        os.makedirs(DATA_DIR, exist_ok=True)

        # יצירת קובץ דוגמה
        sample_file = os.path.join(DATA_DIR, "sample.txt")
        with open(sample_file, "w", encoding="utf-8") as f:
            f.write("""שלום! זהו קובץ דוגמה.

אתה יכול להוסיף כאן קבצי TXT, PDF, או Markdown.
המערכת תטען אותם אוטומטית ותיצור מהם מאגר ידע.

דוגמאות למה שאפשר להוסיף:
- מסמכי עבודה
- מאמרים
- תיעוד טכני
- הערות אישיות

ברגע שתוסיף קבצים, הרץ שוב את ingest_data.py
""")
        logger.info(f"✅ Created sample file: {sample_file}")
        logger.info("📝 Add your documents to the 'data' folder and run this script again!")
        return

    # 2. טעינת מסמכים
    documents = load_documents(DATA_DIR)

    if not documents:
        logger.error("❌ No documents found! Add files to the 'data' folder.")
        return

    # 3. חלוקה לחלקים
    chunks = split_documents(documents)

    if not chunks:
        logger.error("❌ No chunks created!")
        return

    # 4. יצירת Vector Store
    create_vectorstore(chunks, DB_PATH)

    print("\n" + "=" * 60)
    print("✅ DONE! Vector database is ready.")
    print(f"📊 Total chunks indexed: {len(chunks)}")
    print(f"💾 Location: {DB_PATH}")
    print("=" * 60)
    print("\n🚀 You can now run: streamlit run app.py")


if __name__ == "__main__":
    main()
