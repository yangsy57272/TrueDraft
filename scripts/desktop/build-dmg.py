"""Create a branded macOS drag-to-Applications disk image from a signed app."""
import argparse
from pathlib import Path

import dmgbuild


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("app", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    app = args.app.resolve()
    if app.suffix != ".app" or not (app / "Contents/Info.plist").is_file():
        parser.error("app must be a macOS application bundle")

    background = Path(__file__).with_name("installer-background.png")
    dmgbuild.build_dmg(
        str(args.output.resolve()),
        app.stem,
        settings={
            "format": "UDZO",
            "files": [str(app)],
            "symlinks": {"Applications": "/Applications"},
            "background": str(background),
            "badge_icon": str(app / "Contents/Resources/product-icon.icns"),
            "window_rect": ((120, 120), (800, 500)),
            "icon_locations": {app.name: (202, 296), "Applications": (598, 296)},
            "icon_size": 112,
            "text_size": 14,
            "default_view": "icon-view",
        },
    )


if __name__ == "__main__":
    main()
