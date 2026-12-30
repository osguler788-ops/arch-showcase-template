import type { TourNode, TourNodeLinkInput } from '../types/project';

export interface ResolvedTourLink {
  nodeId: string;
  yawDeg: number;
  pitchDeg: number;
}

/** Normalize string or object link into a structured link object. */
export function normalizeLink(link: TourNodeLinkInput): {
  nodeId: string;
  yawDeg?: number;
  pitchDeg?: number;
} {
  return typeof link === 'string' ? { nodeId: link } : link;
}

/**
 * Automatically calculates compass yaw angle (0° = North / up on floorplan, 90° = East / right)
 * from `fromNode.planPos` to `toNode.planPos`, applying optional `northOffsetDeg`.
 * If an explicit `yawDeg` override is provided on the link, it takes precedence.
 */
export function resolveLinkYawDeg(
  fromNode: TourNode,
  toNode: TourNode,
  explicitYawDeg?: number,
): number {
  if (typeof explicitYawDeg === 'number' && Number.isFinite(explicitYawDeg)) {
    return ((explicitYawDeg % 360) + 360) % 360;
  }
  const dx = toNode.planPos.x - fromNode.planPos.x;
  const dy = toNode.planPos.y - fromNode.planPos.y;
  const compassDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  const offset = fromNode.northOffsetDeg ?? 0;
  return ((compassDeg + offset) % 360 + 360) % 360;
}

export function resolveNodeLinks(
  fromNode: TourNode,
  nodeMap: Map<string, TourNode>,
): ResolvedTourLink[] {
  const resolved: ResolvedTourLink[] = [];
  for (const raw of fromNode.links) {
    const lk = normalizeLink(raw);
    const target = nodeMap.get(lk.nodeId);
    if (!target) continue;
    resolved.push({
      nodeId: lk.nodeId,
      yawDeg: Math.round(resolveLinkYawDeg(fromNode, target, lk.yawDeg)),
      pitchDeg: lk.pitchDeg ?? -8,
    });
  }
  return resolved;
}
