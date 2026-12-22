# Agent notes

Read `HANDOFF.md` before changing anything.

Every finished, tested change is published automatically: bump the service-worker cache, commit, and push both live apps. Do not wait for the owner to ask. Details are in `.cursor/rules/auto-publish.mdc` and `HANDOFF.md`.

## Keep `TODO.md` true, without being asked

The owner never wants to have to repeat this or clean the list themselves.

- When you finish something that is in `TODO.md`, delete it from there in the same commit. It does not matter whether the owner asked for it by name, or it got done as part of something else. If only part is done, delete that part and leave what is missing.
- Before you finish any task, look at `TODO.md` for items your work completed.
- When the owner asks what is in the to-do, first check each item against the code, the git history and, for servers, the live service. Delete the ones already done and do not list them as pending; say in one line what you removed.
- Done means done: delete the item, do not tick it or move it to a "done" section. If you cannot tell whether it is done, leave it and say what is unproven.
- An item that only waits for the owner to decide is not done: leave it.
