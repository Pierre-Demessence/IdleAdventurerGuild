import { Window, WindowLayer } from '@pierre/winkit';

import { questTypeLabel } from './format.ts';
import { activeView, chronicleOpen, closeQuest, closeSheet, layoutEpoch, openQuests, openSheets, roster } from './state.ts';
import { AdventurerSheet } from './views/adventurer-sheet.tsx';
import { Chronicle } from './views/chronicle.tsx';
import { GuildHeader } from './views/guild-header.tsx';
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

/** The one docked view. Everything else is a floating window. */
function ActiveView() {
  if (activeView.value === 'quests')
    return <QuestBoard />;
  if (activeView.value === 'market')
    return <MarketView />;
  return <Roster />;
}

export function App() {
  const sheets = openSheets.value;
  const quests = openQuests.value;
  const adventurers = roster.value.adventurers;
  const board = roster.value.quests;

  return (
    <div class="app">
      <GuildHeader />
      <div class="shell">
        <NavRail />
        <main class="work">
          <ActiveView />
        </main>
      </div>

      {/*
        * Windows float over the whole page, header and rail included.
        * The `key` remounts them all on a layout reset, so they re-read their
        * default positions without a page reload.
        */}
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
            title={adventurers.find(a => a.id === id)?.name ?? 'Adventurer'}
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
            title={questTypeLabel(board.find(q => q.id === id)?.type ?? 'huntBounty')}
            onClose={() => closeQuest(id)}
          >
            <QuestDetail id={id} />
          </Window>
        ))}
      </WindowLayer>
    </div>
  );
}
