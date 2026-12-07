<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import SiteShell from '@/components/site/SiteShell.vue'
import { SUBCLASSES, subclassPath } from '@/data/subclasses'
import { STORE, SUBCLASS_VOTE } from '@/data/links'

// One of the new subclasses the community votes on (Marco, 2026-12-07): the picture, what it is, what it gains
// level by level, and the way to the vote on Discord. Not in the app yet.
const props = defineProps<{ n: string }>()

const index = computed(() => SUBCLASSES.findIndex((s) => s.n === props.n))
const sub = computed(() => SUBCLASSES[index.value])
const prev = computed(() => SUBCLASSES[(index.value - 1 + SUBCLASSES.length) % SUBCLASSES.length])
const next = computed(() => SUBCLASSES[(index.value + 1) % SUBCLASSES.length])
</script>

<template>
  <SiteShell
    :title="`${sub.name} — new ${sub.className} subclass`"
    :description="`${sub.description} Vote on Discord: the community decides which new subclasses come to MasterAI.`"
    :image="sub.image"
    :image-alt="`${sub.name}, a new ${sub.className.toLowerCase()} subclass`"
  >
    <article class="sub">
      <RouterLink to="/classes#new-subclasses" class="back">← All new subclasses</RouterLink>

      <div class="top">
        <img class="art" :src="sub.image" :alt="`${sub.name}, a new ${sub.className.toLowerCase()} subclass`" width="1024" height="1024" />
        <div class="intro">
          <p class="eyebrow">{{ sub.className }} · New subclass</p>
          <h1 class="title">{{ sub.name }}</h1>
          <p class="desc">{{ sub.description }}</p>
          <div class="vote">
            <p class="vote-text">
              Not in the app yet. The community chooses which <strong>2</strong> of the {{ SUBCLASSES.length }} new
              subclasses stay out: tell us on Discord.
            </p>
            <a :href="SUBCLASS_VOTE" class="vote-btn">Vote on Discord</a>
          </div>
        </div>
      </div>

      <section class="abilities">
        <h2 class="block-title">Abilities</h2>
        <ol class="levels">
          <li v-for="a in sub.abilities" :key="a.level + a.text">
            <span class="lvl">Level {{ a.level }}</span>
            <span class="txt">{{ a.text }}</span>
          </li>
        </ol>
      </section>

      <p class="play-line">
        Play today's classes —
        <a :href="STORE.android" class="play-link">Google Play</a>
        <span class="sep">·</span>
        <a :href="STORE.ios" class="play-link">App Store</a>
      </p>

      <nav class="next">
        <RouterLink :to="subclassPath(prev)" class="next-link">← {{ prev.name }}</RouterLink>
        <RouterLink :to="subclassPath(next)" class="next-link">{{ next.name }} →</RouterLink>
      </nav>
    </article>
  </SiteShell>
</template>

<style scoped>
.sub { max-width: 1040px; margin: 0 auto; padding: 96px 20px 40px; }
.back {
  display: inline-block; margin-bottom: 26px;
  font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: #c9a84c;
}
.top { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 40px; align-items: start; }
.art { width: 100%; height: auto; display: block; border: 1px solid rgba(201, 168, 76, 0.25); }
.eyebrow {
  font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 4px; color: #c9a84c;
  text-transform: uppercase; margin: 0 0 12px;
}
.title {
  font-family: 'Cinzel Decorative', serif; font-size: clamp(28px, 4vw, 46px); font-weight: 900;
  line-height: 1.15; margin: 0 0 18px; color: #e8e0d0;
}
.desc { color: #cfc4b0; font-size: 19px; line-height: 1.7; margin: 0 0 26px; }
.vote {
  background: linear-gradient(135deg, rgba(201, 168, 76, 0.1) 0%, rgba(20, 20, 30, 0.85) 100%);
  border: 1px solid rgba(201, 168, 76, 0.3); padding: 20px 22px;
}
.vote-text { color: #cfc4b0; font-size: 16px; line-height: 1.6; margin: 0 0 16px; }
.vote-text strong { color: #e8e0d0; }
.vote-btn {
  display: inline-block; font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; letter-spacing: 2px;
  text-transform: uppercase; color: #14121e; background: #c9a84c; padding: 12px 22px;
}
.vote-btn:hover { background: #e0c068; color: #14121e; }

.abilities { margin: 48px 0 36px; max-width: 780px; }
.block-title {
  font-family: 'Cinzel', serif; font-size: 14px; letter-spacing: 4px; text-transform: uppercase;
  color: #c9a84c; margin: 0 0 14px; font-weight: 700;
}
.levels { list-style: none; padding: 0; margin: 0; border-left: 1px solid rgba(201, 168, 76, 0.3); }
.levels li { display: grid; grid-template-columns: 92px 1fr; gap: 14px; padding: 12px 0 12px 22px; position: relative; }
.levels li::before {
  content: ''; position: absolute; left: -4px; top: 21px; width: 7px; height: 7px;
  background: #c9a84c; transform: rotate(45deg);
}
.lvl { font-family: 'Cinzel', serif; font-size: 13px; letter-spacing: 1px; color: #c9a84c; padding-top: 3px; white-space: nowrap; }
.txt { color: #cfc4b0; font-size: 18px; line-height: 1.65; }

.play-line {
  margin: 0 0 30px; font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: #b8ad98;
}
.play-link { white-space: nowrap; color: #c9a84c; border-bottom: 1px solid rgba(201, 168, 76, 0.4); padding-bottom: 1px; }
.play-link:hover { color: #e6c86e; background-color: transparent; }
.sep { margin: 0 8px; color: #6b6b6b; }

.next {
  display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap;
  border-top: 1px solid rgba(201, 168, 76, 0.15); padding-top: 24px;
}
.next-link { font-family: 'Cinzel', serif; font-size: 13px; letter-spacing: 2px; text-transform: uppercase; color: #c9a84c; }
.next-link:hover { color: #e6c86e; }

@media (max-width: 760px) {
  .sub { padding-top: 84px; }
  .top { grid-template-columns: 1fr; gap: 24px; }
  .desc { font-size: 18px; }
  .levels li { grid-template-columns: 1fr; gap: 2px; }
  .txt { font-size: 17px; }
}
</style>
