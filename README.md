# Structured Later for Slack Messages

A lightweight redesign of Slack’s “Later” feature that introduces contextual organization through user-defined tabs. This project explores how saved messages can better reflect users’ mental models without turning Slack into a full task management system.

---

## Overview

Slack’s current “Later” feature provides a single flat queue for saved messages. While useful for lightweight bookmarking, it does not scale well as users accumulate saved items across multiple projects, tasks, and contexts.

This redesign introduces **Contextual Tabs**, allowing users to organize saved messages into multiple parallel categories (e.g. “Bug Fixes”, “Hiring”, “Reading”, “Client Follow-ups”) while preserving Slack’s simplicity and speed.

The goal is not to build a task manager, but to improve how users retrieve and manage saved messages at scale.

---

## Problem

Users frequently save Slack messages for later action, but the current experience has limitations:

- All saved messages live in a single undifferentiated list
- Users must manually scan and mentally categorize messages
- There is no native support for grouping by context (project, urgency, topic)
- Retrieval becomes inefficient as saved message volume increases
- Users often maintain external tracking systems (notes, to-do apps)

### Core Insight

Users do not think of saved messages as one linear queue. Instead, they organize them into **parallel contexts**, such as:

- Projects
- Action items
- References
- Waiting on responses
- Ideas

Slack does not currently support this mental model.

---

## Goals

### Primary Goals

- Introduce lightweight contextual organization for saved messages
- Improve retrieval speed and clarity of saved items
- Preserve Slack’s simplicity and low cognitive load

### Secondary Goals

- Enable fast reorganization of saved messages
- Support lightweight grouping within contexts
- Maintain Slack’s “save and forget” frictionless behavior

---

## Non-Goals

This project explicitly avoids turning Slack into a full task management system.

- No deadlines or due dates
- No task assignment or ownership tracking
- No dependency graphs
- No complex nested folder systems
- No AI-driven automation or classification

---

## Proposed Solution

### Contextual Tabs for “Later”

The redesigned “Later” feature introduces **user-defined tabs (contexts)** that allow saved messages to be organized into multiple parallel streams.

Each tab represents a user-defined category such as:
- “Bug Fixes”
- “Hiring”
- “Client Work”
- “Reading List”
- “Ideas”

A default **”In Progress”** tab holds all saved messages that haven't been organized into a custom tab yet — matching Slack's existing “In Progress” view.

---

## User Experience

### Saving a Message

**Current Flow:**
- Click “Save for Later”
- Message is added to a single global list

**New Flow:**
- Click “Save”
- Message is saved into:
  - The default “In Progress” tab, or
  - The last-used tab, or
  - A selected tab via quick picker

---

### Creating Tabs

Users can:
- Create a new tab (context)
- Rename or delete tabs
- Reorder tabs in the interface

Tabs are lightweight and user-specific.

---

### Viewing Saved Messages

Each tab contains a flat list of saved messages:

- Message preview
- Sender and channel metadata
- Timestamp
- Thread reference (if applicable)

No hierarchical folder structure is introduced.

---

### Moving Messages Between Tabs

Users can reorganize messages via:

- Dragging a message onto a tab header (quick move)
- “Move to tab” action in message menu

This enables fast, low-friction reclassification.

---

### Optional Grouping (Within Tabs)

Within a tab, messages may be optionally grouped into **collapsible clusters** based on shared context signals such as:

- Same channel
- Same thread origin
- Keyword similarity

These groupings are:
- Automatically generated
- Non-editable by default
- Intended only to reduce visual clutter at scale

---

## UI Structure

### Layout

- **Left Sidebar:** Context Tabs
- **Main Panel:** Saved messages for selected tab
- **Top Bar:** Tab name, create tab button, search

---

### Tabs (Contexts)

Tabs function as:
- Primary navigation within “Later”
- Organizational buckets for saved messages

Interaction:
- Click to switch context
- Drag message onto tab to move it

---

### Message Cards

Each saved message displays:

- Sender
- Channel name
- Message preview
- Timestamp

Actions:
- Open in thread
- Move to tab
- Remove from Later

---

## Design Principles

### 1. Preserve Slack Simplicity
The feature must remain lightweight and not introduce workflow complexity.

### 2. Match User Mental Models
Users already categorize saved messages mentally. This system externalizes that structure.

### 3. Optimize for Speed
All core actions should be achievable with minimal interaction:
- 1 click to save
- 1 click to switch tabs
- 1 drag to reorganize

### 4. Avoid Over-Engineering
This is not a task management system. It intentionally excludes:
- scheduling
- assignments
- automation rules
- complex hierarchy

---

## Expected Benefits

### Improved Retrieval
Users can quickly locate saved messages by context rather than scanning a flat list.

### Reduced Cognitive Load
Instead of maintaining mental categories externally, users can offload organization into Slack.

### Better Alignment With Real Usage
Reflects how users naturally think about saved messages (by project or intent).

### Increased Feature Adoption
More structured organization makes “Later” more useful at scale.

---

## Edge Cases

- Messages belong to only one tab at a time to avoid duplication complexity
- Deleting a tab moves messages back to default “In Progress”
- Search operates across all tabs
- Tabs are user-level only (not shared across workspace members)

---

## Future Enhancements (Out of Scope)

- Shared contexts for teams
- Smart tagging or AI-assisted grouping
- Reminder integration for stale saved messages
- Keyboard-first navigation for power users
- Mobile swipe-based tab switching

---

## Summary

This project redesigns Slack’s “Later” feature into a **context-aware organization system** using lightweight tabs. The goal is to improve usability and retrieval without introducing the complexity of full task management tools.

It aligns saved message organization with real user behavior while preserving Slack’s core principles of speed and simplicity.
