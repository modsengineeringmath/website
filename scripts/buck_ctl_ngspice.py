# Independent check of the closed-loop buck engine (assets/buck-ctl-core.js) with ngspice.
# Exports the netlists of the lesson example (three control methods, load step and line step), runs them in ngspice and stores the
# cycle averages of the output voltage in scripts/buck_ctl_ngspice.json, which scripts/test-buck-ctl.mjs and scripts/buck_ctl_figs.mjs read.
# Needs ngspice (apt install ngspice) and numpy. Run only when the engine or the example changes:  python3 scripts/buck_ctl_ngspice.py
import json, os, re, shutil, subprocess, sys, tempfile
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TS, T0, T1 = 20e-6, 1.8e-3, 7e-3
EXPORT = """
const B = require(process.argv[2]), out = {};
for (const m of ["vmc", "pcmc", "acmc"]) {
  const c = B.design({}, m, { round: true });
  out[m + "_load"] = B.netlist({ R: 10 }, m, c, { what: "load", R2: 2.5 });
  out[m + "_line"] = B.netlist({}, m, c, { what: "line", Vin2: 15 });
}
console.log(JSON.stringify(out));
"""


def run(cir, tmp):
    raw = os.path.join(tmp, "out.raw")
    ctl = f".control\nset filetype=binary\nrun\nwrite {raw} v(out) i(vil)\nquit\n.endc\n.end\n"
    path = os.path.join(tmp, "in.cir")
    open(path, "w").write(cir.replace(".end\n", ctl))
    subprocess.run(["ngspice", "-b", path], capture_output=True, text=True, timeout=600, check=False)
    head, _, data = open(raw, "rb").read().partition(b"Binary:\n")
    head = head.decode()
    nv, n = int(re.search(r"No. Variables: (\d+)", head).group(1)), int(re.search(r"No. Points: (\d+)", head).group(1))
    a = np.frombuffer(data[: nv * n * 8]).reshape(n, nv)
    return a[:, 0], a[:, 1], a[:, 2]


def cycles(t, y):  # average over every switching period
    edges = np.arange(round(T0 / TS), round(T1 / TS) + 1) * TS
    area = np.concatenate([[0], np.cumsum((y[1:] + y[:-1]) / 2 * np.diff(t))])
    return np.diff(np.interp(edges, t, area)) / TS


def main():
    if not shutil.which("ngspice"):
        sys.exit("ngspice is not installed")
    with tempfile.TemporaryDirectory() as tmp:
        core = os.path.join(tmp, "core.cjs")
        shutil.copy(os.path.join(ROOT, "assets/buck-ctl-core.js"), core)
        js = os.path.join(tmp, "export.cjs")
        open(js, "w").write(EXPORT)
        nets = json.loads(subprocess.run(["node", js, core], capture_output=True, text=True, check=True).stdout)
        ver = re.search(r"ngspice-(\S+)", subprocess.run(["ngspice", "--version"], capture_output=True, text=True).stdout)
        res = {"simulator": "ngspice " + (ver.group(1) if ver else "?"), "Ts": TS, "t0": T0, "step": 2e-3, "back": 4.5e-3, "vo": {}, "vmin": {}, "vmax": {}}
        for k, cir in nets.items():
            t, vo, _ = run(cir, tmp)
            res["vo"][k] = [round(float(v), 5) for v in cycles(t, vo)]
            w = t >= 2e-3
            res["vmin"][k], res["vmax"][k] = round(float(vo[w].min()), 4), round(float(vo[w].max()), 4)
            print(k, len(t), "points, vmin", res["vmin"][k], "vmax", res["vmax"][k])
    json.dump(res, open(os.path.join(ROOT, "scripts/buck_ctl_ngspice.json"), "w"), separators=(",", ":"))


if __name__ == "__main__":
    main()
