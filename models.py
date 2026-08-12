from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
import datetime
from database import Base

# 1. SOHBETLER TABLOSU
class Chat(Base):
    __tablename__ = "chats"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True) # Örn: "Siberpunk Kediler" veya ilk promptun kopyası
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Bir sohbetin birden fazla görseli olabilir (One-to-Many Bağlantısı)
    images = relationship("Image", back_populates="chat")

# 2. GÖRSELLER TABLOSU
class Image(Base):
    __tablename__ = "images"

    id = Column(Integer, primary_key=True, index=True)
    prompt = Column(String) # Kullanıcının ne yazdığı
    image_path = Column(String) # Resmin sunucudaki fiziksel konumu (Örn: static/images/resim1.png)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Hangi sohbete ait olduğunu belirten yabancı anahtar (Foreign Key)
    chat_id = Column(Integer, ForeignKey("chats.id"))
    
    # İlişkiyi çift taraflı bağlama
    chat = relationship("Chat", back_populates="images")