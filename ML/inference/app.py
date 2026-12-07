"""OutfitMuse - MobileNetV3 Large inference + REST API.

Run:  uvicorn app:app --host 0.0.0.0 --port 8000
Test: curl -F "file=@shirt.jpg" http://localhost:8000/predict
"""
import io
from pathlib import Path

import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms

CKPT = Path(__file__).with_name("best_mobilenetv3_large.pth")  # Drive theke download kore ekhane rakho
DEVICE = torch.device("cpu")  # 16MB model, CPU-te-i fast

# Training-er eval_transform hubohu same hote hobe
TF = transforms.Compose([
    transforms.Resize((256, 256)),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])


def load_model():
    ckpt = torch.load(CKPT, map_location=DEVICE, weights_only=False)
    classes = ckpt["classes"]
    m = models.mobilenet_v3_large(weights=None)
    m.classifier[3] = nn.Linear(m.classifier[3].in_features, len(classes))
    m.load_state_dict(ckpt["model_state_dict"])
    return m.to(DEVICE).eval(), classes


model, classes = load_model()


@torch.inference_mode()
def predict(img: Image.Image, top_k: int = 3):
    x = TF(img.convert("RGB")).unsqueeze(0).to(DEVICE)
    probs = torch.softmax(model(x), dim=1)[0]
    p, i = probs.topk(top_k)
    return [{"class": classes[j], "confidence": round(float(v), 4)} for v, j in zip(p, i)]


# ---------- API ----------
from fastapi import FastAPI, File, HTTPException, UploadFile  # noqa: E402

app = FastAPI(title="OutfitMuse Classifier")


@app.get("/health")
def health():
    return {"status": "ok", "classes": len(classes)}


@app.post("/predict")
async def predict_endpoint(file: UploadFile = File(...)):
    try:
        img = Image.open(io.BytesIO(await file.read()))
    except Exception:
        raise HTTPException(400, "Invalid image")
    return {"predictions": predict(img)}
