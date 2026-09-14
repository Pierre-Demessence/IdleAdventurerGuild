# TODO

Concrete, near-term tasks not yet scheduled into a [slice](ROADMAP.md). Groom freely;
move an item into `docs/plans/<feature>.md` when it becomes real work.

## UI

- [ ] **Smooth the progress bars.** They currently advance in visible chunks because
      the UI mirrors a snapshot every ~200ms. Interpolate/animate bar fills between
      snapshots (or drive them off a continuous value) so travel/XP/HP bars move
      smoothly instead of jumping.

## Engine / architecture (noted, not urgent)

- [ ] **Adopt the engine `Scheduler`** for `step()` once the number of ordered systems
      grows enough to warrant a DAG instead of hand-ordered calls.
- [ ] **Save/load** via `EcsWorld` `toJSON`/`loadJSON`. Note: non-ECS sim state
      (treasury, quest list, shop stock, equipment map, item-id counter) would need to
      be serialised alongside the world.
