"""Mock LLM client for testing the pipeline without an API key.

Returns realistic hardcoded JSON responses based on which agent is calling,
detected via the system prompt content.
"""

import json
import logging

from .base import LLMClient

logger = logging.getLogger(__name__)

_TRANSCRIPT_RESPONSE = json.dumps({
    "transcript": (
        "Speaker 1: Hey team, let's talk about the Eventify app. Users have been asking "
        "for a way to search and filter events.\n"
        "Speaker 2: Yeah, right now the events page just dumps everything. We need a search "
        "bar at the top that filters by title.\n"
        "Speaker 1: Agreed. We should also add a backend endpoint so the filtering happens "
        "server-side with a query parameter.\n"
        "Speaker 3: I can handle the backend. We just need a query param on GET /events "
        "and filter the JSON data.\n"
        "Speaker 2: And I'll add the search input on the frontend EventsPage.\n"
        "Speaker 1: Perfect. Let's get this done this sprint."
    ),
    "speakerMap": {
        "Speaker 1": "Alice (Tech Lead)",
        "Speaker 2": "Bob (Frontend Engineer)",
        "Speaker 3": "Charlie (Backend Engineer)",
    },
    "actionItems": [
        "Charlie to add search query parameter support to GET /events endpoint",
        "Bob to add search input component on the EventsPage",
        "Bob to pass search term to the loader and update the fetch URL",
    ],
})

_REQUIREMENTS_RESPONSE = json.dumps({
    "title": "Add Event Search and Filter Feature",
    "description": (
        "Add the ability to search and filter events by title. The backend GET /events "
        "endpoint should accept an optional 'search' query parameter and return only "
        "matching events. The frontend EventsPage should display a search input that "
        "filters events as the user types."
    ),
    "priority": "MEDIUM",
    "acceptanceCriteria": [
        "GET /events?search=term returns only events whose title contains the search term (case-insensitive)",
        "EventsPage displays a search input above the events list",
        "Typing in the search input filters the displayed events",
        "Empty search shows all events",
    ],
})

_MAILING_RESPONSE = json.dumps({
    "subject": "PR Approved: Add Event Search and Filter Feature — Eventify",
    "body": (
        "Hi,\n\n"
        "A pull request for the Eventify project has been reviewed and approved.\n\n"
        "Feature: Add Event Search and Filter\n\n"
        "Summary of changes:\n"
        "- Backend: GET /events now accepts an optional ?search= query param for case-insensitive title filtering\n"
        "- Backend: Updated data layer with a new getAll(search) parameter\n"
        "- Frontend: EventsPage now includes a search input that filters events in real-time\n\n"
        "Please review the PR and merge if everything looks good.\n\n"
        "Best regards,\nCascadeAI Pipeline"
    ),
})

