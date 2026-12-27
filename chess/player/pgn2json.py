"""PGN -> JSON of legal positions. usage: pgn2json.py game.pgn out.json (needs python-chess)"""
import sys, json, chess, chess.pgn
g = chess.pgn.read_game(open(sys.argv[1], encoding='utf-8')); assert g and not g.errors
b = g.board(); out = []
for m in g.mainline_moves():
    san, cap = b.san(m), b.is_capture(m); b.push(m)
    out.append(dict(san=san, uci=m.uci(), fen=b.fen(), capture=cap, check=b.is_check()))
json.dump(dict(headers=dict(g.headers), start=g.board().fen(), plies=out), open(sys.argv[2], 'w'))
