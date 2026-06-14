import { type ReactNode } from 'react'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-black text-[#1d1c1d] tracking-tight">{title}</h2>
      <div className="mt-3 space-y-4 text-[15px] leading-7 text-[#3c3b3c]">
        {children}
      </div>
    </section>
  )
}

export default function About() {
  return (
    <div className="flex-1 overflow-y-auto bg-[#f8f8f8]">
      {/* Hero */}
      <header className="bg-[#3f0e40] text-white">
        <div className="max-w-2xl mx-auto px-6 py-12">
          <p className="text-[#cfc3d0] text-xs font-bold uppercase tracking-[0.2em]">
            About this project
          </p>
          <h1 className="mt-3 text-4xl sm:text-5xl font-black tracking-tight leading-tight">
            Structured Later
          </h1>
          <p className="mt-4 text-lg text-[#e8e0e9] leading-7">
            A small redesign of Slack&rsquo;s &ldquo;Later&rdquo; that lets you sort saved
            messages into the buckets you already keep in your head.
          </p>
        </div>
      </header>

      {/* Body */}
      <article className="max-w-2xl mx-auto px-6 py-10 space-y-9">
        <Section title="The problem with Later">
          <p className="text-lg leading-8 text-[#1d1c1d]">
            I save Slack messages constantly, and I almost never return to the Later list to find
            them. When I need one, I search the channel instead.
          </p>
          <p>
            That&rsquo;s the tell &mdash; if the dedicated &ldquo;come back to this&rdquo; surface
            loses to plain search, it isn&rsquo;t doing its job. Later collapses everything into a
            single flat list, so a message I want to reply to this afternoon sits beside an
            article I&rsquo;ll read next week and a bug I&rsquo;m tracking for a teammate. They
            share nothing but the fact that I saved them, and every time I open the list I have to
            re-sort it in my head. Past a handful of items, it stops being worth opening.
          </p>
        </Section>

        <Section title="The approach">
          <p>
            People don&rsquo;t think of saved messages as one big pile. They think in contexts
            &mdash; this is for a project, this is to read, this is waiting on someone. So the fix
            is to let them write those contexts down.
          </p>
          <p>
            <strong className="text-[#1d1c1d]">Structured Later adds tabs inside Later.</strong>{' '}
            A default &ldquo;In Progress&rdquo; tab works exactly like today, and you can add your
            own &mdash; &ldquo;Bug Fixes,&rdquo; &ldquo;Hiring,&rdquo; &ldquo;Client Work&rdquo;
            &mdash; whenever your queue gets busy enough to want them. Moving a message is a quick
            drag onto a tab, or a menu click. If a tab gets long, you can cluster messages into
            collapsible groups inside it.
          </p>
          <p>
            A few small choices keep it feeling like Slack rather than a project tool: saving
            stays one click and you sort later, never up front; each message lives in exactly one
            tab, so there&rsquo;s no &ldquo;which copy is real&rdquo; confusion; and if you never
            make a second tab, nothing changes for you. The feature stays invisible until you ask
            for it.
          </p>
        </Section>

        <Section title="What I deliberately left out">
          <p>
            The hard part wasn&rsquo;t deciding what to add &mdash; it was deciding what to skip
            so the feature stays simple. So, on purpose: no due dates or reminders (Slack already
            has those), no assignees, no nested folders, and no AI that sorts your messages for
            you.
          </p>
          <p>
            That last one was tempting, but a wrong guess costs more attention than it saves, and
            it quietly erodes the sense that the list is yours. I left out a search box inside
            Later too &mdash; if you have to search your own saved messages, the organizing has
            already failed. The bet running through all of it: a little structure beats a little
            magic.
          </p>
        </Section>

        <Section title="How I used AI">
          <p>
            AI was part of the whole process, not just the coding. After I identified the problem,
            I used it to scope the solution &mdash; testing &ldquo;fix Later&rdquo; against how
            comparable tools handle saved-item overload until it settled into something
            constrained enough to fit Slack but complete enough to demo &mdash; and to work
            through the research, the spec, and the build plan.
          </p>
          <p>
            During implementation I leaned on it heavily for the code itself: component structure,
            the API layer, the drag-and-drop logic, and this writeup. It let me move quickly and
            spend more of my time on direction than on typing.
          </p>
          <p>
            To keep that pace from getting sloppy, I ran the project like a team effort even
            though it was just me &mdash; a Kanban board of scoped tickets, each documented and
            reviewed before merging. That structure is what kept the AI-written code maintainable:
            small reviewable increments, a record of why each decision was made, and a consistent
            quality bar.
          </p>
          <p>
            I stayed responsible for the calls that mattered &mdash; which problem to solve and
            what to leave out &mdash; while using AI to move faster on everything around them.
          </p>
        </Section>

        <p className="border-t border-gray-200 pt-6 text-[15px] leading-7 text-[#3c3b3c]">
          A quick note on scope: this is a prototype, so messages are sample data and everything
          resets when the server restarts. The point was to get the organizing-and-finding loop
          right, not to ship a finished product.
        </p>
      </article>
    </div>
  )
}
