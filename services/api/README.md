# NÓDICA API starter

FastAPI foundation with health check only. There is **no model execution, RAG, authentication or code review yet**.

```bash
python -m pip install -e ".[dev]"
uvicorn app.main:app --reload
python -m pytest
```

`GET /api/v1/health` returns JSON and is intentionally public. All future endpoints must implement authorization, tenant isolation and input validation before handling enterprise data.