_CODING_RESPONSE = json.dumps({
    "branchName": "feature/event-search-filter",
    "diffSummary": (
        "Added search query parameter support to GET /events backend endpoint. "
        "Updated event data layer to filter by title. "
        "Added search input to the frontend EventsPage component."
    ),
    "prTitle": "feat: add event search and filter by title",
    "prBody": (
        "## Summary\n"
        "Adds the ability to search and filter events by title across the full stack.\n\n"
        "### Backend\n"
        "- `server/data/event.js`: `getAll()` now accepts an optional `search` param and "
        "filters events by case-insensitive title match\n"
        "- `server/routes/events.js`: `GET /events` reads `req.query.search` and passes it "
        "to `getAll()`\n\n"
        "### Frontend\n"
        "- `client/src/pages/EventsPage.js`: Added a search input with `useSearchParams` "
        "that updates the URL and re-fetches filtered events\n\n"
        "## Acceptance Criteria\n"
        "- [x] GET /events?search=term returns matching events\n"
        "- [x] Search input displayed above events list\n"
        "- [x] Empty search returns all events"
    ),
    "filesChanged": [
        {
            "path": "server/data/event.js",
            "content": (
                'const { v4: generateId } = require("uuid");\n'
                'const { NotFoundError } = require("../util/errors");\n'
                'const { readData, writeData } = require("./util");\n'
                "\n"
                "async function getAll(search) {\n"
                "  const storedData = await readData();\n"
                "  if (!storedData.events) {\n"
                '    throw new NotFoundError("Could not find any events.");\n'
                "  }\n"
                "  let events = storedData.events;\n"
                "  if (search && search.trim() !== '') {\n"
                "    const term = search.toLowerCase();\n"
                "    events = events.filter(ev => ev.title.toLowerCase().includes(term));\n"
                "  }\n"
                "  return events;\n"
                "}\n"
                "\n"
                "async function get(id) {\n"
                "  const storedData = await readData();\n"
                "  if (!storedData.events || storedData.events.length === 0) {\n"
                '    throw new NotFoundError("Could not find any events.");\n'
                "  }\n"
                '  const event = storedData.events.find((ev) => ev.id === id);\n'
                "  if (!event) {\n"
                '    throw new NotFoundError("Could not find event for id " + id);\n'
                "  }\n"
                "  return event;\n"
                "}\n"
                "\n"
                "async function add(data) {\n"
                "  const storedData = await readData();\n"
                "  storedData.events.unshift({ ...data, id: generateId() });\n"
                "  await writeData(storedData);\n"
                "}\n"
                "\n"
                "async function replace(id, data) {\n"
                "  const storedData = await readData();\n"
                "  if (!storedData.events || storedData.events.length === 0) {\n"
                '    throw new NotFoundError("Could not find any events.");\n'
                "  }\n"
                '  const index = storedData.events.findIndex((ev) => ev.id === id);\n'
                "  if (index < 0) {\n"
                '    throw new NotFoundError("Could not find event for id " + id);\n'
                "  }\n"
                "  storedData.events[index] = { ...data, id };\n"
                "  await writeData(storedData);\n"
                "}\n"
                "\n"
                "async function remove(id) {\n"
                "  const storedData = await readData();\n"
                '  const updatedData = storedData.events.filter((ev) => ev.id !== id);\n'
                "  await writeData({ events: updatedData, users: storedData.users });\n"
                "}\n"
                "\n"
                "exports.getAll = getAll;\n"
                "exports.get = get;\n"
                "exports.add = add;\n"
                "exports.replace = replace;\n"
                "exports.remove = remove;\n"
            ),
        },
        {
            "path": "server/routes/events.js",
            "content": (
                'const express = require("express");\n'
                'const { getAll, get, add, replace, remove } = require("../data/event");\n'
                'const { isAuth } = require("../util/auth");\n'
                "const {\n"
                "  isValidText,\n"
                "  isValidDate,\n"
                "  isValidImageUrl,\n"
                '} = require("../util/validation");\n'
                "\n"
                "const router = express.Router();\n"
                "\n"
                'router.get("/", async (req, res, next) => {\n'
                "  try {\n"
                "    const search = req.query.search || '';\n"
                "    const events = await getAll(search);\n"
                "    setTimeout(() => {\n"
                "      res.json({ events: events });\n"
                "    }, 2000);\n"
                "  } catch (error) {\n"
                "    next(error);\n"
                "  }\n"
                "});\n"
                "\n"
                'router.get("/:id", async (req, res, next) => {\n'
                "  try {\n"
                "    const event = await get(req.params.id);\n"
                "    res.json({ event: event });\n"
                "  } catch (error) {\n"
                "    next(error);\n"
                "  }\n"
                "});\n"
                "\n"
                'router.post("/", isAuth, async (req, res, next) => {\n'
                "  const data = req.body;\n"
                "  let errors = {};\n"
                "  if (!isValidText(data.title)) { errors.title = 'Invalid title.'; }\n"
                "  if (!isValidText(data.description)) { errors.description = 'Invalid description.'; }\n"
                "  if (!isValidDate(data.date)) { errors.date = 'Invalid date.'; }\n"
                "  if (!isValidImageUrl(data.image)) { errors.image = 'Invalid image.'; }\n"
                "  if (Object.keys(errors).length > 0) {\n"
                "    return res.status(422).json({\n"
                '      message: "Adding the event failed due to validation errors.",\n'
                "      errors,\n"
                "    });\n"
                "  }\n"
                "  try {\n"
                "    await add(data);\n"
                '    res.status(201).json({ message: "Event saved.", event: data });\n'
                "  } catch (error) {\n"
                "    next(error);\n"
                "  }\n"
                "});\n"
                "\n"
                'router.patch("/:id", isAuth, async (req, res, next) => {\n'
                "  const data = req.body;\n"
                "  let errors = {};\n"
                "  if (!isValidText(data.title)) { errors.title = 'Invalid title.'; }\n"
                "  if (!isValidText(data.description)) { errors.description = 'Invalid description.'; }\n"
                "  if (!isValidDate(data.date)) { errors.date = 'Invalid date.'; }\n"
                "  if (!isValidImageUrl(data.image)) { errors.image = 'Invalid image.'; }\n"
                "  if (Object.keys(errors).length > 0) {\n"
                "    return res.status(422).json({\n"
                '      message: "Updating the event failed due to validation errors.",\n'
                "      errors,\n"
                "    });\n"
                "  }\n"
                "  try {\n"
                "    await replace(req.params.id, data);\n"
                '    res.json({ message: "Event updated.", event: data });\n'
                "  } catch (error) {\n"
                "    next(error);\n"
                "  }\n"
                "});\n"
                "\n"
                'router.delete("/:id", isAuth, async (req, res, next) => {\n'
                "  try {\n"
                "    await remove(req.params.id);\n"
                '    res.json({ message: "Event deleted." });\n'
                "  } catch (error) {\n"
                "    next(error);\n"
                "  }\n"
                "});\n"
                "\n"
                "module.exports = router;\n"
            ),
        },
        {
            "path": "client/src/pages/EventsPage.js",
            "content": (
                'import { Suspense } from "react";\n'
                'import { useLoaderData, defer, Await, useSearchParams } from "react-router-dom";\n'
                'import EventsList from "../components/EventsList";\n'
                'import { host } from "../api/host";\n'
                "\n"
                "function EventsPage() {\n"
                "  const { events } = useLoaderData();\n"
                "  const [searchParams, setSearchParams] = useSearchParams();\n"
                "  const searchTerm = searchParams.get('search') || '';\n"
                "\n"
                "  function handleSearch(e) {\n"
                "    const value = e.target.value;\n"
                "    if (value) {\n"
                "      setSearchParams({ search: value });\n"
                "    } else {\n"
                "      setSearchParams({});\n"
                "    }\n"
                "  }\n"
                "\n"
                "  return (\n"
                "    <>\n"
                '      <div style={{ padding: "1rem 2rem" }}>\n'
                "        <input\n"
                '          type="text"\n'
                '          placeholder="Search events by title..."\n'
                "          value={searchTerm}\n"
                "          onChange={handleSearch}\n"
                "          style={{\n"
                '            width: "100%",\n'
                '            padding: "0.75rem 1rem",\n'
                '            fontSize: "1.1rem",\n'
                '            borderRadius: "6px",\n'
                '            border: "1px solid #ccc",\n'
                '            outline: "none",\n'
                "          }}\n"
                "        />\n"
                "      </div>\n"
                '      <Suspense fallback={<p style={{ textAlign: "center" }}>Loading...</p>}>\n'
                "        <Await resolve={events}>\n"
                "          {(loadedEvents) => <EventsList events={loadedEvents} />}\n"
                "        </Await>\n"
                "      </Suspense>\n"
                "    </>\n"
                "  );\n"
                "}\n"
                "\n"
                "export default EventsPage;\n"
                "\n"
                "async function utilLoader(search) {\n"
                "  const url = search\n"
                "    ? `${host}/events/?search=${encodeURIComponent(search)}`\n"
                "    : `${host}/events/`;\n"
                "  const response = await fetch(url);\n"
                "  if (!response.ok) {\n"
                '    throw new Error("Could not fetch events.");\n'
                "  }\n"
                "  const resData = await response.json();\n"
                "  return resData.events;\n"
                "}\n"
                "\n"
                "export function loader({ request }) {\n"
                "  const url = new URL(request.url);\n"
                "  const search = url.searchParams.get('search') || '';\n"
                "  return defer({\n"
                "    events: utilLoader(search),\n"
                "  });\n"
                "}\n"
            ),
        },
    ],
})


class MockLLMClient(LLMClient):
    def complete(
        self,
        system_prompt: str,
        user_message: str,
        temperature: float = 0.3,
        max_tokens: int = 4096,
    ) -> str:
        prompt_lower = system_prompt.lower()

        if "requirements analyst" in prompt_lower:
            logger.info("[MockLLM] Returning requirements response")
            return _REQUIREMENTS_RESPONSE
        elif "software engineer" in prompt_lower or "code changes" in prompt_lower:
            logger.info("[MockLLM] Returning coding response")
            return _CODING_RESPONSE
        elif "technical writer" in prompt_lower or "email" in prompt_lower:
            logger.info("[MockLLM] Returning mailing response")
            return _MAILING_RESPONSE
        elif "transcript" in prompt_lower:
            logger.info("[MockLLM] Returning transcript response")
            return _TRANSCRIPT_RESPONSE
        else:
            logger.warning("[MockLLM] Unknown agent prompt, returning transcript response as fallback")
            return _TRANSCRIPT_RESPONSE
