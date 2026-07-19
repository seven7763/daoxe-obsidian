# Use daoxe with popular Obsidian AI plugins

You don't need a custom plugin to use daoxe in Obsidian — most AI plugins accept
a **custom OpenAI base URL**. Below are exact settings for the popular ones.

**Shared values**

- **Base URL:** `https://daoxe.com/v1`
- **API Key:** your own key from the daoxe dashboard (never commit it; it lives
  in the plugin's `data.json` in your vault)
- **Model:** an exact id available to your account — discover it with
  `GET https://daoxe.com/v1/models` (or the bundled plugin's *Insert available
  model ids* command)
- daoxe is **not available in mainland China**.

> Verified against each plugin's docs on 2026-07-20. Plugin UIs move; if a label
> changed, look for "OpenAI-compatible", "custom base URL", "API proxy", or
> "REST API URL".

---

## Copilot for Obsidian (`logancyang/obsidian-copilot`)

Copilot exposes a custom OpenAI base URL (`openAIProxyBaseUrl`).

1. **Settings → Copilot → Model** (or *Add Custom Model*).
2. Add a model with **Provider = Custom / OpenAI-compatible** (sometimes labeled
   "3rd party OpenAI Format").
3. **Base URL:** `https://daoxe.com/v1`
4. **API Key:** your daoxe key.
5. **Model Name:** an exact daoxe account model id.
6. Save, then pick that model in the chat model dropdown.

Tip: for the *Vault QA / embeddings* features, set an **embedding** model id that
your daoxe account exposes (e.g. a `bge-*` embedding id) as a second custom model.

---

## Text Generator (`nhaouari/obsidian-textgenerator-plugin`)

1. **Settings → Text Generator → LLM Provider.**
2. Choose **Custom** (OpenAI-compatible) provider.
3. **Endpoint / Base path:** `https://daoxe.com/v1`
4. **API Key:** your daoxe key.
5. **Model:** an exact daoxe account model id.

If the provider dropdown has an "OpenAI Chat (Custom)" option, use that and set
the same endpoint + key + model.

---

## BMO Chatbot (`longy2k/obsidian-bmo-chatbot`)

BMO talks to any OpenAI-based endpoint via its **REST API URL** field. Per BMO's
docs, the REST API URL uses the `/chat/completions` route, so give it the `/v1`
root:

1. **Settings → BMO Chatbot → REST API Connection.**
2. **REST API URL:** `https://daoxe.com/v1`
3. **API Key:** your daoxe key (in the OpenAI-compatible key field).
4. Select/enter an exact daoxe account model id and start chatting from the bot
   panel.

---

## Smart Connections / Smart Composer / others

Any plugin with a "custom OpenAI endpoint", "API base URL", or "OpenAI-compatible
provider" setting works the same way:

- **Base URL / endpoint:** `https://daoxe.com/v1`
- **API key:** your daoxe key
- **Model:** exact account model id

---

## Troubleshooting

- **401 / invalid key:** re-copy the key from the daoxe dashboard; check for
  stray spaces.
- **404 / model not found:** the model id must be one your account currently
  serves — copy it from `GET /v1/models` (don't reuse an id from a blog post).
- **Empty reply / network error:** confirm the base URL is exactly
  `https://daoxe.com/v1`. Some plugins want the `/v1` root, a few want the host
  only — match the plugin's own examples.

---

## Or use the bundled minimal plugin

If you'd rather not install a third-party plugin, the [`plugin/`](plugin/) folder
here is a tiny, no-build, MIT-licensed plugin that adds *Ask about selection*,
*Ask (prompt)*, and *Insert available model ids* commands. See the
[README](README.md).

[daoxe.com](https://daoxe.com/?utm_source=obsidian&utm_medium=plugin&utm_campaign=daoxe-obsidian&utm_content=config_snippets)
— one key, many models (not available in mainland China).
