"""Give every test run its own database file, so running the tests
never changes the real data."""

import os
import tempfile
from pathlib import Path

_tmp = tempfile.mkdtemp(prefix="take-ownership-tests-")
os.environ["TAKE_OWNERSHIP_DB"] = str(Path(_tmp) / "test.db")
