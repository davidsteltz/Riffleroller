import {
  isValidRoomCodeFormat,
  normalizeRoomCode,
} from './liveEuchreModel';

export type LiveInviteGameId = 'euchre' | 'golf' | 'truco' | 'dominoes' | 'yacht';

export interface ParsedLiveRoomInvite {
  game: LiveInviteGameId;
  roomCode: string;
}

/**
 * Parses URL location hashes such as `#/euchre/ABCD12`, `#/golf/ABCD12`,
 * `#/truco/ABCD12`, `#/dominoes/ABCD12`, `#/mexican-train/ABCD12`, or `#/yacht/ABCD12`.
 */
export function parseLiveRoomInviteHash(rawHash: string): ParsedLiveRoomInvite | null {
  if (!rawHash) return null;
  const trimmed = rawHash.trim().replace(/^#\/?/, '');
  if (!trimmed) return null;

  const parts = trimmed.split('/').filter(Boolean);
  if (parts.length < 2) return null;

  const slug = parts[0].toLowerCase();
  const code = normalizeRoomCode(parts[1]);
  if (!isValidRoomCodeFormat(code)) return null;

  switch (slug) {
    case 'euchre':
      return { game: 'euchre', roomCode: code };
    case 'golf':
      return { game: 'golf', roomCode: code };
    case 'truco':
      return { game: 'truco', roomCode: code };
    case 'dominoes':
    case 'mexican-train':
      return { game: 'dominoes', roomCode: code };
    case 'yacht':
      return { game: 'yacht', roomCode: code };
    default:
      return null;
  }
}
