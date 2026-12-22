import type { StorageLike } from '@pierre/winkit';
import type { FunctionComponent } from 'preact';
import type { PanelId } from './state.ts';

import { Window, WindowLayer } from '@pierre/winkit';
import { useEffect, useRef } from 'preact/hooks';

import { questTypeLabel } from './format.ts';
import { Panel } from './primitives/index.ts';
import { closePanel, closeQuest, closeSheet, layoutEpoch, openPanels, openQuests, openSheets, roster } from './state.ts';
import { isNarrow, useIsNarrow } from './use-media-query.ts';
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

/** Just right of the rail, under the header. */
const BROWSE_X = 198;
const BROWSE_Y = 92;
/** Right of the browsing windows, so a sheet or a quest does not open over its own card. */
const DETAIL_X = 730;
const CASCADE = 28;
/** The bottom left corner, mostly under the rail, is where a window hides the least of the guild. */
const CHRONICLE_X = 12;
/** Just under the rail's buttons. */
const CHRONICLE_MIN_Y = 370;
/** The shortest a rail window can be made. */
const PANEL_MIN_HEIGHT = 220;

interface PanelSpec {
  readonly Content: FunctionComponent;
  /** How many things the panel lists, shown with its title. */
  readonly count?: () => number;
  /** The size of its window on a first run. */
  readonly height: number;
  readonly id: PanelId;
  readonly title: string;
  readonly width: number;
}

/** What the rail opens. */
const PANELS: readonly PanelSpec[] = [
  { Content: Roster, count: () => roster.value.adventurers.length, height: 560, id: 'roster', title: 'Roster', width: 520 },
  { Content: QuestBoard, count: () => roster.value.quests.length, height: 500, id: 'quests', title: 'Quest board', width: 360 },
  { Content: MarketView, count: () => roster.value.guild.stock.length, height: 420, id: 'market', title: 'Market', width: 480 },
  { Content: CreditsView, height: 520, id: 'credits', title: 'Credits', width: 640 },
  { Content: Chronicle, height: 320, id: 'chronicle', title: 'Chronicle', width: 300 },
];

/**
 * Where windows remember their geometry. A screen turned narrow squeezes them into
 * it before the panels replace them, and that squeeze must not be remembered.
 */
const windowStorage: StorageLike = {
  getItem: key => localStorage.getItem(key),
  setItem: (key, value) => {
    if (!isNarrow())
      localStorage.setItem(key, value);
  },
};

/** New windows cascade, so a second one does not land exactly on the first. */
function cascade(x: number, index: number): { x: number; y: number } {
  return { x: x + index * CASCADE, y: BROWSE_Y + index * CASCADE };
}

/**
 * Window geometry persists, so these defaults only apply on a first run. The
 * chronicle's place cannot be said in CSS — a window's position is absolute
 * within the layer. It takes no more than the room under the rail, or opens
 * beside the rail where that room is too short for any window.
 */
function firstRunLayout({ height, id, width }: PanelSpec, index: number) {
  if (id !== 'chronicle')
    return { defaultPosition: cascade(BROWSE_X, index), defaultSize: { h: height, w: width } };
  const room = window.innerHeight - CHRONICLE_MIN_Y - CHRONICLE_X;
  const beside = room < PANEL_MIN_HEIGHT;
  const h = beside ? height : Math.min(height, room);
  return {
    defaultPosition: { x: beside ? BROWSE_X : CHRONICLE_X, y: Math.max(BROWSE_Y, window.innerHeight - h - CHRONICLE_X) },
    defaultSize: { h, w: width },
  };
}

/** A panel stacked under the map, on a screen too narrow for windows. */
function DockedPanel({ panel }: { readonly panel: PanelSpec }) {
  return (
    <Panel count={panel.count?.()} id={panel.id} title={panel.title}>
      <panel.Content />
    </Panel>
  );
}

/**
 * A narrow screen docks a panel under the map, out of sight, so one that has
 * just been opened is scrolled to. Those open at start stay put, and a floating
 * window has no element with such an id.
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
  const panels = openPanels.value;
  const sheets = openSheets.value;
  const quests = openQuests.value;
  const adventurers = roster.value.adventurers;
  const board = roster.value.quests;

  const sheetTitle = (id: number): string => adventurers.find(a => a.id === id)?.name ?? 'Adventurer';
  const questTitle = (id: number): string =>
    questTypeLabel(board.find(q => q.id === id)?.type ?? 'huntBounty');

  useScrollToOpened([
    ...panels,
    ...sheets.map(id => `sheet-${id}`),
    ...quests.map(id => `quest-${id}`),
  ]);

  const docked = PANELS.filter(panel => panels.includes(panel.id));

  return (
    <div class="app">
      <GuildHeader />
      <div class="shell">
        <NavRail />
        <main class="work">
          <GuildMap />

          {/*
           * Narrow screens dock the same content instead of floating it: a
           * free-floating window on a small screen can be dragged out of reach
           * with no snapping to rescue it. Only the host changes — the content
           * components stay host-agnostic. A sheet is still closed from its roster
           * card or its figure on the map, a quest from its card, the others from
           * the rail.
           */}
          {narrow && docked.filter(panel => panel.id !== 'chronicle').map(panel => <DockedPanel key={panel.id} panel={panel} />)}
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
          {narrow && docked.filter(panel => panel.id === 'chronicle').map(panel => <DockedPanel key={panel.id} panel={panel} />)}
        </main>
      </div>

      {!narrow && (
        /*
         * Windows float over the whole page, header and rail included. The `key`
         * remounts them all on a layout reset, so they re-read their defaults
         * without a page reload.
         */
        <WindowLayer key={layoutEpoch.value}>
          {PANELS.map((panel, index) => (
            // Mounted while closed, so a reopened window comes back on top.
            <Window
              key={panel.id}
              {...firstRunLayout(panel, index)}
              minSize={{ h: PANEL_MIN_HEIGHT, w: 280 }}
              open={panels.includes(panel.id)}
              persistKey={`iag.window.${panel.id}`}
              storage={windowStorage}
              title={panel.count ? `${panel.title} (${panel.count()})` : panel.title}
              onClose={() => closePanel(panel.id)}
            >
              <panel.Content />
            </Window>
          ))}

          {sheets.map((id, index) => (
            <Window
              key={`adventurer-${id}`}
              defaultPosition={cascade(DETAIL_X, index)}
              defaultSize={{ h: 430, w: 300 }}
              minSize={{ h: 240, w: 240 }}
              open
              persistKey={`iag.window.adventurer.${id}`}
              storage={windowStorage}
              title={sheetTitle(id)}
              onClose={() => closeSheet(id)}
            >
              <AdventurerSheet id={id} />
            </Window>
          ))}

          {quests.map((id, index) => (
            <Window
              key={`quest-${id}`}
              defaultPosition={cascade(DETAIL_X, index + sheets.length)}
              defaultSize={{ h: 250, w: 300 }}
              minSize={{ h: 180, w: 240 }}
              open
              persistKey={`iag.window.quest.${id}`}
              storage={windowStorage}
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
