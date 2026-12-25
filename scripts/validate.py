"""Validate the skill manifest, metadata and local reference links."""
from pathlib import Path
import re
import yaml

root = Path(__file__).resolve().parents[1]
names = (root / "scripts/skills.txt").read_text(encoding="utf-8").splitlines()
if not names or sorted(names) != sorted(p.parent.name for p in root.glob("*/SKILL.md")):
    raise SystemExit("Manifest mismatch")
for name in names:
    if not re.fullmatch("[a-z0-9-]+", name):
        raise SystemExit(f"Invalid name {name}")
    folder = root / name
    doc = (folder / "SKILL.md").read_text(encoding="utf-8")
    start, fields, body = doc.split("---\n", 2)
    meta = yaml.safe_load(fields)
    if start or meta["name"] != name or not meta["description"].strip() or not body.strip():
        raise SystemExit(f"Invalid metadata in {name}")
    ui = yaml.safe_load((folder / "agents/openai.yaml").read_text(encoding="utf-8"))
    if "$" + name not in ui["interface"]["default_prompt"]:
        raise SystemExit(f"Wrong prompt in {name}")
    for link in re.findall(r"\]\((references/[^)]+)\)", body):
        if not (folder / link).is_file():
            raise SystemExit(f"Missing {name}/{link}")
    print(f"OK {name}")
