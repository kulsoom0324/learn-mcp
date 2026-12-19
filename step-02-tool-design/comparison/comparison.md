# A bad tool and a good one

Both tools save a note. The bad one is [`bad-create-note.ts`](bad-create-note.ts), which is never added to the server. The good one is [`create-note.ts`](../src/tools/create-note.ts).

## What the model sees

The model never reads the code. It chooses a tool from its name, description and input schema.

| | Bad: `process` | Good: `create_note` |
| --- | --- | --- |
| **Name** | Could mean anything | Uses the words a user would say |
| **Description** | None | What it does, when to use it, and that it can't change an existing note |
| **Input** | `data`: any text. `type`: any text | `title`, `body` and `category`, each described, with limits and a list of allowed categories |
| **Result** | `ok` | The new note's ID, title, category and date |
| **Annotations** | None, so an app has to assume it may be destructive | Says that it adds data and deletes nothing |

## The same mistakes, sent to both

These are real replies from a local test.

| Call | `process` | `create_note` |
| --- | --- | --- |
| An empty note | `ok` | Refused: the title and body are too short |
| Category `urgent`, which doesn't exist | `ok` | Refused, with the four allowed values |
| A misspelled field name | `ok` | Refused, and names the unknown field |
| A correct call | `ok` | `Created note note_zd2fajrrd4a5993: "Ali at Karachi Foods" (call).` |

## Why the good version should be called correctly more often

1. **It can be found.** For "make a note that I called Ali", the word "note" is in the good tool's name. Some apps search tool names and descriptions, and that search has nothing to match in `process`.
2. **It leaves less to guess.** The model doesn't have to invent a format for `data` or a value for `type`.
3. **Mistakes are caught and explained.** The model can read the error and correct its call. `process` says `ok` to bad data, so nobody finds out.
4. **The next step works.** The ID lets the model open or delete the note later. After `ok`, it has nothing to use.

The cost is size: the good definition is much longer, and the model reads it whenever the tool is loaded. That is worth it for a few clear tools, and a reason not to add tools nobody needs.

**What this doesn't prove:** the replies above test the server, not a model's choices. To measure those, send the same everyday requests to a model with each version and count the correct calls.
