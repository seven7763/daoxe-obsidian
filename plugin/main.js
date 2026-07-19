"use strict";

/*
 * DaoXE (OpenAI-compatible) — a minimal Obsidian plugin.
 *
 * Ask any OpenAI-compatible Chat Completions endpoint (default
 * https://daoxe.com/v1) from your notes. Bring your own key; nothing is
 * hardcoded. Uses Obsidian's requestUrl() so it works without CORS headaches.
 *
 * This is plain CommonJS on purpose: no build step. Copy main.js + manifest.json
 * into <vault>/.obsidian/plugins/daoxe-openai-compatible/ and enable it.
 *
 * License: MIT.
 */

const { Plugin, PluginSettingTab, Setting, Notice, Modal, requestUrl } = require("obsidian");

const DEFAULT_SETTINGS = {
  baseUrl: "https://daoxe.com/v1",
  apiKey: "",
  model: "",
  systemPrompt: "You are a helpful assistant. Reply in the same language as the user.",
  temperature: 0.7,
  maxTokens: 1024,
};

module.exports = class DaoxePlugin extends Plugin {
  async onload() {
    await this.loadSettings();
    this.addSettingTab(new DaoxeSettingTab(this.app, this));

    this.addCommand({
      id: "daoxe-ask-selection",
      name: "Ask about selection (insert answer below)",
      editorCallback: async (editor) => {
        const sel = editor.getSelection();
        if (!sel || !sel.trim()) {
          new Notice("DaoXE: select some text first.");
          return;
        }
        await this.runInto(editor, sel.trim());
      },
    });

    this.addCommand({
      id: "daoxe-ask-prompt",
      name: "Ask (type a prompt, insert at cursor)",
      editorCallback: async (editor) => {
        new PromptModal(this.app, async (text) => {
          if (text && text.trim()) await this.runInto(editor, text.trim());
        }).open();
      },
    });

    this.addCommand({
      id: "daoxe-list-models",
      name: "Insert available model ids (GET /v1/models)",
      editorCallback: async (editor) => {
        if (!this.requireConfig(false)) return;
        const notice = new Notice("DaoXE: fetching models…", 0);
        try {
          const ids = await this.models();
          const block = "\n" + ids.map((id) => "- `" + id + "`").join("\n") + "\n";
          editor.replaceSelection(block);
          new Notice("DaoXE: inserted " + ids.length + " model ids.");
        } catch (e) {
          new Notice("DaoXE error: " + (e && e.message ? e.message : e));
        } finally {
          notice.hide();
        }
      },
    });
  }

  requireConfig(needModel = true) {
    if (!this.settings.apiKey) {
      new Notice("DaoXE: set your API key in settings first (Settings → DaoXE).");
      return false;
    }
    if (needModel && !this.settings.model) {
      new Notice('DaoXE: set a model id in settings. Use "Insert available model ids" to discover one.');
      return false;
    }
    return true;
  }

  async runInto(editor, userText) {
    if (!this.requireConfig(true)) return;
    const notice = new Notice("DaoXE: thinking…", 0);
    try {
      const answer = await this.chat(userText);
      const to = editor.getCursor("to");
      editor.replaceRange("\n\n" + answer + "\n", to);
    } catch (e) {
      new Notice("DaoXE error: " + (e && e.message ? e.message : e));
    } finally {
      notice.hide();
    }
  }

  async chat(userText) {
    const messages = [];
    if (this.settings.systemPrompt) messages.push({ role: "system", content: this.settings.systemPrompt });
    messages.push({ role: "user", content: userText });

    const res = await requestUrl({
      url: this.settings.baseUrl.replace(/\/$/, "") + "/chat/completions",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + this.settings.apiKey,
      },
      body: JSON.stringify({
        model: this.settings.model,
        messages: messages,
        temperature: this.settings.temperature,
        max_tokens: this.settings.maxTokens,
      }),
      throw: false,
    });

    if (res.status < 200 || res.status >= 300) {
      throw new Error("HTTP " + res.status + ": " + String(res.text || "").slice(0, 300));
    }
    const json = res.json;
    const content =
      json && json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
    if (!content) throw new Error("Empty response (check the model id and account access).");
    return String(content).trim();
  }

  async models() {
    const res = await requestUrl({
      url: this.settings.baseUrl.replace(/\/$/, "") + "/models",
      method: "GET",
      headers: { Authorization: "Bearer " + this.settings.apiKey },
      throw: false,
    });
    if (res.status < 200 || res.status >= 300) {
      throw new Error("HTTP " + res.status + ": " + String(res.text || "").slice(0, 300));
    }
    const data = (res.json && res.json.data) || [];
    return data.map((m) => m.id).filter(Boolean).sort();
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
};

