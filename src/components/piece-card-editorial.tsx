import { PieceGrid, PieceCard } from "@/components/piece-card";

/** Category landings and shop sections share the one house card and grid. */
export const PieceCardEditorial = PieceCard;

export function PieceGridEditorial(props: { pieces: Parameters<typeof PieceGrid>[0]["pieces"]; priorityCount?: number }) {
  return <PieceGrid {...props} headingLevel={2} />;
}
