<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import SiteShell from '@/components/site/SiteShell.vue'
import ThumbIcon from '@/components/site/ThumbIcon.vue'
import { SUBCLASSES, subclassPath } from '@/data/subclasses'
import { VOTES, VOTES_UPDATED, VOTE_PINNED, votePath } from '@/data/subclassVotes'
import { DISCORD } from '@/data/links'

type Votes = Record<string, { up: number; down: number }>

// The results of the subclass vote (Marco, 2026-12-07): most voted on top. Score = 👍 − 👎; on a tie, more 👍 first,
// then the order of the list. The order is the release order (Marco, 2026-12-08): the least voted come later, reworked or replaced.
// The pre-rendered page shows the static count from subclassVotes.ts; after load, the live count from Discord
// (functions/api/subclass-votes.ts, 2026-12-08) replaces it. If the API fails, the static count stays.
const votes = ref<Votes>(VOTES)
const liveAt = ref<Date | null>(null)

const ranked = computed(() =>
  SUBCLASSES.map((s, i) => {
    const v = votes.value[s.n] ?? { up: 0, down: 0 }
    return { ...s, ...v, score: v.up - v.down, i }
  }).sort((a, b) => b.score - a.score || b.up - a.up || a.i - b.i)
)
const counted = computed(() => liveAt.value !== null || VOTES_UPDATED !== '')
const countedLine = computed(() => {
  if (liveAt.value) {
    const hhmm = liveAt.value.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    return `Live from Discord, updated ${hhmm}.`
  }
  return VOTES_UPDATED !== '' ? `Votes counted on ${VOTES_UPDATED}.` : 'The first count is coming soon.'
})

onMounted(async () => {
  try {
    const r = await fetch('/api/subclass-votes', { headers: { Accept: 'application/json' } })
    if (!r.ok) return
    const data = (await r.json()) as { updated?: string; votes?: Votes }
    if (!data || typeof data.votes !== 'object' || data.votes === null) return
    const clean: Votes = {}
    for (const [n, v] of Object.entries(data.votes)) {
      const up = Number(v?.up), down = Number(v?.down)
      if (Number.isFinite(up) && Number.isFinite(down)) clean[n] = { up, down }
    }
    votes.value = clean
    const t = data.updated ? new Date(data.updated) : new Date()
    liveAt.value = Number.isNaN(t.getTime()) ? new Date() : t
  } catch {
    // Offline, preview without Functions, or a non-JSON answer: keep the static count.
  }
})
</script>

<template>
  <SiteShell
    title="New subclasses: the vote"
    :description="`${SUBCLASSES.length} new subclasses are coming to MasterAI. Your votes decide which ones arrive first. See the live ranking and vote on Discord.`"
  >
    <header class="page-head">
      <p class="eyebrow">Voting is open</p>
      <h1 class="page-title">The <span class="gold">Subclass</span> Vote</h1>
      <p class="page-intro">
        {{ SUBCLASSES.length }} new subclasses are on the forge, and you set the order. The most loved reach your table
        first; the ones with the fewest votes come later, and if one doesn't win you over, we rework it or replace it
        with something better. We'd rather build what you actually want to play, so upvote every one you like, and
        don't hold back on the thumbs down: it tells us what to fix.
      </p>
      <a :href="VOTE_PINNED" class="vote-btn">Vote on Discord</a>
      <p class="join">Not on our Discord yet? <a :href="DISCORD">Join the server first</a>, then vote.</p>
      <p class="updated">
        {{ countedLine }}
        Score = up votes minus down votes. Names may still change before release.
      </p>
    </header>

    <ol class="ranking">
      <!-- The name opens the subclass page, the votes open its Discord post (Marco, 2026-12-08). -->
      <li v-for="(s, k) in ranked" :key="s.n" class="row" :class="{ top: counted && k === 0 }">
        <RouterLink :to="subclassPath(s)" class="who-link">
          <span class="pos">{{ k + 1 }}</span>
          <img :src="s.image" :alt="`${s.name}, a new ${s.className.toLowerCase()} subclass`" loading="lazy" width="1024" height="1024" />
          <span class="who">
            <span class="cls">{{ s.className }}</span>
            <span class="name">{{ s.name }}</span>
          </span>
        </RouterLink>
        <a :href="votePath(s.n)" class="votes" :aria-label="`${s.name}: ${s.up} up, ${s.down} down. Vote on Discord`">
          <span class="up"><ThumbIcon /> {{ s.up }}</span>
          <span class="down"><ThumbIcon down /> {{ s.down }}</span>
          <span class="score">{{ s.score > 0 ? '+' : '' }}{{ s.score }}</span>
        </a>
      </li>
    </ol>
  </SiteShell>
