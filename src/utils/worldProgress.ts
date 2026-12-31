import type { LearningWorld, LevelStatus } from '../types/adventure';

export function applyProgressToWorld(
  world: LearningWorld,
  completedIds: ReadonlySet<string>
): LearningWorld {
  let previousCompleted = true;

  const updatedLevels = world.levels.map((level) => {
    const isDone = completedIds.has(level.id);
    let status: LevelStatus = 'locked';

    if (isDone) {
      status = 'completed';
      previousCompleted = true;
    } else if (previousCompleted) {
      status = 'available';
      previousCompleted = false;
    } else {
      status = 'locked';
      previousCompleted = false;
    }

    return {
      ...level,
      status,
    };
  });

  return {
    ...world,
    levels: updatedLevels,
  };
}

export function applyProgressToWorlds(
  worlds: readonly LearningWorld[],
  completedIds: ReadonlySet<string>
): LearningWorld[] {
  return worlds.map((world) => applyProgressToWorld(world, completedIds));
}
