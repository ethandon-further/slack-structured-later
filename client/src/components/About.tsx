import { type ReactNode } from 'react'

type SectionProps = {
  index: number
  id: string
  title: string
  children: ReactNode
}

function Section({ index, id, title, children }: SectionProps) {
  return (
    <section id={id} className="scroll-mt-6">
      <div className="flex items-baseline gap-3">
        <span className="text-[#e01e5a] font-mono text-sm font-bold tabular-nums pt-0.5">
          {String(index).padStart(2, '0')}
        </span>
        <h2 className="text-2xl font-black text-[#1d1c1d] tracking-tight">{title}</h2>
      </div>
      <div className="mt-4 pl-0 sm:pl-8 space-y-4 text-[15px] leading-7 text-[#3c3b3c]">
        {children}
      </div>
    </section>
  )
}

function Lead({ children }: { children: ReactNode }) {
  return <p className="text-lg leading-8 text-[#1d1c1d]">{children}</p>
}

const SECTIONS = [
  { id: 'summary', label: 'Executive Summary' },
  { id: 'discovery', label: 'Problem Discovery' },
  { id: 'insights', label: 'User Insights' },
  { id: 'goals', label: 'Design Goals' },
  { id: 'solution', label: 'Solution Overview' },
  { id: 'decisions', label: 'Key Design Decisions' },
  { id: 'alternatives', label: 'Alternatives Considered' },
  { id: 'tradeoffs', label: 'Tradeoffs & Constraints' },
  { id: 'success', label: 'Measuring Success' },
  { id: 'ai', label: 'AI-Assisted Workflow' },
  { id: 'conclusion', label: 'Conclusion' },
]

