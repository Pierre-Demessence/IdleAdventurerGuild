import { Window, WindowLayer } from '@pierre/winkit';
import { useEffect, useRef } from 'preact/hooks';

import { questTypeLabel } from './format.ts';
import { Panel } from './primitives/index.ts';
import { activeView, chronicleOpen, closeQuest, closeSheet, layoutEpoch, openQuests, openSheets, roster } from './state.ts';
import { useIsNarrow } from './use-media-query.ts';
import { AdventurerSheet } from './views/adventurer-sheet.tsx';
import { Chronicle } from './views/chronicle.tsx';
import { CreditsView } from './views/credits.tsx';
import { GuildHeader } from './views/guild-header.tsx';
import { GuildMap } from './views/guild-map.tsx';
import { MarketView } from './views/market.tsx';
import { NavRail } from './views/nav-rail.tsx';
import { QuestBoard } from './views/quest-board.tsx';
import { QuestDetail } from './views/quest-detail.tsx';
import { Roster } from './views/roster.tsx';

const CHRONICLE_WIDTH = 380;

/**
 * Window geometry persists, so these defaults only apply on a first run. The
 * chronicle belongs on the right, which cannot be said in CSS — a window's
 * position is absolute within the layer.
 */
function chronicleDefaultX(): number {
  return Math.max(24, window.innerWidth - CHRONICLE_WIDTH - 24);
}

/** New windows cascade, so a second sheet does not land exactly on the first. */
function cascade(index: number): { x: number; y: number } {
  return { x: 48 + index * 28, y: 116 + index * 28 };
}

/** The one docked view. Everything else is a panel beside it. */
function ActiveView() {
  if (activeView.value === 'guild')
    return <GuildMap />;
  if (activeView.value === 'quests')
    return <QuestBoard />;
  if (activeView.value === 'market')
    return <MarketView />;
  if (activeView.value === 'credits')
    return <CreditsView />;
  return <Roster />;
}

/**
 * A narrow screen docks a panel under the whole active view, out of sight, so one
 * that has just been opened is scrolled to. Those open at start stay put, and a
 * floating window has no element with such an id.
 */
function useScrollToOpened(open: readonly string[]): void {
  const before = useRef(open);
  useEffect(() => {
    const opened = open.find(id => !before.current.includes(id));
    before.current = open;
    if (opened)
      document.getElementById(opened)?.scrollIntoView();
  });
}

export function App() {
  const narrow = useIsNarrow();
  const sheets = openSheets.value;
  const quests = openQuests.value;
  const adventurers = roster.value.adventurers;
  const board = roster.value.quests;

  const sheetTitle = (id: number): string => adventurers.find(a => a.id === id)?.name ?? 'Adventurer';
  const questTitle = (id: number): string =>
    questTypeLabel(board.find(q => q.id === id)?.type ?? 'huntBounty');

  useScrollToOpened([
    ...sheets.map(id => `sheet-${id}`),
    ...quests.map(id => `quest-${id}`),
    ...(chronicleOpen.value ? ['chronicle'] : []),
  ]);

  return (
    <div class="app">
      <GuildHeader />
      <div class="shell">
        <NavRail />
        <main class="work">
          <ActiveView />

          {/*
           * Narrow screens dock the same content instead of floating it: a
           * free-floating window on a small screen can be dragged out of reach
           * with no snapping to rescue it. Only the host changes — the content
           * components stay host-agnostic. Closing is still done from the card
           * that opened the panel.
           */}
          {narrow && sheets.map(id => (
            <Panel key={`sheet-${id}`} id={`sheet-${id}`} title={sheetTitle(id)}>
              <AdventurerSheet id={id} />
            </Panel>
          ))}
          {narrow && quests.map(id => (
            <Panel key={`quest-${id}`} id={`quest-${id}`} title={questTitle(id)}>
              <QuestDetail id={id} />
            </Panel>
          ))}
          {/*
            * The chronicle goes last so a panel the user just opened is not
            * pushed below the fold by the log's height.
            */}
          {narrow && chronicleOpen.value && (
            <Panel id="chronicle" title="Chronicle">
              <Chronicle />
            </Panel>
          )}
        </main>
      </div>

      {!narrow && (
        /*
         * Windows float over the whole page, header and rail included. The `key`
         * remounts them all on a layout reset, so they re-read their defaults
         * without a page reload.
         */
        <WindowLayer key={layoutEpoch.value}>
          <Window
            defaultPosition={{ x: chronicleDefaultX(), y: 92 }}
            defaultSize={{ h: 460, w: CHRONICLE_WIDTH }}
            minSize={{ h: 220, w: 280 }}
            open={chronicleOpen.value}
            persistKey="iag.window.chronicle"
            title="Chronicle"
            onClose={() => {
              chronicleOpen.value = false;
            }}
          >
            <Chronicle />
          </Window>

          {sheets.map((id, index) => (
            <Window
              key={`adventurer-${id}`}
              defaultPosition={cascade(index)}
              defaultSize={{ h: 430, w: 300 }}
              minSize={{ h: 240, w: 240 }}
              open
              persistKey={`iag.window.adventurer.${id}`}
              title={sheetTitle(id)}
              onClose={() => closeSheet(id)}
            >
              <AdventurerSheet id={id} />
            </Window>
          ))}

          {quests.map((id, index) => (
            <Window
              key={`quest-${id}`}
              defaultPosition={cascade(index + sheets.length)}
              defaultSize={{ h: 250, w: 300 }}
              minSize={{ h: 180, w: 240 }}
              open
              persistKey={`iag.window.quest.${id}`}
              title={questTitle(id)}
              onClose={() => closeQuest(id)}
            >
              <QuestDetail id={id} />
            </Window>
          ))}
        </WindowLayer>
      )}
    </div>
  );
}
