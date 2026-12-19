"""Turns the files in data/ into data.js, which the site loads. Run: python3 tools/build.py"""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
d = root / "data"
read = lambda n: (d / n).read_text().rstrip("\n")
colleges = read("colleges.txt").split("|")
keys = [k.split(",") for k in read("statkeys.txt").split("|")]
games = json.loads(read("games.json"))
teams = {s[0] for g in games["games"] for s in (g["a"], g["b"])}
# 247Sports files these three under the high school they attended, but they are now in junior college.
JUCO = {"sterlin-brooks-46141161", "israel-olotu-judah-46143929", "freddie-dubose-46129462"}
OFF, DEF = {"QB", "RB", "WR", "TE", "OT", "IOL"}, {"Edge", "DL", "LB", "CB", "S"}
num = lambda s: None if s in ("", "N/A") else float(s)

def ranks(s):
    r = [x for x in s.replace("N/A", "-").split("/") if x]
    r = [None if x == "-" else int(x) for x in r]
    r = [None] * (3 - len(r)) + r
    return r[-3:]

players = []
for line in read("players.txt").split("\n"):
    f = line.split("|")
    if f[0] in JUCO: continue
    assert f[3] in teams, f[3]
    pos = f[4]
    stats = []
    if f[18]:
        ks = keys[int(f[17])]
        for season in f[18].split(";"):
            y, v = season.split(":")
            v = v.split(","); assert len(v) == len(ks), f[2]
            stats.append({"y": 2000 + int(y), "s": [[k, x] for k, x in zip(ks, v) if x]})
    m = f[15].split("/")
    players.append(dict(id=f[0], cls=2000 + int(f[1]), name=f[2], team=f[3], pos=pos,
        side="offense" if pos in OFF else "defense" if pos in DEF else "both" if pos == "ATH" else "special",
        ht=f[5], wt=int(f[6]), r=num(f[7]), st=int(f[8]), c=num(f[9]), cst=int(f[10]),
        rk=ranks(f[11]), crk=ranks(f[12]), status=f[13] or None,
        college=colleges[int(f[14])] if f[14] else None,
        date=f"{m[2]}-{int(m[0]):02}-{int(m[1]):02}" if len(m) == 3 else None,
        offers=sorted({colleges[int(i)] for i in f[16].split(",") if i}), stats=stats))
out = {"asOf": games["asOf"], "games": games["games"], "players": players}
(root / "data.js").write_text("window.DATA=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
c = [p for p in players if p["status"]]
print(len(players), "players,", len(c), "committed,", len(players) - len(c), "uncommitted")
