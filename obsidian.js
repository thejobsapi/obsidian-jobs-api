import {
  Plugin,
  Notice,
  SuggestModal,
  requestUrl,
  PluginSettingTab,
  Setting,
} from "obsidian";
import { load, info, markdown, source } from "./core";
class Jobs extends SuggestModal {
  constructor(app, editor, jobs) {
    super(app);
    this.editor = editor;
    this.jobs = jobs;
    this.setPlaceholder("Type a job title, company or city");
  }
  getSuggestions(query) {
    return this.jobs.filter((j) =>
      query
        .toLowerCase()
        .split(/\s+/)
        .every((w) => (j.title + " " + info(j)).toLowerCase().includes(w)),
    );
  }
  renderSuggestion(j, el) {
    el.createEl("strong", { text: j.title });
    el.createDiv({ text: info(j) });
  }
  onChooseSuggestion(j) {
    this.editor.replaceSelection(markdown(j));
  }
}
export default class extends Plugin {
  async onload() {
    const data = await this.loadData();
    let id = data?.id || "";
    const tab = new (class extends PluginSettingTab {
      display() {}
    })(this.app, this);
    tab.display = () => {
      tab.containerEl.empty();
      new Setting(tab.containerEl)
        .setName("Public board ID")
        .setDesc("Leave blank for daily US jobs. Never paste an API key.")
        .addText((t) =>
          t.setValue(id).onChange(async (value) => {
            try {
              source(value);
              id = value.trim();
              await this.saveData({ id });
            } catch {
              t.inputEl.setCustomValidity("Enter a public board ID");
              return;
            }
            t.inputEl.setCustomValidity("");
          }),
        );
      tab.containerEl.createEl("small", { text: "Powered by Jobs API" });
    };
    this.addSettingTab(tab);
    this.addCommand({
      id: "insert-opening",
      name: "Insert job link",
      editorCallback: async (editor) => {
        try {
          const jobs = await load(
            id,
            async (url) => (await requestUrl(url)).json,
          );
          new Jobs(this.app, editor, jobs).open();
        } catch {
          new Notice(
            "Unable to fetch openings. Check your public board ID and connection.",
          );
        }
      },
    });
  }
}
