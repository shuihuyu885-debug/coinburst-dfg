import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameEngine } from './hooks/useGameEngine';
import { Lobby } from './components/screens/Lobby';
import { GameScreen } from './components/screens/GameScreen';
import { MonthlyEventLobby } from './components/screens/MonthlyEventLobby';
import { MonthlyChestRoom } from './components/screens/MonthlyChestRoom';
import { MonthlyRewardSummary } from './components/screens/MonthlyRewardSummary';
import { WelcomePopup } from './components/popups/WelcomePopup';
import { TutorialOverlay } from './components/popups/TutorialOverlay';
import { WinPopup } from './components/popups/WinPopup';
import { SummaryPopup } from './components/popups/SummaryPopup';
import { FreeGameSelection } from './components/popups/FreeGameSelection';
import { PaytableModal } from './components/popups/PaytableModal';
import { MonthlyGameModal } from './components/popups/MonthlyGameModal';
import { MonthlyUnlockPopup } from './components/popups/MonthlyUnlockPopup';
import { DAILY_SPIN_COUNT } from './config/game';

// ─── Screen transition wrapper ────────────────────────────────────────────────
function ScreenTransition({ children, screenKey }: { children: React.ReactNode; screenKey: string }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={screenKey}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{   opacity: 0 }}
        transition={{ duration: 0.25 }}
        style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Screen determination ─────────────────────────────────────────────────────

type Screen = 'lobby' | 'monthly_lobby' | 'game' | 'monthly_chest' | 'monthly_summary';

function resolveScreen(phase: string): Screen {
  if (phase === 'lobby')              return 'lobby';
  if (phase === 'monthly_lobby')      return 'monthly_lobby';
  if (phase === 'monthly_chest_game') return 'monthly_chest';
  if (phase === 'monthly_summary')    return 'monthly_summary';
  // All daily-game phases + monthly_unlock_popup overlay on top of GameScreen
  return 'game';
}

export default function App() {
  const { state, dispatch, actions } = useGameEngine();
  const { phase } = state;

  const screen = resolveScreen(phase);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>

      {/* ─── Normal lobby ──────────────────────────────────────────── */}
      {screen === 'lobby' && (
        <ScreenTransition screenKey="lobby">
          <Lobby
            onPlay={(day) => {
              if (day === 6) {
                // Day 6 always enters Monthly Event Lobby first
                actions.enterMonthlyLobby();
              } else {
                actions.enterGame(day);
              }
            }}
            onViewMonthly={actions.showMonthly}
          />
        </ScreenTransition>
      )}

      {/* ─── Monthly event lobby ────────────────────────────────────── */}
      {screen === 'monthly_lobby' && (
        <ScreenTransition screenKey="monthly_lobby">
          <MonthlyEventLobby
            dailyPlayCountThisMonth={state.dailyPlayCountThisMonth}
            onPlayEvent={actions.playMonthlyEvent}
          />
        </ScreenTransition>
      )}

      {/* ─── Daily game (+ monthly_unlock_popup overlay on top) ─────── */}
      {screen === 'game' && (
        <ScreenTransition screenKey="game">
          <GameScreen
            state={state}
            dispatch={dispatch}
            onShowPaytable={actions.showPaytable}
            onSelectSymbol={actions.selectSymbol}
          />
        </ScreenTransition>
      )}

      {/* ─── Monthly chest room ─────────────────────────────────────── */}
      {screen === 'monthly_chest' && state.monthlyChestPlan && (
        <ScreenTransition screenKey="monthly_chest">
          <MonthlyChestRoom
            plan={state.monthlyChestPlan}
            openedChestIds={state.openedChestIds}
            totalCash={state.monthlyTotalCash}
            totalSpins={state.monthlyTotalSpins}
            onOpenChest={actions.openChest}
          />
        </ScreenTransition>
      )}

      {/* ─── Monthly reward summary ─────────────────────────────────── */}
      {screen === 'monthly_summary' && (
        <ScreenTransition screenKey="monthly_summary">
          <MonthlyRewardSummary
            chestsOpened={state.openedChestIds.length}
            totalCash={state.monthlyTotalCash}
            totalSpins={state.monthlyTotalSpins}
            onReturn={actions.monthlySummaryContinue}
          />
        </ScreenTransition>
      )}

      {/* ─── Welcome popup ─────────────────────────────────────────── */}
      <WelcomePopup
        open={phase === 'welcome'}
        spinsLeft={DAILY_SPIN_COUNT}
        onClose={actions.closeWelcome}
      />

      {/* ─── Tutorial overlay ──────────────────────────────────────── */}
      <TutorialOverlay
        open={phase === 'tutorial'}
        step={state.tutorialStep}
        onAdvance={actions.advanceTutorial}
        onSkip={actions.closeTutorial}
      />

      {/* ─── Win popup ─────────────────────────────────────────────── */}
      <WinPopup
        open={phase === 'win'}
        prize={state.wonPrize}
        onClose={actions.winAcknowledged}
      />

      {/* ─── Summary: daily (no win / spin-out) ────────────────────── */}
      <SummaryPopup
        open={phase === 'summary_daily'}
        variant="daily"
        prize={null}
        wonList={state.totalWonThisSession}
        onClaim={actions.summaryContinue}
        onReturn={actions.returnToLobby}
      />

      {/* ─── Summary: winning ──────────────────────────────────────── */}
      <SummaryPopup
        open={phase === 'summary_win'}
        variant="win"
        prize={state.wonPrize}
        wonList={state.totalWonThisSession}
        onClaim={actions.summaryContinue}
        onReturn={actions.returnToLobby}
      />

      {/* ─── Free game selection ───────────────────────────────────── */}
      <FreeGameSelection
        open={phase === 'free_game_select'}
        onSelect={actions.selectFreeGame}
        onSkip={() => dispatch({ type: 'SUMMARY_CONTINUE' })}
      />

      {/* ─── Paytable ──────────────────────────────────────────────── */}
      <PaytableModal
        open={phase === 'paytable'}
        onClose={actions.closePaytable}
        selectedSymbol={state.selectedSymbol}
        onSymbolClick={(sym) => { actions.selectSymbol(sym); }}
      />

      {/* ─── Monthly game info modal (existing, from lobby) ────────── */}
      <MonthlyGameModal
        open={phase === 'monthly_game'}
        onClose={actions.closeMonthly}
        onPlay={actions.enterGame}
      />

      {/* ─── Monthly unlock popup — overlay on GameScreen ──────────── */}
      <MonthlyUnlockPopup
        open={phase === 'monthly_unlock_popup'}
        dailyPlayCount={state.dailyPlayCountThisMonth}
        onOpenRewardRoom={actions.openMonthlyChestRoom}
      />

    </div>
  );
}
