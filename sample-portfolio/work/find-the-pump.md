---
slideshow: true
scroll: true
trail: true
scenery: snow, python
scenery-time: night to dawn
transition: parallax
---

<slide name="03:07" side="left" landmark="pump" />

# Find the pump

At 03:07 on a Tuesday in March 2024, builds stopped for every customer of Cairn. Forty-one services were raising alarms at once.

Each team could see that its own service was failing. None of them could see why.

---

<slide name="The map" />

<left-right ratio="5:6" align="center">
<left>

## Draw it

So we stopped reading dashboards and drew a map. Every failed request became a mark at the door of its service, and every service was placed by what it was *waiting for*.

It took twenty minutes. Billing, login and search had nothing in common except one corner.

</left>
<right>

![A street map of services. Failed requests, drawn as black bars, crowd around one connection pool named exports.](../media/outage-map.svg)

</right>
</left-right>

---

<slide name="The cause" />

## Twenty connections, all on hold

A nightly export opened a transaction, then called a partner's server from inside it. That night the partner was slow. Twenty exports held all twenty connections, and everyone else queued behind them until they timed out.

```python
with Session(engine) as session, session.begin():
    for build in session.scalars(pending):
        httpx.post(EXPORT_URL, json=build.summary(), timeout=30)   # holds a connection
        build.exported = True
```

---

<slide name="The fix" />

## Take off the handle

Read, let go of the connection, make the calls, then come back and write.

```python
with Session(engine) as session:
    batch = [(b.id, b.summary()) for b in session.scalars(pending)]

sent = [build_id for build_id, body in batch if post(body)]        # holds nothing

with Session(engine) as session, session.begin():
    session.execute(update(Build).where(Build.id.in_(sent)).values(exported=True))
```

An export can now be sent twice if we crash between the calls and the write, so each one carries its build's id and the partner ignores repeats.

---

<slide name="Since then" side="left" />

## What stayed

- PostgreSQL now ends any transaction that sits idle for ten seconds.
- A lint rule fails the build when a network call appears inside a transaction. It found six more.
- We draw the map first. The next two incidents took nine and fourteen minutes to place.

<signpost>
<sign to="forecast.md" title="A forecast people trusted" time="2 min" />
<sign to="../traverse.md" title="Back to the traverse" side="left" />
</signpost>
