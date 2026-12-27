#!/usr/bin/python3 -I
"""Принимает только четыре файла игры от отдельного ключа GitHub Actions."""

import fcntl
import io
import os
import sys
import tarfile
import tempfile
from pathlib import Path

SITE = Path("/srv/yanabi53")
STAGING = Path("/srv/.yanabi53-upload")
FILES = ("game.css", "game.js", "three-license.txt", "index.html")
LIMIT = 8 * 1024 * 1024


def publish():
    if os.environ.get("SSH_ORIGINAL_COMMAND") != "publish":
        raise SystemExit("Разрешена только публикация игры")
    data = sys.stdin.buffer.read(LIMIT + 1)
    if len(data) > LIMIT:
        raise SystemExit("Превышен допустимый размер сборки")
    with tempfile.TemporaryDirectory(dir=STAGING) as directory:
        stage = Path(directory)
        with tarfile.open(fileobj=io.BytesIO(data), mode="r:") as archive:
            for member in archive:
                if (member.name not in FILES or not member.isfile() or member.sparse
                        or not 0 < member.size <= LIMIT):
                    raise SystemExit("Недопустимый файл сборки")
                target = stage / member.name
                with target.open("xb") as out:
                    out.write(archive.extractfile(member).read())
                target.chmod(0o644)
        if not all((stage / name).is_file() for name in FILES):
            raise SystemExit("Неполная сборка")
        # Подготовка проходит вне сайта. Стартовую страницу заменяем последней.
        with (STAGING / "publish.lock").open("a") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            for name in FILES:
                os.replace(stage / name, SITE / name)


if __name__ == "__main__":
    publish()
