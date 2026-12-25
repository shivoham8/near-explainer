"""Audit the source inventory and build a reproducible, single-folder skill ZIP."""
import argparse
import base64
import binascii
import html
import os
from pathlib import Path
import re
import stat
import struct
from urllib.parse import unquote
from xml.etree import ElementTree
import zipfile

ROOT = Path(__file__).resolve().parents[1]
INVENTORY = ROOT / "tools" / "public-files.txt"
DEVELOPMENT = {".gitattributes", ".gitignore", ".github/workflows/verify.yml",
               "tools/public-files.txt", "tools/package.py"}
BLOCKED = tuple(s.strip().casefold() for s in os.getenv("NEAR_BLOCKED_TERMS", "").split(",") if s.strip())
ROOT_NAMES = ("users", "home", "private", "tmp", "var", "root", "mnt", "volumes",
              "applications", "opt", "library", "workspace", "sandbox", "system")
LOCAL = re.compile(r"(?:^|[~\s=<>('\"\x60])(?:[a-z]:[/\\]|~[/\\]|(?:file|sandbox):|[/\\](?:"
                   + "|".join(ROOT_NAMES) + r")(?:[/\\]|\b))", re.I | re.M)
SENSITIVE = re.compile(r"-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----|(?:github_pat_|gh[pousr]_|sk-)[A-Za-z0-9_-]{18,}"
                       r"|AKIA[A-Z0-9]{16}|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|https?://[^/\s]+@"
                       r"|(?:api[_-]?key|password|token|secret)\s*[:=]\s*['\"][^\s'\"]{8,}", re.I)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def scan(value, name):
    # Never print a matching string or the private term list.
    value = html.unescape(unquote(value)).casefold()
    require(not any(s in value for s in BLOCKED), "Blocked term in " + name)
    require(not LOCAL.search(value), "Local path in " + name)
    require(not SENSITIVE.search(value), "Sensitive value in " + name)


def check_png(data, name):
    require(data.startswith(b"\x89PNG\r\n\x1a\n"), "Bad image in " + name)
    pos = 8
    tags = []
    while pos < len(data):
        length = struct.unpack_from(">I", data, pos)[0]
        tag = data[pos+4:pos+8]
        end = pos + 8 + length
        require(tag in (b"IHDR", b"sRGB", b"IDAT", b"IEND"), "Unexpected image metadata in " + name)
        require(end+4 <= len(data) and binascii.crc32(data[pos+4:end]) == struct.unpack_from(">I",data,end)[0],
                "Bad image checksum in " + name)
        require(tag != b"IEND" or (length == 0 and end+4 == len(data)), "Trailing image data in " + name)
        require(tag != b"sRGB" or length == 1, "Invalid color profile in " + name)
        tags.append(tag)
        pos = end+4
    require(tags and tags[0] == b"IHDR" and tags[-1] == b"IEND" and b"IDAT" in tags, "Incomplete image in " + name)


def audit(name, data):
    scan(name, "filename")
    if name.endswith(".png"):
        check_png(data, name)
        return
    text = data.decode("utf-8")
    if name.endswith(".svg"):
        require("<!" not in text and "<?" not in text, "Unexpected declaration in " + name)
        for element in ElementTree.fromstring(text).iter():
            tag = element.tag.rsplit("}", 1)[-1]
            require(tag in {"svg", "path", "g", "title", "image", "ellipse"}, "Unexpected SVG element in " + name)
            for key, value in element.attrib.items():
                key = key.rsplit("}", 1)[-1].lower()
                require(not key.startswith("on") and key != "style" and "url(" not in value.lower(), "Active SVG in " + name)
                if key == "href":
                    prefix = "data:image/png;base64,"
                    require(tag == "image" and value.startswith(prefix), "External resource in " + name)
                    check_png(base64.b64decode(value[len(prefix):], validate=True), name)
        text = re.sub(r'data:image/png;base64,[A-Za-z0-9+/=]+', '', text)
    if name == "README.md":
        # Only these three literal installation examples may use a home shorthand.
        for agent in ("claude", "agents", "gemini"):
            example = "`~" + f"/.{agent}/skills/near-explainer/`"
            text = text.replace(example, "`personal skill folder`")
    scan(text, name)


def read_source():
    found = {}
    for folder, subdirs, files in os.walk(ROOT):
        here = Path(folder)
        if here == ROOT and ".git" in subdirs:
            subdirs.remove(".git")
        for entry in subdirs + files:
            require(not (here / entry).is_symlink(), "Unexpected symbolic link")
        for entry in files:
            item = here / entry
            name = item.relative_to(ROOT).as_posix()
            if name == ".git":
                continue
            require(item.is_file() and not any(c.isspace() for c in name), "Invalid source entry")
            found[name] = item
    listed = INVENTORY.read_text(encoding="utf-8").splitlines()
    require(sorted(found) == listed, "Inventory mismatch. Review unexpected or missing files.")
    require(len({n.casefold() for n in listed}) == len(listed), "Ambiguous paths")
    contents = {}
    for name in listed:
        data = found[name].read_bytes()
        audit(name, data)
        contents[name] = data
    return contents


def build(contents, target):
    target = target.resolve()
    require(not target.is_relative_to(ROOT), "Choose a new destination outside this source tree")
    entries = {"near-explainer/" + n: data for n, data in contents.items() if n not in DEVELOPMENT}
    with zipfile.ZipFile(target, "x") as archive:
        for name, data in entries.items():
            item = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            item.create_system = 3
            item.external_attr = (stat.S_IFREG | 0o644) << 16
            method = zipfile.ZIP_STORED if name.endswith('.png') else zipfile.ZIP_DEFLATED
            archive.writestr(item, data, compress_type=method, compresslevel=9)
    with zipfile.ZipFile(target) as archive:
        require(archive.namelist() == list(entries) and not archive.comment, "Unexpected ZIP entries")
        for item in archive.infolist():
            require(not item.extra and not item.comment and archive.read(item) == entries[item.filename],
                    "ZIP content mismatch")
    print(f"Verified {len(entries)} install files")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--output", type=Path)
    args = parser.parse_args()
    source = read_source()
    print(f"Checked {len(source)} source files")
    if args.output:
        build(source, args.output)
