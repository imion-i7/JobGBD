# JobGBD

**[Open JobGBD in Claude](https://claude.ai/artifact/CSxYDx2rJv1T5owfhZJL58)** (version 1.0.4)

Pulls in jobs. Reads the fine print. Throws the bad ones into a black hole.

JobGBD is a job search app that runs inside Claude. It reads job postings, scores them against your resume and keeps your notes and applications in one place. It never applies, emails or contacts anyone for you.

**JobGBD is made for a paid Claude plan, and it isn't meant to be used without one.** There is a Free plan mode, but it's only an option. Many parts won't work with it, and a free account may not be able to make a working copy.

## Get the app

1. In the Claude desktop app, open **https://claude.ai/artifact/CSxYDx2rJv1T5owfhZJL58**
2. Press **Duplicate** to make your own private copy, then open that copy.
3. Pick **Basic** setup. It walks you through your resume, job titles and connections.

This page holds the app's update files and the small add-on for its local search, which uses the AI on your own PC. You don't need the add-on for the Claude Plan search.

## Install the add-on

1. **[Download the add-on](https://github.com/imion-i7/JobGBD/raw/main/jobgbd-helper.mcpb)**
2. In the Claude desktop app, open **Settings**, then **Desktop app**.
3. Next to **Extensions**, press **Manage**.
4. Press **Advanced settings**, then **Install Extension**.
5. Pick **jobgbd-helper.mcpb** and press **Install**.

Already have an older one? Install the new one the same way, right over it.

## Update JobGBD

Your copy doesn't update by itself. In JobGBD, open **Settings**, then **App**, and press **Check for updates**. Your jobs, notes and settings stay.

No add-on? [Download the update file](https://github.com/imion-i7/JobGBD/raw/main/jobgbd-update.gz) and pick it in the same place.

## What it can do

- Talk to Ollama, LM Studio, Jan, GPT4All or a similar AI app on your own computer.
- Read public web pages over https, for job postings and the We Work Remotely job feed.
- Get JobGBD updates from this page. JobGBD asks before it uses one.

It can't open your files, run programs or sign in anywhere. The code is in [add-on](add-on) if you want to check.

## Credits

The sounds were cut from these videos and belong to the people who made them:

- https://www.youtube.com/watch?v=FrIOfAGy9Bc
- https://www.youtube.com/watch?v=OOOm7jZicEg
- https://www.youtube.com/watch?v=3pPuiY7qm7E

City and ZIP code locations come from [zipcodes](https://www.npmjs.com/package/zipcodes) by Dav Glass (BSD license). See [CREDITS.txt](CREDITS.txt).

## License

JobGBD's own code is under the [MIT license](LICENSE). You can use it, copy it and change it for free. It comes as is, with no warranty. The license doesn't cover the sounds or the city and ZIP code data listed above.
