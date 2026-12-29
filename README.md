# JobGBD

**[Open JobGBD in Claude](https://claude.ai/artifact/CSxYDx2rJv1T5owfhZJL58)** (version 1.2.1)

Pulls in jobs. Reads the fine print. Throws the bad ones into a black hole.

![The JobGBD main screen: folders on the left, job cards with match scores, and the black hole in the corner](screenshot.png)

*This one is set up for network jobs. Yours follows the job titles and folders you pick.*

JobGBD is a job search app that runs inside Claude. It reads job postings, scores them against your resume and keeps your notes and applications in one place. It never applies, emails or contacts anyone for you.

**JobGBD is made for a paid Claude plan, and it isn't meant to be used without one.** There is a Free plan mode, but it's only an option. Many parts won't work with it, and a free account may not be able to make a working copy.

## Get the app

1. In the Claude desktop app, open **https://claude.ai/artifact/CSxYDx2rJv1T5owfhZJL58**
2. Press **Duplicate** to make your own private copy, then open that copy.
3. Pick **Basic** setup. It walks you through your resume, job titles and connections.

This page holds the app's update files and the small add-on for its local search, which uses the AI on your own PC. You don't need the add-on for the Claude Plan search.

## How to use JobGBD to its fullest

### 1. Set up job alerts on every site

This is the biggest thing you can do. The job boards only show part of what's out there. Your own job alert emails fill in the rest, and the Claude search can read them for you.

1. **Use one Gmail for everything.** Pick one Gmail address and use it for every job site.
2. **Make an account on each job site** with that same address. LinkedIn, Indeed, ZipRecruiter and Monster are good ones to start with.
3. **Set tight filters, then turn on email alerts.** On each site, search your job title, set the location, pay and job type you want, and save it as an alert. Daily is best.
4. **Connect that same Gmail to Claude**, then set up your alerts in JobGBD under **Settings**, then **Connections**.

The better your filters are, the better the jobs that land in the app.

### 2. Connect your job sites

Connect Indeed and ZipRecruiter to Claude too. Setup walks you through it. To see if they're working, open **Settings**, then **Connections**, and press **Check now**.

### 3. Tell it what you want

- Add your resume. Every job is scored against it.
- Add more than one job title. Each one is its own search.
- Describe the work you want in your own words. Both searches use it to score jobs.
- Set your deal breakers, like location, shifts, travel and lowest pay. You can loosen them later and those jobs come back.

### 4. Use both searches

| Search | Good | Not so good |
| --- | --- | --- |
| **Claude Plan** | The deepest search. Looks across the web, reads your job alerts, checks employee reviews and works with your PC off. | Uses some of your Claude plan every time. |
| **Local AI** | Your PC reads and scores the jobs, so that part doesn't use your Claude plan. | Needs a decent PC, an AI app and the add-on. No web search and no reviews. |
| **Both** | Best results. Run the local one often, and Claude when you want a deeper look. | Takes the most setup. |

You can also put the Claude search on a schedule for the days you pick.

### 5. Work through your jobs

1. **Open a job** to see its score, what fits, what's missing and the full posting.
2. **Decide.** Star it to save it, mark it applied, or drag it into the black hole. Trash can be undone.
3. **Check Needs a Look.** Those are jobs JobGBD couldn't fully read, so it doesn't guess.
4. **Check Left Out now and then.** It shows every job that was turned down and why, and you can move any of them back.
5. **Keep notes on each job,** and save everything to a spreadsheet when you want your own record: **Settings**, then **App**.

### If something isn't working

- **No new jobs:** open **Settings**, then **Results**, to see which rule turned jobs away.
- **The local search won't start:** open your AI app, then press **Test my AI**.
- **Something looks stuck:** close JobGBD and open it again. Nothing is lost.

## Install the add-on

**Why is there an add-on?** The local search has to talk to the AI app on your PC, and a page in Claude can't do that by itself. The other way is to give the page full access to your computer, but Claude doesn't let anyone share a page publicly if it asks for that. So JobGBD uses this small add-on instead. It's safer for you too, because it can only do the few things listed under [What the add-on can do](#what-the-add-on-can-do).

You only need it for the local search. The Claude Plan search works without it.

1. **[Download the add-on](https://github.com/imion-i7/JobGBD/raw/main/jobgbd-helper.mcpb)**
2. In the Claude desktop app, open **Settings**, then **Desktop app**.
3. Next to **Extensions**, press **Manage**.
4. Press **Advanced settings**, then **Install Extension**.
5. Pick **jobgbd-helper.mcpb** and press **Install**.

Already have an older one? Install the new one the same way, right over it.

## Update JobGBD

Your copy doesn't update by itself. In JobGBD, open **Settings**, then **App**, and press **Check for updates**. Your jobs, notes and settings stay.

No add-on? [Download the update file](https://github.com/imion-i7/JobGBD/raw/main/jobgbd-update.gz) and pick it in the same place.

## What the add-on can do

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
