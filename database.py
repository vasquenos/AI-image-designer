from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base

# Veritabanı dosyamızın adı ve konumu (Proje klasöründe ai_database.db adında bir dosya oluşacak)
SQLALCHEMY_DATABASE_URL = "sqlite:///./ai_database.db"

# SQLite ile FastAPI'nin aynı anda sorunsuz çalışması için gerekli motor ayarı
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# Her işlemde veritabanıyla konuşacak olan 'Oturum' (Session) yapısı
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Tablolarımızı bu Base sınıfından türeteceğiz
Base = declarative_base()