export class CollisionSystem {
  static checkPlayerVsObstacles(playerBox, obstacles) {
    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i];
      const ox = obs.group.position.x;
      const oz = obs.group.position.z;

      const obsMinX = ox - obs.halfW;
      const obsMaxX = ox + obs.halfW;
      const obsMinZ = oz - obs.halfD;
      const obsMaxZ = oz + obs.halfD;

      const overlapX = playerBox.maxX > obsMinX && playerBox.minX < obsMaxX;
      const overlapZ = playerBox.maxZ > obsMinZ && playerBox.minZ < obsMaxZ;
      if (!overlapX || !overlapZ) continue;

      const overlapY = playerBox.maxY > obs.minY && playerBox.minY < obs.maxY;
      if (overlapY) {
        return { hit: obs, index: i };
      }
    }
    return null;
  }

  static collectCoins(playerBox, coins, magnetActive, dt, magnetRange = 8) {
    const collected = [];
    const px = (playerBox.minX + playerBox.maxX) * 0.5;
    const py = (playerBox.minY + playerBox.maxY) * 0.5;

    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i];
      const pos = c.mesh.position;

      if (magnetActive && pos.z > -16 && pos.z < 3 && Math.abs(pos.x - px) <= magnetRange) {
        pos.x += (px - pos.x) * Math.min(1, dt * 14);
        pos.y += (py - pos.y) * Math.min(1, dt * 14);
        pos.z += (0 - pos.z) * Math.min(1, dt * 14);
      }

      const dx = Math.abs(pos.x - px);
      const dy = Math.abs(pos.y - py);
      const dz = Math.abs(pos.z);

      if (dx < 0.85 && dy < 1.1 && dz < 0.9) {
        collected.push({ coin: c, index: i });
      }
    }
    return collected;
  }

  static collectPowerUps(playerBox, powerUpPickups) {
    const px = (playerBox.minX + playerBox.maxX) * 0.5;
    const py = (playerBox.minY + playerBox.maxY) * 0.5;

    for (let i = powerUpPickups.length - 1; i >= 0; i--) {
      const p = powerUpPickups[i];
      const pos = p.group.position;
      if (Math.abs(pos.x - px) < 0.95 && Math.abs(pos.y - py) < 1.25 && Math.abs(pos.z) < 0.95) {
        return { pickup: p, index: i };
      }
    }
    return null;
  }
}
