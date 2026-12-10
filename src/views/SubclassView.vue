<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import SiteShell from '@/components/site/SiteShell.vue'
import { SUBCLASSES, subclassPath } from '@/data/subclasses'
import { votePath } from '@/data/subclassVotes'
import { DISCORD } from '@/data/links'

// One of the new subclasses the community votes on (Marco, 2026-12-07): the picture, what it is, what it gains
// level by level, and the way to the vote on Discord. Not in the app yet.
const props = defineProps<{ n: string }>()

const sub = computed(() => SUBCLASSES.find((s) => s.n === props.n)!)

// The list at the bottom keeps the subclasses of a class together (the paladins and warlocks added later included).
const classOrder = [...new Set(SUBCLASSES.map((s) => s.classId))]
const byClass = [...SUBCLASSES].sort((a, b) => classOrder.indexOf(a.classId) - classOrder.indexOf(b.classId))
</script>

<template>
  <SiteShell
    :title="`${sub.name} — new ${sub.className} subclass`"
    :description="`${sub.description} Vote on Discord: the community decides which new subclasses come to MasterAI first.`"
    :image="sub.image"
    :image-alt="`${sub.name}, a new ${sub.className.toLowerCase()} subclass`"
  >
    <!-- 2026-12-07 (Marco): only the subclass on its page, no grid link and nothing else below it. -->
    <article class="sub">
      <div class="top">
        <img class="art" :src="sub.image" :alt="`${sub.name}, a new ${sub.className.toLowerCase()} subclass`" width="1024" height="1024" />
        <div class="intro">
          <p class="eyebrow">{{ sub.className }} · Coming soon</p>
          <h1 class="title">{{ sub.name }}</h1>
          <p class="desc">{{ sub.description }}</p>
          <div class="vote">
            <!-- 2026-12-07 (Marco): one Discord post per subclass, up and down votes; the vote sets the release order (Marco, 2026-12-08). -->
            <p class="vote-title">Voting is open!</p>
            <p class="vote-text">
              {{ SUBCLASSES.length }} new subclasses are on the forge, and your votes set the order. The most loved
              arrive first; the least voted come later, and if one doesn't win you over, we rework it or replace it.
              So <strong>upvote every one you like</strong>, and <strong>don't hold back on the thumbs down</strong>:
              it tells us what to make better.
              Like them all? Tell us on Discord.
            </p>
            <p class="vote-note">Names may still change before release.</p>
            <a :href="votePath(sub.n)" class="vote-btn">Vote on Discord</a>
            <RouterLink to="/subclass-vote" class="results">See the results →</RouterLink>
            <!-- A post link only opens for members of the server (Kelly, 2026-12-08). -->
            <p class="join">Not on our Discord yet? <a :href="DISCORD">Join the server first</a>, then vote.</p>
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
    </article>

    <!-- 2026-12-10 (Marco): the list of all the new subclasses stays on every page, to move between them without leaving. -->
    <nav class="all-subs" aria-label="All new subclasses">
      <h2 class="block-title">All new subclasses</h2>
      <ul>
        <li v-for="s in byClass" :key="s.n">
          <RouterLink :to="subclassPath(s)" :class="{ here: s.n === sub.n }" :aria-current="s.n === sub.n ? 'page' : undefined">
            <img :src="s.image" alt="" loading="lazy" width="1024" height="1024" />
            <span class="who"><span class="cls">{{ s.className }}</span><span class="nm">{{ s.name }}</span></span>
          </RouterLink>
        </li>
      </ul>
    </nav>
  </SiteShell>
</template>

<style scoped>
.sub { max-width: 1040px; margin: 0 auto; padding: 96px 20px 40px; }
.all-subs { max-width: 1040px; margin: 0 auto; padding: 8px 20px 40px; }
.all-subs ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; }
.all-subs a {
  display: flex; align-items: center; gap: 10px; padding: 6px;
  background: #14121e; border: 1px solid rgba(201, 168, 76, 0.15); transition: border-color 0.2s;
}
.all-subs a:hover, .all-subs a:focus-visible { border-color: #c9a84c; background-color: #191626; outline: none; }
.all-subs a.here { border-color: #c9a84c; background: linear-gradient(135deg, rgba(201, 168, 76, 0.16) 0%, #14121e 70%); }
.all-subs img { width: 44px; height: 44px; object-fit: cover; flex-shrink: 0; }
.all-subs .who { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.all-subs .cls { font-family: 'Cinzel', serif; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: #c9a84c; }
.all-subs .nm { font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; line-height: 1.25; color: #e8e0d0; }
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
.vote-title {
  font-family: 'Cinzel', serif; font-size: 16px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;
  color: #e6c86e; margin: 0 0 8px;
}
.vote-text { color: #cfc4b0; font-size: 16px; line-height: 1.6; margin: 0 0 16px; }
.vote-note { color: #8a7e6e; font-size: 14px; font-style: italic; margin: -6px 0 16px; }
.vote-text strong { color: #e8e0d0; }
.vote-btn {
  display: inline-block; font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; letter-spacing: 2px;
  text-transform: uppercase; color: #14121e; background: #c9a84c; padding: 12px 22px;
}
.results {
  display: inline-block; margin-left: 18px; font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 2px;
  text-transform: uppercase; color: #c9a84c; white-space: nowrap;
}
.results:hover { color: #e6c86e; background-color: transparent; }
.join { color: #8a7e6e; font-size: 14px; margin: 14px 0 0; }
.join a { color: #c9a84c; border-bottom: 1px solid rgba(201, 168, 76, 0.4); }
.vote-btn:hover { background: #e0c068; color: #14121e; }

.abilities { margin: 48px 0 0; max-width: 780px; }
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

@media (max-width: 760px) {
  .sub { padding-top: 84px; }
  .top { grid-template-columns: 1fr; gap: 24px; }
  .desc { font-size: 18px; }
  .levels li { grid-template-columns: 1fr; gap: 2px; }
  .txt { font-size: 17px; }
}
</style>
