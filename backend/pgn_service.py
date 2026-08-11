import io

import chess
import chess.pgn


def _board_from_headers(headers):
    board = chess.Board()
    fen = headers.get("FEN")
    if fen:
        board.set_fen(fen)
    return board


def parse_pgn(text: str) -> list[dict]:
    """Parse a PGN string into a list of game dicts.

    Each move entry describes the position *before* the move is played:
    fen/turn/legal are the state the player faces when asked to guess.
    """
    games = []
    stream = io.StringIO(text)
    while True:
        game = chess.pgn.read_game(stream)
        if game is None:
            break
        board = _board_from_headers(game.headers)
        moves = []
        node = game
        while node.variations:
            child = node.variation(0)
            move = child.move
            if move is None:
                node = child
                continue
            moves.append(
                {
                    "san": board.san(move),
                    "uci": move.uci(),
                    "fen": board.fen(),
                    "turn": "w" if board.turn == chess.WHITE else "b",
                    "legal": [m.uci() for m in board.legal_moves],
                }
            )
            board.push(move)
            node = child
        games.append(
            {
                "white": game.headers.get("White", "?"),
                "black": game.headers.get("Black", "?"),
                "result": game.headers.get("Result", "*"),
                "event": game.headers.get("Event", "?"),
                "site": game.headers.get("Site", "?"),
                "date": game.headers.get("Date", "?"),
                "eco": game.headers.get("ECO", "?"),
                "opening": game.headers.get("Opening", "?"),
                "moves": moves,
            }
        )
    return games


def fen_after(fen: str, uci: str) -> str:
    """Apply a UCI move to a FEN and return the resulting FEN."""
    board = chess.Board(fen)
    move = chess.Move.from_uci(uci)
    if move not in board.legal_moves:
        raise ValueError(f"illegal move {uci}")
    board.push(move)
    return board.fen()


def san_for(fen: str, uci: str) -> str:
    """Standard algebraic notation of a UCI move in a given position."""
    board = chess.Board(fen)
    move = chess.Move.from_uci(uci)
    if move not in board.legal_moves:
        raise ValueError(f"illegal move {uci}")
    return board.san(move)