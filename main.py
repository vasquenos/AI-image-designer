from fastapi import FastAPI, Depends, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
import os
import uuid

# Kendi yazdığımız dosyaları içeri çağırıyoruz
import models
from database import engine, SessionLocal

# 1. VERİTABANI VE TABLOLARI OLUŞTURMA
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Image Designer Stüdyosu")

# --- CORS İZİNLERİ (React ile sorunsuz iletişim) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. GÖRSEL DEPOLAMA VE DIŞA AÇMA
IMAGE_DIR = "static/images"
os.makedirs(IMAGE_DIR, exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")


# 3. VERİTABANI BAĞLANTI KÖPRÜSÜ
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# --- YAPAY ZEKA MOTORU (Yerel Görsel Üretim - İSTEK ÜZERİNE YÜKLENİR) ---
# Not: Ağır diffusers modeli sunucu açılırken değil, /api/generate çağrıldığında
# yüklenir. Böylece API sunucusu saniyeler içinde ayağa kalkar.
_pipeline = None
_pipeline_error = None


def get_pipeline():
    """İlk istekte modeli yükler ve sonraki isteklerde hazır olarak kullanır."""
    global _pipeline, _pipeline_error
    if _pipeline is not None:
        return _pipeline
    if _pipeline_error is not None:
        raise RuntimeError(_pipeline_error)

    try:
        import torch
        from diffusers import StableDiffusionPipeline, LCMScheduler

        device_type = "cuda" if torch.cuda.is_available() else "cpu"

        print("Yapay Zeka Motoru Hazırlanıyor... (OrangeMix v2 + LCM CPU Optimizasyonu)")

        model_id = "WarriorMama777/AbyssOrangeMix2"
        pipeline = StableDiffusionPipeline.from_pretrained(
            model_id,
            torch_dtype=torch.float32,
            low_cpu_mem_usage=True,
            use_safetensors=False,
        )
        pipeline = pipeline.to(device_type)

        # Hız için LCM LoRA giydirme (25-30 adımlık işi 4-6 adımda bitirir)
        print("-> Hız Canavarı (LCM LoRA) ekleniyor...")
        pipeline.load_lora_weights("latent-consistency/lcm-lora-sdv1-5")

        print("-> Zamanlayıcı (Scheduler) LCM olarak ayarlanıyor...")
        pipeline.scheduler = LCMScheduler.from_config(pipeline.scheduler.config)

        print(f"Yapay Zeka Motoru HAZIR! Cihaz: {device_type.upper()}")
        _pipeline = pipeline
        return pipeline
    except Exception as e:
        _pipeline_error = f"Model yüklenemedi. Detay: {str(e)}"
        print(f"Kritik Hata: {_pipeline_error}")
        raise RuntimeError(_pipeline_error)


# --- VERİ TRANSFER MODELLERİ (Pydantic) ---
class ChatCreate(BaseModel):
    title: str


class ImageGenerateRequest(BaseModel):
    prompt: str
    chat_id: int


# =================================================================
# API ROTALARI (ENDPOINTS)
# =================================================================

@app.get("/")
def read_root():
    return {"mesaj": "AI Image Designer Stüdyosu API'si Kusursuz Çalışıyor!"}


@app.post("/api/chats")
def create_chat(chat_data: ChatCreate, db: Session = Depends(get_db)):
    new_chat = models.Chat(title=chat_data.title)
    db.add(new_chat)
    db.commit()
    db.refresh(new_chat)
    return new_chat


@app.get("/api/chats")
def get_all_chats(db: Session = Depends(get_db)):
    chats = db.query(models.Chat).order_by(models.Chat.created_at.desc()).all()
    return chats


@app.get("/api/chats/{chat_id}/images")
def get_chat_images(chat_id: int, db: Session = Depends(get_db)):
    chat = db.query(models.Chat).filter(models.Chat.id == chat_id).first()
    if not chat:
        raise HTTPException(status_code=404, detail="Sohbet odası bulunamadı!")
    images = db.query(models.Image).filter(models.Image.chat_id == chat_id).all()
    return images


@app.get("/api/collection")
def get_entire_collection(db: Session = Depends(get_db)):
    images = db.query(models.Image).order_by(models.Image.created_at.desc()).all()
    return images


@app.post("/api/generate")
def generate_image_from_prompt(request: ImageGenerateRequest, db: Session = Depends(get_db)):
    chat = db.query(models.Chat).filter(models.Chat.id == request.chat_id).first()
    if not chat:
        raise HTTPException(status_code=404, detail="Görsel üretmek istediğiniz sohbet odası bulunamadı!")

    try:
        pipeline = get_pipeline()

        negative_prompt = "lowres, bad anatomy, bad hands, text, error, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality, normal quality, jpeg artifacts, signature, watermark, username, blurry"

        print(f"Üretim Başladı (LCM steps=6). Prompt: {request.prompt}")
        output = pipeline(
            prompt=request.prompt,
            negative_prompt=negative_prompt,
            num_inference_steps=6,
            guidance_scale=1.0,
        ).images[0]

        unique_filename = f"{uuid.uuid4()}.png"
        file_save_path = os.path.join(IMAGE_DIR, unique_filename)
        output.save(file_save_path)

        web_accessible_url = f"/static/images/{unique_filename}"

        new_image = models.Image(
            prompt=request.prompt,
            image_path=web_accessible_url,
            chat_id=request.chat_id
        )
        db.add(new_image)
        db.commit()
        db.refresh(new_image)

        return {
            "success": True,
            "image_id": new_image.id,
            "prompt": new_image.prompt,
            "image_url": new_image.image_path,
            "chat_id": new_image.chat_id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Görsel üretilirken hata verdi: {str(e)}")