export default function About() {
  return (
    <div className="flex-1 overflow-y-auto bg-[#f8f8f8]">
      {/* Hero */}
      <header className="bg-[#3f0e40] text-white">
        <div className="max-w-3xl mx-auto px-6 py-12">
          <p className="text-[#cfc3d0] text-xs font-bold uppercase tracking-[0.2em]">
            Product &amp; Design Report
          </p>
          <h1 className="mt-3 text-4xl sm:text-5xl font-black tracking-tight leading-tight">
            Structured Later
          </h1>
          <p className="mt-4 text-lg text-[#e8e0e9] leading-7 max-w-xl">
            A focused redesign of Slack&rsquo;s &ldquo;Later&rdquo; that lets saved messages
            be organized into the parallel contexts people already keep in their heads.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-[#cfc3d0]">
            <span>Prototype &amp; brief</span>
            <span aria-hidden>&middot;</span>
            <span>Feature: Slack &ldquo;Later&rdquo;</span>
            <span aria-hidden>&middot;</span>
            <span>Ethan Don</span>
          </div>
        </div>
      </header>

      {/* Table of contents */}
      <div className="max-w-3xl mx-auto px-6 pt-8">
        <nav className="rounded-lg border border-gray-200 bg-white px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#616061]">Contents</p>
          <ol className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="flex items-baseline gap-2 text-[#1264a3] hover:underline"
                >
                  <span className="font-mono text-xs text-[#9a999a] tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {s.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* Body */}
      <article className="max-w-3xl mx-auto px-6 py-10 space-y-12">
        <Section index={1} id="summary" title="Executive Summary">
          <Lead>
            Slack&rsquo;s &ldquo;Later&rdquo; turns every saved message into a single
            undifferentiated queue. That works for a handful of bookmarks and quietly breaks
            once saving becomes a habit &mdash; the list grows faster than anyone&rsquo;s
            ability to scan it, so people stop trusting it and move their real follow-ups into
            notes apps and DMs-to-self.
          </Lead>
          <p>
            <strong>Structured Later</strong> adds one primitive: user-defined tabs that sit
            inside Later. A default &ldquo;In Progress&rdquo; tab preserves today&rsquo;s
            behavior exactly, and users can create contexts like &ldquo;Bug Fixes&rdquo; or
            &ldquo;Hiring&rdquo; when &mdash; and only when &mdash; their queue earns it. Moving
            a message is a drag onto a tab or a menu action. Within a tab, messages can be
            collected into lightweight, collapsible groups.
          </p>
          <p>
            The deliberate restraint is the point. This is not a task manager: no due dates, no
            assignees, no nesting, no automation. The bet is that the missing piece in Later
            isn&rsquo;t intelligence &mdash; it&rsquo;s structure that mirrors how people already
            sort their work.
          </p>
        </Section>

        <Section index={2} id="discovery" title="Problem Discovery">
          <p>
            The starting observation is personal and, I&rsquo;d argue, common: I save Slack
            messages constantly, and I almost never go back to the Later list to find them.
            When I need something I&rsquo;ve saved, I search the original channel instead. That
            is a tell &mdash; if the dedicated &ldquo;come back to this&rdquo; surface loses to
            full-text search, the surface isn&rsquo;t doing its job.
          </p>
          <p>
            Digging into why, the failure isn&rsquo;t that Later lacks features. It&rsquo;s that
            it has exactly one bucket. A message I saved to reply to this afternoon sits next to
            a design doc I want to read next week and a bug I&rsquo;m tracking for a teammate.
            They share a list but nothing else &mdash; different urgency, different intent,
            different lifespan. The flat queue forces re-triage every single time it&rsquo;s
            opened, because the structure that would make it scannable lives only in the
            user&rsquo;s head.
          </p>
          <p>
            That reframes the problem from &ldquo;Later needs more power&rdquo; to &ldquo;Later
            discards the organization users have already done mentally.&rdquo; The redesign is an
            attempt to let them write that organization down.
          </p>
        </Section>

        <Section index={3} id="insights" title="User Insights">
          <p>Three behavioral patterns shaped the design more than any UI consideration:</p>
          <ul className="space-y-3 list-none">
            <li>
              <strong className="text-[#1d1c1d]">People sort by intent, not by source.</strong>{' '}
              A saved message is really a stand-in for an action &mdash; reply, read, follow up,
              keep for reference. Channel and sender are how Slack files things; intent is how
              users retrieve them.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Saving must stay frictionless.</strong> The
              value of Later is that it&rsquo;s a one-click &ldquo;deal with this later.&rdquo;
              Any redesign that asks &ldquo;which tab?&rdquo; at save time taxes the most
              frequent action and will be abandoned.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Organization is bursty.</strong> Users
              don&rsquo;t file as they save; they let a queue accumulate and then tidy it in a
              short, deliberate pass. The tool should make that cleanup pass fast, not push
              organization into the moment of capture.
            </li>
          </ul>
          <p>
            These are observed tendencies from my own use and the way comparable
            &ldquo;inbox&rdquo; tools (read-later apps, email triage) get used &mdash; not survey
            data. I&rsquo;ve treated them as hypotheses the design should be able to support, not
            as proven facts. See{' '}
            <a href="#success" className="text-[#1264a3] hover:underline">Measuring Success</a>{' '}
            for how I&rsquo;d test them.
          </p>
        </Section>

        <Section index={4} id="goals" title="Design Goals">
          <ul className="space-y-2">
            <li>
              <strong className="text-[#1d1c1d]">Externalize the user&rsquo;s mental
              model.</strong> Let people name and keep the contexts they already think in.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Protect the capture path.</strong> Saving stays
              one click; categorization is always optional and always deferred.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Make reorganization cheap.</strong> Moving a
              message between contexts should cost a single drag or one menu click.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Feel like Slack.</strong> A native extension a
              user wouldn&rsquo;t be surprised to find shipped &mdash; not a second product
              bolted on.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Stay below the task-manager line.</strong> When
              a feature would add power at the cost of simplicity, the default answer is no.
            </li>
          </ul>
        </Section>

        <Section index={5} id="solution" title="Solution Overview">
          <p>
            Later gains a row of <strong>tabs</strong>. Each tab is a user-defined context that
            holds a flat list of saved messages. The behavior is built around a few decisions
            that keep it lightweight:
          </p>
          <ul className="space-y-2">
            <li>
              A default <strong>&ldquo;In Progress&rdquo;</strong> tab catches everything saved
              the normal way. A user who never makes a second tab has the experience they have
              today &mdash; the feature is invisible until invited.
            </li>
            <li>
              <strong>Custom tabs</strong> (&ldquo;Bug Fixes,&rdquo; &ldquo;Hiring,&rdquo;
              &ldquo;Client Work&rdquo;) are created, renamed, and deleted by the user. Deleting
              a tab returns its messages to the default rather than destroying them.
            </li>
            <li>
              <strong>Moving</strong> a message is a drag onto a tab header or a &ldquo;Move
              to&rdquo; menu action. Reclassification is meant to be the cheapest interaction in
              the feature.
            </li>
            <li>
              <strong>Optional groups</strong> inside a tab let users cluster related messages
              into collapsible sections &mdash; structure for when a single tab itself gets
              long, without introducing real folder hierarchy.
            </li>
          </ul>
          <p>
            Notably absent is in-feature search. Slack already has strong global and channel
            search, and adding a second search box inside Later would compete with it rather
            than complement it. The thesis here is that the queue should be{' '}
            <em>scannable by structure</em> &mdash; if you have to search your own saved
            messages, the organization has already failed. Search stayed out on purpose so the
            feature kept its focus on contexts, not on retrieval mechanics.
          </p>
          <p>
            A message lives in exactly one tab at a time. That single constraint removes a large
            class of complexity &mdash; sync conflicts, duplicate counts, &ldquo;which copy is
            real&rdquo; &mdash; and matches the mental model of moving a physical note from one
            pile to another.
          </p>
        </Section>

        <Section index={6} id="decisions" title="Key Design Decisions">
          <p>
            <strong className="text-[#1d1c1d]">Tabs, not folders.</strong> Tabs are flat,
            visible, and switch in one click. Folders imply hierarchy, nesting, and a navigation
            cost that grows with depth. A flat set of named contexts covers the real need
            &mdash; parallel buckets &mdash; without the tree.
          </p>
          <p>
            <strong className="text-[#1d1c1d]">Categorize on cleanup, not on save.</strong> The
            design deliberately keeps the save action a single click and defers sorting to a
            later pass &mdash; messages land in the default tab and are organized when the user
            chooses to, never as a tax on capture. (In this prototype messages start pre-saved
            from seed data, so the save path itself is out of scope &mdash; the focus is the
            organize-and-retrieve loop.)
          </p>
          <p>
            <strong className="text-[#1d1c1d]">Drag-and-drop as a first-class move.</strong>{' '}
            Dragging a card onto a tab is the most direct expression of &ldquo;this belongs over
            there.&rdquo; It&rsquo;s worth the engineering cost over a menu-only approach because
            reorganization is the core loop, and a menu makes the core loop feel like filing
            paperwork.
          </p>
          <p>
            <strong className="text-[#1d1c1d]">One tab per message.</strong> No multi-tagging.
            Tags are more expressive but force users to think in taxonomies and make every view a
            filter question. A single home per message keeps the model concrete.
          </p>
          <p>
            <strong className="text-[#1d1c1d]">Groups are user-made and optional.</strong> The
            earlier idea of auto-generated clusters was pulled back to manual, collapsible groups.
            Automatic grouping that guesses wrong is worse than no grouping &mdash; it adds a
            layer the user has to verify and correct. Manual groups only appear when a user
            decides a tab needs them.
          </p>
        </Section>

        <Section index={7} id="alternatives" title="Alternatives Considered">
          <p>
            <strong className="text-[#1d1c1d]">Tags / labels.</strong> A message could carry
            multiple labels and views could be filter queries. Rejected for the common case: it
            trades a concrete &ldquo;where is it&rdquo; for an abstract &ldquo;what matches,&rdquo;
            and most people don&rsquo;t maintain a clean label vocabulary.
          </p>
          <p>
            <strong className="text-[#1d1c1d]">AI auto-sorting.</strong> Saved messages could be
            classified into contexts automatically. Rejected as the headline feature: it&rsquo;s
            the kind of &ldquo;magic&rdquo; that&rsquo;s impressive in a demo and frustrating in
            daily use, because a wrong guess costs more attention than it saves, and it removes
            the sense of control that makes a personal queue trustworthy. It&rsquo;s noted as a
            possible <em>assist</em> later, never the foundation.
          </p>
          <p>
            <strong className="text-[#1d1c1d]">Due dates &amp; reminders.</strong> Slack already
            has reminders; rebuilding scheduling inside Later would blur two features and pull the
            product toward task management &mdash; explicitly out of scope.
          </p>
          <p>
            <strong className="text-[#1d1c1d]">Leave it alone, lean on search.</strong> The
            honest baseline. But search only helps when you remember what you saved; the queue&rsquo;s
            job is to resurface things you&rsquo;d otherwise forget. Tabs make the queue itself
            scannable, which search can&rsquo;t.
          </p>
        </Section>

        <Section index={8} id="tradeoffs" title="Tradeoffs &amp; Constraints">
          <p>
            <strong className="text-[#1d1c1d]">Simplicity over expressiveness.</strong> One tab
            per message and no nesting will frustrate power users with genuinely cross-cutting
            items. That&rsquo;s an accepted cost: the feature optimizes for the median user who
            wants a few clean buckets, not the edge case who wants a database.
          </p>
          <p>
            <strong className="text-[#1d1c1d]">A small management burden.</strong> Tabs are
            something users now have to create and prune. The mitigation is that the feature is
            opt-in &mdash; the default tab means doing nothing is a valid, complete experience.
          </p>
          <p>
            <strong className="text-[#1d1c1d]">Personal, not shared.</strong> Tabs are
            user-level. Shared team contexts are interesting but introduce permissions and sync
            questions that belong to a much larger effort. Scoping to one person keeps this a
            believable, shippable increment.
          </p>
          <p>
            <strong className="text-[#1d1c1d]">Prototype constraints.</strong> This build uses an
            in-memory JSON store (no database), no authentication, and seed-only messages
            &mdash; state resets on restart. Those are demo scoping choices to keep the focus on
            the interaction model, not production claims.
          </p>
        </Section>

        <Section index={9} id="success" title="Measuring Success">
          <p>
            The insights above are hypotheses. Here&rsquo;s how I&rsquo;d know if the feature
            actually works rather than just looking nice:
          </p>
          <ul className="space-y-2">
            <li>
              <strong className="text-[#1d1c1d]">Retrieval, not just creation.</strong> The
              meaningful metric is whether people <em>return to and act on</em> saved messages
              from Later &mdash; not how many tabs they make. Vanity would be tab counts; the
              real signal is reduced reliance on channel search to refind saved items.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Capture stays cheap.</strong> Save rate should
              be flat or up after launch. A drop would mean the redesign added perceived friction
              to the one action that must stay free.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Queue health.</strong> Are saved messages
              resolved or removed over time, or does the queue still rot &mdash; just in more
              buckets? Stale-item age is the test of whether structure changed behavior or just
              relocated the problem.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Adoption is permission-based.</strong> I&rsquo;d
              expect a minority to create custom tabs, and that&rsquo;s fine. Success is that the
              majority who don&rsquo;t are no worse off.
            </li>
          </ul>
        </Section>

        <Section index={10} id="ai" title="AI-Assisted Workflow">
          <p>
            AI was a collaborator across the process, with the judgment calls kept human. Roughly:
          </p>
          <ul className="space-y-2">
            <li>
              <strong className="text-[#1d1c1d]">Ideation.</strong> Pressure-testing the framing
              &mdash; was the real problem &ldquo;Later is flat,&rdquo; and what mental models
              competing tools assume &mdash; by arguing both sides quickly.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Research.</strong> Surveying how read-later and
              email-triage tools handle the same accumulation problem, to borrow what works and
              avoid their known traps.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Requirements refinement.</strong> Turning a
              loose idea into a scoped spec &mdash; an explicit non-goals list, edge cases like
              tab deletion, and the one-tab-per-message rule that simplified everything
              downstream.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Implementation planning.</strong> Sequencing the
              build into reviewable steps (read API before mutations, drag-and-drop after the
              static list) and choosing the stack.
            </li>
            <li>
              <strong className="text-[#1d1c1d]">Prototyping.</strong> Generating and iterating on
              the React/Tailwind UI, the Express API, and this report &mdash; tightening the loop
              between &ldquo;describe it&rdquo; and &ldquo;see it.&rdquo;
            </li>
          </ul>
          <p>
            What stayed with me: which problem was worth solving, where to draw the
            task-manager line, which alternatives to reject, and which tradeoffs to accept. AI
            widened the option space and sped up the build; the prioritization and the &ldquo;no&rdquo;s
            were the human contribution &mdash; and the &ldquo;no&rdquo;s are most of the design.
          </p>
        </Section>

        <Section index={11} id="conclusion" title="Conclusion">
          <p>
            Structured Later is intentionally a small idea executed carefully. It identifies a
            specific, relatable failure &mdash; a save surface people stop trusting because it
            can&rsquo;t be scanned &mdash; and addresses it with the least structure that could
            work: named contexts, cheap moves, optional grouping, and a default that changes
            nothing for those who want nothing changed.
          </p>
          <p>
            The hardest part wasn&rsquo;t deciding what to build. It was deciding what to leave
            out so the feature still feels like Slack. That restraint is the argument.
          </p>
        </Section>
      </article>
    </div>
  )
}
