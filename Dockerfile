# Alternatif deployment Docker. Jalur produksi proyek ini adalah dua project Vercel
# (lihat DEPLOY.md); image ini belum diuji untuk produksi.
# Versi Python disamakan dengan .python-version dan versi training.
FROM python:3.13-slim

ENV PYTHONUNBUFFERED=1
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY src ./src
COPY api ./api
COPY models ./models

CMD uvicorn api.main:app --host 0.0.0.0 --port ${PORT:-7860}