class PromptModal extends Modal {
  constructor(app, onSubmit) {
    super(app);
    this.onSubmit = onSubmit;
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h3", { text: "Ask DaoXE" });
    const ta = contentEl.createEl("textarea", {
      attr: { rows: "5", placeholder: "Type your question…", style: "width:100%" },
    });
    ta.focus();

    const row = contentEl.createDiv({ attr: { style: "text-align:right;margin-top:10px" } });
    const submit = row.createEl("button", { text: "Ask", cls: "mod-cta" });
    const send = () => {
      const v = ta.value;
      this.close();
      this.onSubmit(v);
    };
    submit.addEventListener("click", send);
    ta.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") send();
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}

class DaoxeSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "DaoXE (OpenAI-compatible)" });

    const warn = containerEl.createEl("p", {
      text:
        "Your key is stored in this vault's plugin data (data.json) in plaintext, like other Obsidian AI plugins. Don't sync it to a public repo.",
    });
    warn.style.color = "var(--text-muted)";
    warn.style.fontSize = "12px";

    new Setting(containerEl)
      .setName("Base URL")
      .setDesc("OpenAI-compatible root. Requests go to <baseUrl>/chat/completions and <baseUrl>/models.")
      .addText((t) =>
        t
          .setPlaceholder("https://daoxe.com/v1")
          .setValue(this.plugin.settings.baseUrl)
          .onChange(async (v) => {
            this.plugin.settings.baseUrl = v.trim();
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("API key")
      .setDesc("Your own key. Never hardcoded, never shared. Create it in your gateway dashboard.")
      .addText((t) => {
        t.inputEl.type = "password";
        t.setPlaceholder("sk-…")
          .setValue(this.plugin.settings.apiKey)
          .onChange(async (v) => {
            this.plugin.settings.apiKey = v.trim();
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("Model id")
      .setDesc("Exact id available to your account. Model ids are account-scoped; don't copy from a blog post.")
      .addText((t) =>
        t
          .setPlaceholder("your-exact-model-id")
          .setValue(this.plugin.settings.model)
          .onChange(async (v) => {
            this.plugin.settings.model = v.trim();
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("System prompt")
      .addTextArea((t) =>
        t
          .setValue(this.plugin.settings.systemPrompt)
          .onChange(async (v) => {
            this.plugin.settings.systemPrompt = v;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Test connection")
      .setDesc("Fetches your model list to confirm the base URL + key work.")
      .addButton((b) =>
        b.setButtonText("Test").onClick(async () => {
          if (!this.plugin.requireConfig(false)) return;
          try {
            const ids = await this.plugin.models();
            new Notice("DaoXE: OK — " + ids.length + " models available.");
          } catch (e) {
            new Notice("DaoXE error: " + (e && e.message ? e.message : e));
          }
        }),
      );

    const link = containerEl.createEl("p");
    link.createEl("a", {
      text: "daoxe.com — one key, many models (not available in mainland China)",
      href: "https://daoxe.com/?utm_source=obsidian&utm_medium=plugin&utm_campaign=daoxe-obsidian&utm_content=settings",
    });
  }
}
