from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

import pgn_service

app = FastAPI(title="Guess the Move")

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"


@app.middleware("http")
async def isolation_headers(request: Request, call_next):
    """Stockfish WASM uses SharedArrayBuffer, which requires cross-origin isolation."""
    response = await call_next(request)
    response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
    response.headers["Cross-Origin-Embedder-Policy"] = "require-corp"
    return response


class PgnIn(BaseModel):
    pgn: str


@app.post("/api/games")
def api_games(body: PgnIn):
    try:
        games = pgn_service.parse_pgn(body.pgn)
    except Exception as e:  # noqa: BLE001
        return JSONResponse(status_code=400, content={"error": str(e)})
    return {"count": len(games), "games": games}


class MoveReq(BaseModel):
    fen: str
    uci: str


@app.post("/api/fen-after")
def api_fen_after(body: MoveReq):
    try:
        fen = pgn_service.fen_after(body.fen, body.uci)
    except ValueError as e:
        return JSONResponse(status_code=400, content={"error": str(e)})
    except Exception as e:  # noqa: BLE001
        return JSONResponse(status_code=400, content={"error": str(e)})
    return {"fen": fen}


@app.post("/api/san")
def api_san(body: MoveReq):
    try:
        san = pgn_service.san_for(body.fen, body.uci)
    except ValueError as e:
        return JSONResponse(status_code=400, content={"error": str(e)})
    except Exception as e:  # noqa: BLE001
        return JSONResponse(status_code=400, content={"error": str(e)})
    return {"san": san}


app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="static")