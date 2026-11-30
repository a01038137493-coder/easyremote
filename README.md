# EasyRemote (이지원격)

EasyRemote is a customized build of [RustDesk](https://github.com/rustdesk/rustdesk) 1.5.3,
an open-source remote desktop application. It is used for remote support of our own customers.

This project is not affiliated with or endorsed by the RustDesk project.
RustDesk's original README is kept as [README-RUSTDESK.md](README-RUSTDESK.md).

## Changes from RustDesk 1.5.3

Modified on 2026-12-01, based on upstream commit `95cca3f` (tag `1.5.3`).

- Branding: application icons and the Windows version-info strings
  (`res/`, `flutter/assets/icon.*`, `flutter/windows/runner/`).
- The public key that verifies the custom-client configuration file (`custom.txt`)
  is replaced with our own (`src/common.rs`). The application name and server address
  are supplied through that file at build time.
- CI: a single Windows x64 workflow, `.github/workflows/easyremote-windows.yml`,
  generated from the upstream `flutter-build.yml`. Upstream workflows that run on
  push, tag or schedule are removed.

Everything else is unmodified RustDesk source code.

## License

AGPL-3.0, the same as RustDesk. See [LICENCE](LICENCE).
