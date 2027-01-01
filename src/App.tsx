import React, { useState, useCallback, useRef } from 'react';
import { ParlorFoyer, type FoyerDestination } from './components/ParlorFoyer';
import { CardTable } from './components/CardTable';
import { DominoTable } from './components/DominoTable';
import { DiceTray } from './components/DiceTray';
import { ArtworkGallery } from './components/ArtworkGallery';
import { TableContextMenuProvider } from './components/TableContextMenu';
import { RulesFolio } from './components/RulesFolio';
import { OfflineParlorPanel } from './components/OfflineParlorPanel';
import { StandaloneDailyBroadside } from './components/StandaloneDailyBroadside';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { soundEngine } from './engine/soundEngine';
import type { DeckType } from './engine/decks';
import type { CardBackId } from './engine/cardBacks';
import type { TableThemeId } from './engine/tableThemes';
import type { GamepadAnalogFrame } from './hooks/useGamepadInput';

export default function App() {
  const [activeRoom, setActiveRoom] = useState<FoyerDestination | 'foyer'>('foyer');
  const [deckType, setDeckType] = useState<DeckType>('adirondack');
  const [cardBack, setCardBack] = useState<CardBackId>('north-country');
  const [tableTheme, setTableTheme] = useState<TableThemeId>('emerald');
  const [rulesOpen, setRulesOpen] = useState(false);
  const [offlinePanelOpen, setOfflinePanelOpen] = useState(false);
  const [broadsideOpen, setBroadsideOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const gamepadFrameRef = useRef<GamepadAnalogFrame>({
    connected: false,
    leftThumbPull: 0,
    rightThumbPull: 0,
    spread: 0,
    bias: 0,
    shakeVelocity: 0,
    cutAxis: 0,
  });

  const noopGamepadActions = useCallback(() => {}, []);

  const handleEnterRoom = useCallback((room: FoyerDestination) => {
    soundEngine.playCardDeal();
    setActiveRoom(room);
  }, []);

  const handleReturnToFoyer = useCallback(() => {
    soundEngine.playCardDeal();
    setActiveRoom('foyer');
  }, []);

  return (
    <TableContextMenuProvider
      tableTheme={tableTheme}
      onSelectTableTheme={setTableTheme}
    >
      <div className="h-full w-full overflow-hidden bg-[#0D1512] text-[#F4F1EA] font-sans antialiased">
        {activeRoom === 'foyer' && (
          <ParlorFoyer
            onEnterRoom={handleEnterRoom}
            onOpenTodayBroadside={() => setBroadsideOpen(true)}
            onOpenControls={() => setRulesOpen(true)}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            controlsOpen={rulesOpen}
          />
        )}

        {activeRoom === 'cards' && (
          <CardTable
            isActive={true}
            tableTheme={tableTheme}
            tarotReversals={true}
            gamepadFrameRef={gamepadFrameRef}
            controllerName={null}
            initialDeckType={deckType}
            activeCardBack={cardBack}
            onLogEvent={() => {}}
            registerGamepadActions={noopGamepadActions}
          />
        )}

        {activeRoom === 'dominoes' && (
          <DominoTable
            isActive={true}
            tableTheme={tableTheme}
            onLogEvent={() => {}}
            registerGamepadActions={noopGamepadActions}
          />
        )}

        {activeRoom === 'dice' && (
          <DiceTray
            isActive={true}
            tableTheme={tableTheme}
            gamepadFrameRef={gamepadFrameRef}
            controllerName={null}
            onLogEvent={() => {}}
            registerGamepadActions={noopGamepadActions}
          />
        )}

        {activeRoom === 'gallery' && (
          <ArtworkGallery
            onBackToTable={handleReturnToFoyer}
            onReturnToFoyer={handleReturnToFoyer}
            onPlayDeck={(dt) => {
              setDeckType(dt);
              setActiveRoom('cards');
            }}
          />
        )}

        {rulesOpen && (
          <RulesFolio
            open={rulesOpen}
            onClose={() => setRulesOpen(false)}
            gameId="freestyle-standard"
            deckType={deckType}
          />
        )}

        {offlinePanelOpen && (
          <OfflineParlorPanel />
        )}

        {broadsideOpen && (
          <StandaloneDailyBroadside
            open={broadsideOpen}
            onClose={() => setBroadsideOpen(false)}
          />
        )}

        {privacyOpen && (
          <PrivacyPolicy
            onBack={() => setPrivacyOpen(false)}
            onReturnToFoyer={() => setPrivacyOpen(false)}
          />
        )}
      </div>
    </TableContextMenuProvider>
  );
}
