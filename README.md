# DaoXE for Obsidian (OpenAI-compatible)

Two ways to use an **OpenAI-compatible** gateway (default `https://daoxe.com/v1`)
inside Obsidian:

1. **[`config-snippets.md`](config-snippets.md)** — exact settings to point the
   popular AI plugins (Copilot, Text Generator, BMO Chatbot, …) at daoxe. No new
   plugin needed.
2. **[`plugin/`](plugin/)** — a tiny, dependency-free, MIT-licensed plugin (just
   `main.js` + `manifest.json`, no build step) that adds a few commands.

Both bring your own key; nothing is hardcoded.

---

## The bundled plugin

A minimal plugin that calls the endpoint with Obsidian's `requestUrl()` (so it
works without CORS headaches). Commands:

| Command | What it does |
| --- | --- |
| **Ask about selection (insert answer below)** | Sends the selected text; inserts the reply below it. |
| **Ask (type a prompt, insert at cursor)** | Opens a prompt box; inserts the reply at the cursor. |
| **Insert available model ids (GET /v1/models)** | Writes your account's model ids as a bullet list — handy for finding an exact id. |

### Install (manual — while unpublished)

1. Copy `plugin/main.js`, `plugin/manifest.json`, and `plugin/versions.json` into
   a new folder in your vault:
   `<vault>/.obsidian/plugins/daoxe-openai-compatible/`
2. In Obsidian: **Settings → Community plugins → Reload plugins**, then enable
   **DaoXE (OpenAI-compatible)**.
3. **Settings → DaoXE** and set:
   - **Base URL:** `https://daoxe.com/v1`
   - **API key:** your own key.
   - **Model id:** run *Insert available model ids* (or click **Test**) to find
     an exact id, then paste it here.
4. Run a command from the palette (⌘/Ctrl-P → "DaoXE").

> Once published to the community plugin store, it will also be installable from
> **Settings → Community plugins → Browse**.

### Key safety

Like every Obsidian AI plugin, the key is saved in the plugin's `data.json`
inside your vault, in plaintext. **Don't sync that file to a public repo.** The
plugin never logs the key and never sends it anywhere except the Base URL you set.

### Notes

- Requests are **non-streaming** (single `requestUrl` call) for reliability
  across desktop and mobile. Streaming could be added later on desktop.
- Model ids are **account-scoped**; the *Insert available model ids* command is
  the source of truth for what your key can call.
- A request may be billed by your provider.

---

## Related projects

Open-source tooling by the same author for OpenAI-compatible gateways (see Disclosure):

- [DaoXE-AI](https://github.com/seven7763/DaoXE-AI) — setup examples + Postman collection for Cursor, Claude Code & Cline.
- [llm-honesty-probe](https://github.com/seven7763/llm-honesty-probe) — heuristic checks that an endpoint serves the model it claims (no swapping / silent truncation).
- [llm-gateway-benchmark](https://github.com/seven7763/llm-gateway-benchmark) — measure latency, success rate & $/1M tokens across gateways.

## Disclosure

Built by people who work on **daoxe**, an OpenAI-compatible, multi-model LLM
gateway (one key, many models). It is **not available in mainland China**. The
default Base URL points to daoxe, but it's one setting — this works against any
OpenAI-compatible endpoint and privileges none.
[daoxe.com](https://daoxe.com/?utm_source=obsidian&utm_medium=plugin&utm_campaign=daoxe-obsidian&utm_content=readme)

## License

MIT — see [LICENSE](LICENSE).
