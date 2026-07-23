# 🎭 Playwright Testing Showcase

> A comprehensive, production-ready Playwright testing project with **230 automated tests** covering every major framework feature. Built around a real-world Todo application called **TaskFlow**.

![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-1.61+-2EAD33?logo=playwright&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-228%20passing-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## 📖 Table of Contents

- [What is This Project?](#-what-is-this-project)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Playwright Features Covered](#-playwright-features-covered)
- [Available Commands](#-available-commands)
- [Test Files Guide](#-test-files-guide)
- [Understanding the Test App](#-understanding-the-test-app)
- [Troubleshooting](#-troubleshooting)
- [Learning Resources](#-learning-resources)

---

## 🤔 What is This Project?

This project is a **complete, hands-on example** of how to use [Playwright](https://playwright.dev/) — the modern end-to-end testing framework — to automate testing of a web application.

It includes:

- ✅ A fully working **demo web app** (TaskFlow — a smart todo app)
- ✅ **230 automated tests** organized by feature
- ✅ **Every major Playwright feature** demonstrated with real tests
- ✅ **CI/CD pipeline** with GitHub Actions
- ✅ **Production-grade config** with multi-browser, retries, reporters

**Perfect for:**

- 🎓 Learning Playwright from scratch
- 📋 Using as a reference/template for your own projects
- 🏢 Demonstrating testing best practices to your team

---

## 🚀 Quick Start

### Prerequisites

Before you begin, make sure you have these installed:

| Tool | Version | How to check | How to install |
|------|---------|-------------|----------------|
| **Node.js** | ≥ 18 | `node --version` | [nodejs.org](https://nodejs.org/) |
| **npm** | ≥ 9 | `npm --version` | Comes with Node.js |
| **Git** | Any | `git --version` | [git-scm.com](https://git-scm.com/) |

> 💡 **For non-tech users:** Node.js is a program that runs JavaScript on your computer. npm is a package manager that installs libraries. Just go to [nodejs.org](https://nodejs.org/), download the LTS version, and install it.

### Step 1: Clone the Repository

```bash
git clone <your-repo-url>
cd playwright
```

### Step 2: Install Dependencies

```bash
npm install
```

This will automatically:
1. Install project dependencies (`@playwright/test`, `serve`)
2. Install Playwright browsers (Chromium, Firefox, WebKit)

> ⏱️ This may take 2-5 minutes on the first run.

### Step 3: Run the Tests

```bash
# Run all tests (Chromium only — fastest)
npm test

# Run tests in all browsers
npm run test:all
```

### Step 4: View the Report

After tests complete, a beautiful HTML report is generated:

```bash
npm run test:report
```

This opens an interactive dashboard in your browser showing all test results.

---

## 📁 Project Structure

```
playwright/
├── .github/
│   └── workflows/
│       └── playwright.yml          # CI/CD pipeline (GitHub Actions)
├── tests/
│   ├── pages/                      # Page Object Model classes
│   │   ├── login.page.ts           #   Login page interactions
│   │   ├── register.page.ts        #   Register page interactions
│   │   └── app.page.ts             #   Main app interactions
│   ├── reporters/
│   │   └── custom-reporter.ts      # Custom test reporter
│   ├── helpers.ts                  # Custom fixtures (shared setup)
│   │
│   │── login.spec.ts               # 🔐 Login tests
│   │── register.spec.ts            # 📝 Registration tests
│   │── todo-crud.spec.ts           # ✅ Todo CRUD operations
│   │── search-filter.spec.ts       # 🔍 Search & filter tests
│   │── features.spec.ts            # 🧩 Navigation, theme, table, forms
│   │── visual-regression.spec.ts   # 📸 Screenshot comparison
│   │── network-mocking.spec.ts     # 🌐 Network interception
│   │── file-handling.spec.ts       # 📁 File upload/download
│   │── clock-mocking.spec.ts       # ⏰ Timer/clock tests
│   │── geolocation.spec.ts         # 📍 GPS emulation
│   │── iframe.spec.ts              # 🖼️ Iframe interactions
│   │── emulation.spec.ts           # 📱 Device/locale emulation
│   │── keyboard-shortcuts.spec.ts  # ⌨️ Keyboard tests
│   │── web-first-locators.spec.ts  # 🎯 Modern locator strategies
│   │── advanced-features.spec.ts   # 🧪 Parameterized, soft asserts
│   │── advanced-browser.spec.ts    # 🔀 Dialogs, contexts, HAR
│   │── remaining-features.spec.ts  # 🛠️ API, polling, snapshots
│   │── final-features.spec.ts      # ♿ A11y, media, popups, mouse
│   │── auth.setup.ts               # 🔑 Auth state persistence
│   └── auth-reuse.spec.ts          # ♻️ Auth state reuse
│
├── website/                        # The demo web application
│   ├── index.html                  #   Main HTML (SPA)
│   ├── styles.css                  #   Styles with dark/light theme
│   ├── app.js                      #   Application logic
│   └── help.html                   #   Help page (loaded in iframe)
│
├── playwright.config.ts            # Playwright configuration
├── package.json                    # Project config & scripts
└── .gitignore                      # Git ignore rules
```

---

## 🎭 Playwright Features Covered

This project demonstrates **40+ Playwright features** with working tests:

### 🏗️ Architecture & Setup

| Feature | Where | What it does |
|---------|-------|-------------|
| Page Object Model (POM) | `tests/pages/` | Reusable page interaction classes |
| Custom Fixtures | `tests/helpers.ts` | Shared test setup with `test.extend()` |
| Multi-Browser Config | `playwright.config.ts` | Chromium, Firefox, WebKit, Mobile |
| Project Dependencies | `playwright.config.ts` | `setup` → `chromium-auth` chain |
| Custom Reporter | `tests/reporters/` | Custom output formatting |
| GitHub Actions CI | `.github/workflows/` | Parallel sharding (4 shards) |

### 🎯 Locators & Assertions

| Feature | Test File | Example |
|---------|-----------|---------|
| `getByRole()` | `web-first-locators.spec.ts` | Find buttons by role |
| `getByLabel()` | `web-first-locators.spec.ts` | Find inputs by label |
| `getByText()` | `web-first-locators.spec.ts` | Find by text content |
| `getByPlaceholder()` | `web-first-locators.spec.ts` | Find by placeholder |
| `getByTestId()` | `web-first-locators.spec.ts` | Find by data-testid |
| `locator.filter()` | `remaining-features.spec.ts` | Narrow down results |
| `locator.or()` / `.and()` | `remaining-features.spec.ts` | Logical combination |
| `locator.nth/first/last()` | `remaining-features.spec.ts` | Positional selection |
| Locator Chaining | `web-first-locators.spec.ts` | Scoped locators |
| `expect.soft()` | `advanced-features.spec.ts` | Non-blocking assertions |
| `toPass()` | `remaining-features.spec.ts` | Retry-based assertions |
| `expect.poll()` | `remaining-features.spec.ts` | Polling assertions |
| `toHaveScreenshot()` | `visual-regression.spec.ts` | Visual comparison |
| `toMatchSnapshot()` | `remaining-features.spec.ts` | Text/JSON snapshots |
| `toHaveAccessibleName()` | `final-features.spec.ts` | Accessibility checks |

### 🌐 Browser Capabilities

| Feature | Test File | Example |
|---------|-----------|---------|
| `page.route()` | `network-mocking.spec.ts` | Mock API responses |
| `route.fulfill()` / `.abort()` | `network-mocking.spec.ts` | Fulfill or block requests |
| `page.clock` | `clock-mocking.spec.ts` | Freeze/advance time |
| `page.setInputFiles()` | `file-handling.spec.ts` | Upload files |
| Download handling | `file-handling.spec.ts` | Download & verify files |
| `page.on('dialog')` | `advanced-browser.spec.ts` | Handle native dialogs |
| `page.on('console')` | `advanced-browser.spec.ts` | Monitor console output |
| `page.on('pageerror')` | `advanced-browser.spec.ts` | Catch JS errors |
| `page.frameLocator()` | `iframe.spec.ts` | Interact with iframes |
| `page.keyboard.press()` | `keyboard-shortcuts.spec.ts` | Keyboard simulation |
| `page.mouse` | `final-features.spec.ts` | Hover, dblclick, coords |
| `page.screenshot()` | `final-features.spec.ts` | Programmatic screenshots |
| `page.setContent()` | `final-features.spec.ts` | Inject custom HTML |
| `page.addInitScript()` | `remaining-features.spec.ts` | Inject JS before load |
| `page.emulateMedia()` | `final-features.spec.ts` | Print, reduced-motion |

### 🔧 Emulation & Context

| Feature | Test File | Example |
|---------|-----------|---------|
| Device emulation | `emulation.spec.ts` | iPhone, Pixel, iPad |
| Geolocation | `geolocation.spec.ts` | Fake GPS coordinates |
| Locale & Timezone | `emulation.spec.ts` | `ja-JP`, `Asia/Tokyo` |
| Color Scheme | `emulation.spec.ts` | Dark/light mode |
| Multiple Contexts | `advanced-browser.spec.ts` | Isolated sessions |
| Storage State | `advanced-browser.spec.ts` | Save/restore state |
| HAR Recording | `advanced-browser.spec.ts` | Record network traffic |

### 🧪 Test Organization

| Feature | Test File | Example |
|---------|-----------|---------|
| `test.describe()` | All files | Group related tests |
| `test.beforeAll/afterAll` | `remaining-features.spec.ts` | Setup/teardown hooks |
| `test.beforeEach/afterEach` | `remaining-features.spec.ts` | Per-test hooks |
| `test.step()` | `advanced-features.spec.ts` | Named serial steps |
| `test.use()` | `remaining-features.spec.ts` | Per-describe config |
| `test.skip()` / `test.slow()` | `advanced-features.spec.ts` | Conditional skipping |
| `test.info()` | `remaining-features.spec.ts` | Runtime metadata |
| `test.setTimeout()` | `final-features.spec.ts` | Dynamic timeout |
| Annotations/Tags | `advanced-features.spec.ts` | `@smoke`, `@slow` |
| Parameterized tests | `advanced-features.spec.ts` | Data-driven testing |
| Auto fixtures | `final-features.spec.ts` | `{ auto: true }` |

### ⚙️ Configuration

| Feature | Where | Example |
|---------|-------|---------|
| Retries | `playwright.config.ts` | 1 local, 2 CI |
| Trace recording | `playwright.config.ts` | On first retry |
| Video recording | `playwright.config.ts` | Retain on failure |
| Screenshots | `playwright.config.ts` | Only on failure |
| HTML + JSON reporters | `playwright.config.ts` | Multi-reporter |
| Web server | `playwright.config.ts` | Auto-start dev server |
| CI Sharding | `.github/workflows/` | 4 parallel shards |

---

## 🎮 Available Commands

### Running Tests

| Command | Description |
|---------|-------------|
| `npm test` | Run all tests in Chromium (default) |
| `npm run test:all` | Run in ALL browsers (Chromium, Firefox, WebKit, Mobile) |
| `npm run test:firefox` | Run in Firefox only |
| `npm run test:webkit` | Run in WebKit (Safari) only |
| `npm run test:mobile` | Run on mobile devices (iPhone 13, Pixel 5) |

### Running by Feature

| Command | Description |
|---------|-------------|
| `npm run test:smoke` | Run smoke tests only (`@smoke` tag) |
| `npm run test:visual` | Run visual regression tests |
| `npm run test:network` | Run network mocking tests |
| `npm run test:clock` | Run clock/timer tests |
| `npm run test:files` | Run file upload/download tests |
| `npm run test:a11y` | Run accessibility tests |
| `npm run test:api` | Run API testing tests |
| `npm run test:auth` | Run auth state setup + reuse tests |

### Debugging

| Command | Description |
|---------|-------------|
| `npm run test:headed` | Watch tests run in a visible browser |
| `npm run test:debug` | Open Playwright Inspector (step through tests) |
| `npm run test:ui` | Open interactive UI mode |
| `npm run test:trace` | Record traces for all tests |

### Utilities

| Command | Description |
|---------|-------------|
| `npm run test:report` | Open the HTML test report |
| `npm run test:update-snapshots` | Regenerate visual/text baselines |
| `npm run test:last-failed` | Re-run only previously failed tests |
| `npm run dev` | Start the dev server (http://localhost:3333) |

---

## 📚 Test Files Guide

Each test file demonstrates specific Playwright features:

| File | Tests | What You'll Learn |
|------|-------|-------------------|
| `login.spec.ts` | 9 | Form validation, error handling |
| `register.spec.ts` | 12 | Password strength, field validation |
| `todo-crud.spec.ts` | 26 | Create, read, update, delete operations |
| `search-filter.spec.ts` | 14 | Live search, filter tabs |
| `features.spec.ts` | 17 | Navigation, theme, tables, forms, drag & drop |
| `bulk-actions-and-a11y.spec.ts` | 13 | Bulk operations, ARIA roles |
| `visual-regression.spec.ts` | 6 | `toHaveScreenshot()` comparisons |
| `network-mocking.spec.ts` | 6 | `page.route()`, mock APIs, abort requests |
| `file-handling.spec.ts` | 5 | Upload/download files |
| `clock-mocking.spec.ts` | 7 | `page.clock` for timer testing |
| `geolocation.spec.ts` | 3 | Fake GPS coordinates |
| `iframe.spec.ts` | 4 | `frameLocator()` interactions |
| `emulation.spec.ts` | 6 | Device, locale, timezone emulation |
| `keyboard-shortcuts.spec.ts` | 7 | Keyboard simulation |
| `web-first-locators.spec.ts` | 7 | Modern locator strategies |
| `advanced-features.spec.ts` | 23 | Parameterized, soft asserts, serial mode, tags |
| `advanced-browser.spec.ts` | 16 | Dialogs, contexts, storage, HAR |
| `remaining-features.spec.ts` | 30 | API, polling, snapshots, hooks, mouse |
| `final-features.spec.ts` | 17 | A11y, media emulation, popups, auto fixtures |
| `auth.setup.ts` | 1 | Auth state persistence |
| `auth-reuse.spec.ts` | 2 | Storage state reuse |

---

## 🌐 Understanding the Test App

**TaskFlow** is a single-page application (SPA) built with vanilla HTML, CSS, and JavaScript. It includes:

### Pages

| Page | Features to Test |
|------|-----------------|
| 🔐 **Login** | Email/password validation, error messages, password visibility toggle |
| 📝 **Register** | Name/email/password fields, password strength meter, confirm password |
| 📋 **Dashboard** | Todo list, add/edit/delete, search, filter, drag & drop, bulk actions |
| 📊 **Data Table** | Sortable columns (name, priority, status, date), pagination |
| ⏱️ **Pomodoro Timer** | Countdown timer, presets (25/15/5/1 min), start/pause/reset |
| 👤 **Profile** | Avatar upload, name edit, bio with char count |
| 📧 **Contact** | Form validation, dropdown, rating slider, terms checkbox |
| ❓ **Help** | Iframe-loaded FAQ page with search |

### Special Features

| Feature | How to Test |
|---------|-------------|
| 🌙 **Dark/Light Theme** | Toggle button in header, saved to localStorage |
| ⌨️ **Keyboard Shortcuts** | `?` help, `Ctrl+N` new, `1-6` navigation |
| 📤 **Export/Import** | Download/upload todos as JSON |
| 🔀 **Drag & Drop** | Reorder tasks by dragging |
| 📍 **Geolocation** | Shows coordinates in header greeting |
| 🗑️ **Clear All** | Native browser `confirm()` dialog |

---

## ❓ Troubleshooting

### "Browsers not found" error

```bash
npx playwright install --with-deps
```

### "Port 3333 already in use"

```bash
# Find and kill the process using port 3333
lsof -i :3333
kill -9 <PID>
```

### Visual regression tests fail on first run

Visual regression tests need **baseline screenshots** generated first:

```bash
npm run test:update-snapshots
```

### Tests are slow

```bash
# Run only in Chromium (fastest)
npm test

# Run specific test file
npx playwright test login.spec.ts --project=chromium
```

### Tests timeout

If tests timeout (especially on slow machines):

```bash
# Increase default timeout
npx playwright test --timeout 60000
```

### "Cannot find module" errors

```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Learning Resources

| Resource | Link |
|----------|------|
| 📖 **Playwright Docs** | [playwright.dev](https://playwright.dev/) |
| 🎥 **Video Tutorials** | [Playwright YouTube](https://www.youtube.com/c/Playwrightdev) |
| 💬 **Community** | [Discord](https://aka.ms/playwright/discord) |
| 🐙 **GitHub** | [github.com/microsoft/playwright](https://github.com/microsoft/playwright) |
| 📝 **VS Code Extension** | [Playwright Test for VS Code](https://marketplace.visualstudio.com/items?itemName=ms-playwright.playwright) |

---

## 📄 License

MIT License — feel free to use this project as a template for your own testing projects.
