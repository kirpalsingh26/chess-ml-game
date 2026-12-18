# CHECKMATE AI Setup

## Python backend

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn ai_engine.server:app --host 127.0.0.1 --port 8001
```

## Next.js frontend

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Set `PYTHON_AI_URL=http://127.0.0.1:8001` if not already configured.

## Notebook

Open `fastai_chess_model.ipynb` in Jupyter and run all cells. It exports `chess_fastai_model.pkl` and requires the dataset directories to remain relative to the workspace root.

## Testing

```bash
.venv/bin/python -m pytest ai_engine/tests -q
npm run build
```

## Security

FastAI learner export files use Python pickle. Load `chess_fastai_model.pkl` only from a trusted, code-reviewed source.
