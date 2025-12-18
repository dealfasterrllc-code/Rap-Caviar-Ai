FROM python:3.11-slim

# Install ffmpeg and dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libsndfile1 \
    build-essential \
    git \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt ./
RUN pip install --upgrade pip && pip install -r requirements.txt

COPY . /app

# Default command (API)
CMD ["uvicorn", "server.index:app", "--host", "0.0.0.0", "--port", "5000"]
