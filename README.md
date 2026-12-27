# Jobs API for Obsidian

Keep a hiring brief up to date without retyping job titles, locations and employer links. Open a note, run **Jobs API: Insert job link**, then type a job title, company or city. Select a result to put a linked opening at the cursor. If you selected text first, the link replaces it.

![Search for design openings in the Jobs API picker](./hiring-brief.jpg)

## Choose your openings

- Start with the daily sample of up to 500 US openings. No account or API key is needed.
- To use your own published board, go to **Settings → Jobs API** and paste the public board ID from [Jobs API](https://thejobsapi.com). Creating a board requires a Jobs API account and may require a paid plan. Board refreshes use your plan. Clear the ID to return to the sample.

Inserted links are snapshots. Check the employer page before sharing an opening.

## Network and storage

Running the command fetches the sample from api.thejobsapi.com or the published board from thejobsapi.com. Your search terms stay in the picker. See the [Jobs API privacy policy](https://thejobsapi.com/privacy) for details about the service. The plugin does not upload notes, collect analytics or send applicant information. Your vault stores the public board ID in plugin settings. Never enter an API key.

## Install from a release

Download main.js and manifest.json from the [latest release](https://github.com/thejobsapi/obsidian-jobs-api/releases/latest). Place both files in the vault under .obsidian/plugins/jobs-api, then enable Jobs API in Community plugins.

## Development

Use Node 22 or newer. Run npm ci, npm test and npm run build to reproduce main.js. The plugin targets Obsidian 1.6 or newer.

[Support](mailto:contact@thejobsapi.com) · [Report an issue](https://github.com/thejobsapi/obsidian-jobs-api/issues)

Powered by [Jobs API](https://thejobsapi.com)
