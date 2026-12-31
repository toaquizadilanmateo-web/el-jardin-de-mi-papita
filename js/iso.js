export function getTileMetrics(viewportWidth) {
  const isMobile = viewportWidth < 700;
  const tileWidth = isMobile ? 64 : 96;
  const tileHeight = tileWidth * 0.5;
  return { tileWidth, tileHeight };
}

export function gridToIso(gx, gy, metrics, originX, originY) {
  const x = (gx - gy) * (metrics.tileWidth * 0.5) + originX;
  const y = (gx + gy) * (metrics.tileHeight * 0.5) + originY;
  return { x, y };
}
