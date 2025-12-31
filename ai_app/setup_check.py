"""
🔍 System Check Script
----------------------
בודק שכל התלויות והחומרה מוכנות
"""

import sys
import subprocess

def print_section(title):
    print("\n" + "=" * 60)
    print(f"  {title}")
    print("=" * 60)

def check_python_version():
    print_section("🐍 Python Version")
    version = sys.version_info
    print(f"Python {version.major}.{version.minor}.{version.micro}")

    if version.major < 3 or (version.major == 3 and version.minor < 10):
        print("❌ Python 3.10+ required!")
        return False
    else:
        print("✅ Python version OK")
        return True

def check_cuda():
    print_section("🎮 CUDA & GPU Check")
    try:
        import torch
        print(f"PyTorch version: {torch.__version__}")

        if torch.cuda.is_available():
            print(f"✅ CUDA available: {torch.version.cuda}")
            print(f"✅ GPU detected: {torch.cuda.get_device_name(0)}")

            # בדיקת זיכרון
            total_memory = torch.cuda.get_device_properties(0).total_memory / 1e9
            print(f"   Total GPU Memory: {total_memory:.2f} GB")

            if total_memory < 6:
                print("⚠️  Warning: Less than 6GB GPU memory. May run slowly.")

            return True
        else:
            print("⚠️  CUDA not available - will use CPU")
            print("   (This will be MUCH slower)")
            return False
    except ImportError:
        print("❌ PyTorch not installed!")
        return False

def check_dependencies():
    print_section("📦 Dependencies Check")

    required = [
        ("torch", "PyTorch"),
        ("transformers", "Transformers"),
        ("streamlit", "Streamlit"),
        ("langchain", "LangChain"),
        ("langchain_huggingface", "LangChain HuggingFace"),
        ("faiss", "FAISS (faiss-cpu or faiss-gpu)"),
        ("sentence_transformers", "Sentence Transformers"),
    ]

    all_ok = True
    for module, name in required:
        try:
            __import__(module)
            print(f"✅ {name}")
        except ImportError:
            print(f"❌ {name} - NOT INSTALLED")
            all_ok = False

    return all_ok

def check_disk_space():
    print_section("💾 Disk Space")
    try:
        import shutil
        total, used, free = shutil.disk_usage(".")
        free_gb = free / (1024**3)

        print(f"Free space: {free_gb:.2f} GB")

        if free_gb < 10:
            print("⚠️  Less than 10GB free - may not be enough for models")
            return False
        else:
            print("✅ Disk space OK")
            return True
    except:
        print("⚠️  Could not check disk space")
        return True

def check_data_folder():
    print_section("📁 Data Folder")
    import os

    if os.path.exists("data"):
        files = list(os.listdir("data"))
        print(f"✅ Data folder exists ({len(files)} files)")

        if len(files) == 0:
            print("⚠️  Data folder is empty - add documents for RAG mode")
    else:
        print("⚠️  Data folder not found - create it for RAG mode")

def check_vectorstore():
    print_section("🧠 Vector Store")
    import os

    if os.path.exists("vectorstore/db_faiss"):
        print("✅ Vector database found")
        print("   Ready for RAG mode!")
    else:
        print("⚠️  No vector database found")
        print("   Run 'python ingest_data.py' to create it")

def main():
    print("\n🚀 Private AI Pro - System Check")
    print("=" * 60)

    checks = []

    # בדיקות קריטיות
    checks.append(("Python", check_python_version()))
    checks.append(("Dependencies", check_dependencies()))
    checks.append(("CUDA/GPU", check_cuda()))
    checks.append(("Disk Space", check_disk_space()))

    # בדיקות אופציונליות
    check_data_folder()
    check_vectorstore()

    # סיכום
    print_section("📊 Summary")

    critical_ok = all([checks[0][1], checks[1][1], checks[3][1]])

    if critical_ok:
        print("✅ All critical requirements met!")
        print("\n🎉 You're ready to run:")
        print("   streamlit run app.py")

        if not checks[2][1]:  # CUDA
            print("\n⚠️  Note: Running without GPU will be slow")
    else:
        print("❌ Some requirements are missing!")
        print("\n📝 Install missing dependencies:")
        print("   pip install -r requirements.txt")

    print("\n" + "=" * 60)

if __name__ == "__main__":
    main()
