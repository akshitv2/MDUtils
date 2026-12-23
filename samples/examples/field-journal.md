---
theme: paper
icon: feather
---

# Notes on *keeping* a field journal

A page a day, written by hand first and typed up later: what the Paper theme looks like
when it is given a proper piece of writing.

Every journal starts the same way, with a blank page and a good intention. The ones that
last have a little structure: a date at the top, a few headings that repeat, and a
habit of writing down the small things before they are forgotten. What follows is the
system that has survived three notebooks and one very wet field season.

## The daily page

Each page opens with the date and the weather, then three short parts. None of them
needs more than a few lines.

1. **What I saw.** Plain observation, no conclusions yet.
2. **What I think it means.** Guesses are welcome; mark them as guesses.
3. **What to check tomorrow.** The list that carries one day into the next.

> Write it down while it is still strange. By the end of the week it will look obvious,
> and you will no longer remember why it mattered.

### Shorthand that helps

| Mark | Means | Example |
|---|---|---|
| `?` | not sure, check again | 3 herons? |
| `→` | leads to, causes | rain → river up 20 cm |
| `✓` | checked and confirmed | nest site ✓ |
| `△` | a change since last time | △ path flooded |

## The weekly review

On Sundays the week's pages get read again, with a pencil. Anything that turned out to
matter is copied into the index at the back, with its page number.

<steps>
<step title="Read the week">Every page, start to finish, without changing anything.</step>
<step title="Underline what held up">Guesses that turned out right get a single line.</step>
<step title="Copy to the index">One line per finding, with the date and page.</step>
</steps>

<pill green>Kept</pill> <pill yellow>Revisit</pill> <pill red>Dropped</pill>

---

## The kit

<cards columns="3">
<card title="The notebook">A5, sewn binding, dot grid. Lies flat, takes a soaking.</card>
<card title="The pencil" highlight>HB, sharpened at both ends. It writes in the rain, which ink will not.</card>
<card title="The index">The last eight pages, ruled into two columns before the first entry.</card>
</cards>

Typing it up afterwards is the easy part:

```bash
# one file per day, named by date
mkdir -p journal/2026
echo "# $(date +%F)" > journal/2026/$(date +%F).md
```

<choices>
<choice label="By hand">Slower, but the act of writing is half of the remembering.</choice>
<choice label="Typed">Searchable, and easy to share; type it up the same evening.</choice>
</choices>

<reveal label="A note on lost notebooks">
Write your name and a phone number on the inside cover, and the words *reward if
found*. Two of the three notebooks that went missing came back.
</reveal>