</template>

<style scoped>
.gold { color: #c9a84c; }
.page-head { max-width: 820px; margin: 0 auto; padding: 90px 20px 40px; text-align: center; }
.eyebrow {
  font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 4px; color: #c9a84c;
  text-transform: uppercase; margin: 0 0 12px;
}
.page-title {
  font-family: 'Cinzel Decorative', serif; font-size: clamp(30px, 5vw, 56px); font-weight: 900;
  line-height: 1.15; margin: 0 0 24px; color: #e8e0d0;
}
.page-intro { color: #a89070; font-size: 19px; line-height: 1.7; margin: 0 0 26px; }
.vote-btn {
  display: inline-block; font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; letter-spacing: 2px;
  text-transform: uppercase; color: #14121e; background: #c9a84c; padding: 12px 22px;
}
.vote-btn:hover { background: #e0c068; color: #14121e; }
.join { color: #8a7e6e; font-size: 14px; margin: 14px 0 0; }
.join a { color: #c9a84c; border-bottom: 1px solid rgba(201, 168, 76, 0.4); }
.updated { color: #8a7e6e; font-size: 14px; font-style: italic; margin: 18px 0 0; }

.ranking { list-style: none; max-width: 820px; margin: 0 auto; padding: 0 20px 40px; display: grid; gap: 10px; }
.row {
  display: flex; align-items: center; gap: 16px;
  padding: 10px 16px 10px 10px; background: #14121e; border: 1px solid rgba(201, 168, 76, 0.18); transition: all 0.3s;
}
.row:hover { border-color: #c9a84c; background-color: #191626; }
.who-link { flex: 1; min-width: 0; display: grid; grid-template-columns: 34px 64px 1fr; align-items: center; gap: 16px; }
.who-link:hover, .votes:hover { background-color: transparent; }
.who-link:hover .name { color: #e6c86e; }
.row.top { border-color: #c9a84c; background: linear-gradient(135deg, rgba(201, 168, 76, 0.16) 0%, #14121e 70%); }
.pos { font-family: 'Cinzel', serif; font-size: 20px; font-weight: 700; color: #c9a84c; text-align: center; }
.row img { width: 64px; height: 64px; object-fit: cover; display: block; border: 1px solid rgba(201, 168, 76, 0.25); }
.who { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.cls { font-family: 'Cinzel', serif; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: #c9a84c; }
.name { font-family: 'Cinzel', serif; font-size: 16px; font-weight: 700; color: #e8e0d0; line-height: 1.25; }
.votes {
  display: flex; align-items: center; gap: 14px; color: #cfc4b0; font-size: 15px; white-space: nowrap;
  padding: 8px 10px; border: 1px solid transparent;
}
.votes:hover, .votes:focus-visible { border-color: rgba(201, 168, 76, 0.5); outline: none; }
.up, .down { display: inline-flex; align-items: center; gap: 6px; }
.score { font-family: 'Cinzel', serif; font-weight: 700; color: #e6c86e; min-width: 34px; text-align: right; }

@media (max-width: 600px) {
  .page-head { padding: 56px 20px 30px; }
  .page-intro { font-size: 17px; }
  .row { flex-wrap: wrap; gap: 4px 12px; }
  .who-link { flex-basis: 100%; grid-template-columns: 26px 52px 1fr; gap: 12px; }
  .row img { width: 52px; height: 52px; }
  .votes { margin-left: 86px; gap: 12px; font-size: 14px; padding: 4px 8px; }
  .name { font-size: 15px; }
}
</style>
