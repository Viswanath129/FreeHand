#!/bin/sh
# Build on each target OS/architecture. Never copy a developer's home, settings or credentials into the bundle.
set -eu
root=${FREEHAND_ROOT:-"$(dirname "$0")/../.."}
cd "$root"
uv run --with pyinstaller pyinstaller --noconfirm --clean --onedir --name freehand \
  --distpath desktop/runtime --workpath desktop/.pyinstaller --specpath desktop/.pyinstaller \
  --collect-all freehand --collect-all anthropic --collect-all prompt_toolkit --collect-all rich \
  --hidden-import freehand.terminal_child --hidden-import freehand.__main__ desktop/bundle_entry.py
FREEHAND_HOME="$(mktemp -d)" desktop/runtime/freehand/freehand --version
tr -d '\r' < desktop/wsl-start.sh > desktop/runtime/wsl-start.sh
