"""Inspect ament package prefixes and installed interface text without loading ROS or running hooks."""
import argparse
import os
from pathlib import Path
import sys
import xml.etree.ElementTree as ET


def manifests(source):
    for current, dirs, files in os.walk(source, onerror=raise_error):
        if {"COLCON_IGNORE", "AMENT_IGNORE", "CATKIN_IGNORE"}.intersection(files):
            dirs.clear()
        elif "package.xml" in files:
            dirs.clear()
            yield Path(current) / "package.xml"
        else:
            dirs[:] = sorted(d for d in dirs if not d.startswith("."))


def raise_error(error):
    raise error


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workspace", type=Path)
    parser.add_argument("--install", type=Path, help="custom install base")
    parser.add_argument("--source", action="append", type=Path, help="source root (repeatable)")
    parser.add_argument("--package", action="append", help="package name (repeatable)")
    args = parser.parse_args()
    root = args.workspace.resolve()
    base = (root / (args.install or "install")).resolve()
    prefixes = [Path(p).resolve() for p in os.getenv("AMENT_PREFIX_PATH", "").split(os.pathsep) if p]
    packages = {}
    sources = args.source or ["." if (root / "package.xml").is_file() else "src"]
    selected = set(args.package or [])
    for manifest in sorted({m for source in sources for m in manifests((root / source).resolve())}):
        folder = manifest.parent
        name = (ET.parse(manifest).findtext("name") or "").strip()
        if selected and name not in selected:
            continue
        if not name or name in packages or Path(name).name != name or name == "..":
            parser.error(f"invalid or duplicate package name in {manifest}")
        packages[name] = folder
    if selected - packages.keys():
        parser.error(f"unknown packages: {sorted(selected - packages.keys())}")
    if not packages or not prefixes:
        parser.error("need discoverable package.xml and an active AMENT_PREFIX_PATH")
    failed = False
    print("workspace", root, "ROS_DOMAIN_ID", os.getenv("ROS_DOMAIN_ID", "(unset)"))
    for name, folder in packages.items():
        marker = Path("share/ament_index/resource_index/packages") / name
        hits = list(dict.fromkeys(p for p in prefixes if (p / marker).is_file()))
        local = bool(hits and hits[0] in (base, (base / name).resolve()))
        print(name, "LOCAL" if local else "FOREIGN" if hits else "MISSING", *hits)
        failed |= not local
        if not hits:
            continue
        share = hits[0] / "share" / name
        for kind in ("msg", "srv", "action"):
            for src in sorted((folder / kind).glob(f"*.{kind}")):
                installed = share / kind / src.name
                if not installed.is_file() or src.read_bytes() != installed.read_bytes():
                    print("  CHECK", src, "vs", installed)
                    failed = True
    return int(failed)


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ET.ParseError, RuntimeError) as error:
        print(error, file=sys.stderr)
        sys.exit(2)
