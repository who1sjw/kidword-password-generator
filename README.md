# KidWord Password Generator

A cross-platform desktop application (Electron + Vite + React + TypeScript) that generates memorable, cryptographically random passphrases from 350+ simple, everyday English words that kids know.

Example output: **`D0g-snow-fly-the-playground`**
<img width="1578" height="1948" alt="image" src="https://github.com/user-attachments/assets/0cf62265-98c3-442e-83d4-da3c44e329bd" />

---

## Download & Install

Download the latest release packages from the [GitHub Releases](https://github.com/who1sjw/kidword-password-generator/releases/latest) page:

### macOS (Apple Silicon `arm64`)
- **DMG Installer (`KidWord Password Generator-1.0.0-arm64.dmg`)**:
  1. Double-click the `.dmg` file to mount it.
  2. Drag **KidWord Password Generator.app** into the **Applications** folder.
  3. Launch it from **Applications** or Spotlight.
- **ZIP Portable (`KidWord Password Generator-1.0.0-arm64-mac.zip`)**:
  - Unzip and open **KidWord Password Generator.app** directly.

> **macOS First-Launch Note**: Because this build is not notarized with an Apple Developer certificate, macOS Gatekeeper may show an "unidentified developer" warning on first launch. Right-click (or Control-click) the app icon, select **Open**, and confirm **Open**.

### Windows (`x64`)
- **Portable ZIP (`KidWord Password Generator-1.0.0-win-x64.zip`)**:
  1. Extract the `.zip` archive to any folder.
  2. Double-click **`KidWord Password Generator.exe`** to run.

> **Windows First-Launch Note**: If Windows SmartScreen prompts you, click **More info** and then **Run anyway**.

---

## How to Use

1. **Generate a Password**:
   - A new passphrase is generated automatically on launch.
   - Click **Generate New** or press **`R`** on your keyboard anytime to generate another one.
   - Click **Copy Password** to copy it directly to your clipboard.
2. **Choose a Complexity Preset**:
   - **Simple**: 3 lowercase words (e.g., `cat-moon-jump`)
   - **Standard**: 4 words, first word capitalized, 1 number swap
   - **Strong**: 5 words, first word capitalized, 1 number swap (default)
3. **Adjust Word Count**:
   - Use the slider or **`-` / `+`** buttons to choose between **2 and 8 words**, joined with `-`.
4. **Customize Letter Case**:
   - Toggle **Include Uppercase Letters** on or off.
   - When enabled, pick from four styles:
     - **First Word** (`Dog-snow-fly`)
     - **Title Case** (`Dog-Snow-Fly`)
     - **Random Word** (`dog-Snow-fly`)
     - **ALL CAPS** (`DOG-SNOW-FLY`)
5. **Single Number Substitution**:
   - Toggle **Include Number (Single Letter Swap)** to replace **exactly one** matching letter across the entire password:

   | Letter | Digit |
   | :---: | :---: |
   | `o` | `0` |
   | `l` / `i` | `1` |
   | `z` | `2` |
   | `e` | `3` |
   | `a` | `4` |
   | `s` | `5` |
   | `t` | `7` |
   | `b` | `8` |
   | `g` | `9` |

   - The replaced digit is highlighted in the preview along with a hint showing which letter was swapped.
6. **Session History & Theme**:
   - Previously generated passwords appear in **Recent Passwords (Session Only)** in memory (never saved to disk) for quick copying.
   - Use the top-right Sun/Moon button to switch between Light and Dark themes.

---

## Security & Privacy

- **100% Offline & Local**: All passwords are generated locally on your device; nothing is sent over the network or written to disk.
- **Cryptographically Secure Randomness**: Uses the Web Crypto API (`crypto.getRandomValues`) with rejection sampling to avoid modulo bias.

---

## Development & Building from Source

### Prerequisites
- Node.js 20+ and npm

### Install Dependencies
```bash
npm install
```

### Run Desktop App Locally
```bash
# Development mode (Vite HMR + Electron)
npm run electron:dev

# Production preview in Electron
npm run electron:start

# Browser-only preview
npm run dev
```

### Run Unit Tests
```bash
npm test
```

### Package Installers
```bash
# macOS (.dmg & .zip)
npm run dist:mac

# Windows (.exe NSIS installer & portable — run on Windows or macOS with Rosetta 2)
npm run dist:win

# Linux (.AppImage & .deb)
npm run dist:linux
```

Packaged outputs are written to the `release/` directory.
