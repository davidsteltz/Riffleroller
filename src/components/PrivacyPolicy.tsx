import React, { useEffect, useRef } from 'react';
import { ArrowLeft, CheckCircle2, Lock, Shield, Sparkles } from 'lucide-react';
import { RifflerollerWordmark } from './RifflerollerWordmark';
import { RRMonogramMark } from './RRMonogramMark';
import { FooterImprint } from './FooterAlmanacDateline';
import { COLLECTION_STATS } from '../engine/collectionStats';

interface PrivacyPolicyProps {
  onBack: () => void;
  onReturnToFoyer?: () => void;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onBack, onReturnToFoyer }) => {
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    mainRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      data-testid="privacy-policy-page"
      className="relative min-h-screen bg-[#081510] text-[#F5F1E6] selection:bg-[#C89B54]/30 selection:text-[#FAF7F0]"
    >
      <a
        href="#privacy-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[#C89B54] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#111915] focus:shadow-lg"
      >
        Skip to privacy policy
      </a>
      {/* Background vignette & atmospheric ambient gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-70"
        style={{
          background:
            'radial-gradient(ellipse 70% 45% at 50% 12%, rgba(200, 155, 84, 0.12) 0%, rgba(9, 28, 21, 0.65) 54%, rgba(6, 15, 11, 0.98) 100%)',
        }}
      />

      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#C89B54]/20 bg-[#081510]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1080px] items-center justify-between px-4 py-3 sm:px-6">
          <a
            href="#/foyer"
            onClick={(e) => {
              e.preventDefault();
              if (onReturnToFoyer) onReturnToFoyer();
              else onBack();
            }}
            className="inline-flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
            aria-label="Riffleroller home"
          >
            <RifflerollerWordmark variant="table" />
          </a>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="rr-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs font-medium"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Parlor</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Editorial Content */}
      <main
        id="privacy-content"
        ref={mainRef}
        tabIndex={-1}
        className="relative z-10 mx-auto max-w-[820px] px-4 py-8 sm:px-6 sm:py-12 focus:outline-none"
      >
        {/* Title & Epigraph */}
        <div className="border-b border-[#C89B54]/25 pb-8 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#CFA962]">
            <Shield className="h-3.5 w-3.5 text-[#CFA962]" aria-hidden="true" />
            <span>Riffleroller · Data Safeguards</span>
          </div>
          <h1 className="mt-3 font-display optical-align text-3xl sm:text-4xl font-semibold text-[#FAF5E8]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs font-mono text-[#B9B0A0] uppercase tracking-[0.1em]">
            Effective Date: December 2026 · Riffleroller.art
          </p>
          <p className="mt-4 font-display italic text-base sm:text-lg leading-relaxed text-[#DFD4BF]">
            “A quiet tabletop parlor built for physical intuition, leaf-by-leaf card shuffles, polyhedral dice, and the Woodblock Gallery—designed to be played immediately without tracking or advertising.”
          </p>
        </div>

        {/* Highlight Callout Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#C89B54]/25 bg-[#0D2119]/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F4D898]">
              <CheckCircle2 className="h-4 w-4 text-[#7DC79E] shrink-0" aria-hidden="true" />
              <span>Zero-Tracker Play</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#C6D2CC]">
              No advertising networks, marketing trackers, telemetry beacons, or third-party cookies.
            </p>
          </div>

          <div className="rounded-xl border border-[#C89B54]/25 bg-[#0D2119]/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F4D898]">
              <Sparkles className="h-4 w-4 text-[#E6C580] shrink-0" aria-hidden="true" />
              <span>Local-First Design</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#C6D2CC]">
              Solo card tables, dice, and dominoes work offline directly in your browser without signing in.
            </p>
          </div>

          <div className="rounded-xl border border-[#C89B54]/25 bg-[#0D2119]/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F4D898]">
              <Lock className="h-4 w-4 text-[#7BB8E8] shrink-0" aria-hidden="true" />
              <span>Private Cloud Sync</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#C6D2CC]">
              If you sign in, your notes and preferences sync securely via authenticated Firebase rules.
            </p>
          </div>
        </div>

        {/* Detailed Sections */}
        <article className="mt-10 space-y-9 text-sm leading-relaxed text-[#DCD4C4]">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#FAF5E8] flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#CFA962]">01.</span>
              <span>Our Guiding Principle</span>
            </h2>
            <p>
              Riffleroller (<code className="font-mono text-xs text-[#E6C580]">riffleroller.art</code>) is an interactive, tactile digital parlor created by <strong>Steltz Design</strong>. We respect your attention and your privacy. You can riffle-shuffle cards, roll dice, arrange dominoes, and explore all {COLLECTION_STATS.totalPlates} catalogued plates ({COLLECTION_STATS.uniqueFaces} card faces and {COLLECTION_STATS.selectableBacks} card backs across {COLLECTION_STATS.playableDecks} playable decks) in The Woodblock Gallery completely anonymously without ever creating an account or providing an email address.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#FAF5E8] flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#CFA962]">02.</span>
              <span>Information We Process When You Sign In</span>
            </h2>
            <p>
              Sign-in is completely optional and serves only two functional purposes: <strong>preserving your personal parlor state across devices</strong> (table finishes, sound/haptic preferences, saved Tarot spread presets, Ledger Notes, and bound Chapbook broadsides) and <strong>multiplayer seat identification</strong> in Live Euchre, Live Truco, and Live Mexican Train rooms.
            </p>
            <ul className="list-disc space-y-2 pl-5 text-xs sm:text-sm text-[#C9C2B2]">
              <li>
                <strong>Guest / Anonymous Session:</strong> When you play as a Guest, Firebase Authentication assigns a pseudonymous unique identifier (<code className="font-mono text-xs text-[#E6C580]">uid</code>) and your chosen parlor handle (e.g., “Brass Lantern”). No email address, password, or external identity is collected.
              </li>
              <li>
                <strong>Google Sign-In:</strong> If you choose to sign in with Google, Google OAuth provides your standard profile details (display name and email address) via Firebase Authentication. We use this strictly to authenticate your account and link your saved parlor data.
              </li>
              <li>
                <strong>Riffleroller Account:</strong> If you register an account with email and password, your email and cryptographically hashed password are stored securely via Firebase Authentication.
              </li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#FAF5E8] flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#CFA962]">03.</span>
              <span>What Parlor Data Is Stored</span>
            </h2>
            <p>When signed in, the application stores your personal parlor preferences and creations in your private Firebase Firestore document:</p>
            <ul className="list-disc space-y-2 pl-5 text-xs sm:text-sm text-[#C9C2B2]">
              <li>
                <strong>Table &amp; Audio Preferences:</strong> Table theme (Emerald, Midnight, Saddle, Claret, Smoked, Cognac), deck-matching switch, audio volume and mute settings, touch/gamepad haptics intensity, tarot reversals, polyhedral dice craft finish (Ivory, Brass, Obsidian, Mixed), and foyer return preferences.
              </li>
              <li>
                <strong>Custom Tarot Spread Presets:</strong> Any custom divination spread position labels and presets you choose to save.
              </li>
              <li>
                <strong>Parlor Ledger Notes:</strong> Up to 50 spread readings, character hunches, and story notes you manually choose to record.
              </li>
              <li>
                <strong>Personal Printed Chapbook:</strong> Up to 36 broadside vignette proofs and dealt hands you explicitly bind to your collection.
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#FAF5E8] flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#CFA962]">04.</span>
              <span>Multiplayer Room Privacy</span>
            </h2>
            <p>
              In Live Euchre, Live Truco, and Live Mexican Train multiplayer rooms:
            </p>
            <ul className="list-disc space-y-2 pl-5 text-xs sm:text-sm text-[#C9C2B2]">
              <li>
                <strong>Publicly Visible to Room Players:</strong> Only your public parlor handle (e.g., “Jane”), your seat position (South, West, North, or East), and live turn moves (bids, calls, cards or dominoes played) are shared with other players at the table.
              </li>
              <li>
                <strong>Never Disclosed:</strong> Your email address, account password, personal Ledger Notes, custom Tarot spreads, Chapbook entries, and table settings are <em>never</em> written to public room documents and are never visible to other players or the public lobby.
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#FAF5E8] flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#CFA962]">05.</span>
              <span>Local Storage &amp; Cookies</span>
            </h2>
            <p>
              Riffleroller uses browser <code className="font-mono text-xs text-[#E6C580]">localStorage</code> solely for functional, essential app operations: saving your active card table arrangement, local dice tray pool, solo Euchre/Truco/Dominoes/Mexican Train sessions, active multiplayer room codes, audio volume, custom Tarot spread presets, and an offline cache of your notes. We do not use marketing cookies, tracking pixels, or third-party advertising cookies.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#FAF5E8] flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#CFA962]">06.</span>
              <span>Third-Party Cloud Infrastructure</span>
            </h2>
            <p>
              Riffleroller relies on <strong>Google Firebase / Google Cloud Platform</strong> for secure account authentication (Firebase Auth), database persistence (Cloud Firestore), and application hosting. All data in transit is encrypted using industry-standard Transport Layer Security (TLS / HTTPS). Firestore security rules enforce strict access controls so only your authenticated user ID can read or update your private preferences and notes.
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#FAF5E8] flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#CFA962]">07.</span>
              <span>Data Retention &amp; Account Deletion</span>
            </h2>
            <p>
              You maintain full control over your data:
            </p>
            <ul className="list-disc space-y-2 pl-5 text-xs sm:text-sm text-[#C9C2B2]">
              <li>
                <strong>Individual Note &amp; Chapbook Deletion:</strong> You can delete any individual Ledger Note or bound Chapbook entry directly inside the drawer or modal at any time.
              </li>
              <li>
                <strong>Signing Out:</strong> You can sign out at any time from the account menu to return immediately to local-only play. Signing out clears the signed-in account’s locally cached Ledger Notes and Chapbook entries from this browser so another player on the same device never inherits them.
              </li>
              <li>
                <strong>Full Account &amp; Data Deletion:</strong> To request permanent deletion of your account and all associated Firestore records, email us at <a href="mailto:projects@steltzdesign.com" className="rr-link text-xs sm:text-sm">projects@steltzdesign.com</a> with your account email or handle. All data associated with your user ID in Firebase Authentication and Cloud Firestore will be permanently expunged.
              </li>
            </ul>
          </section>

          {/* Section 8 */}
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#FAF5E8] flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#CFA962]">08.</span>
              <span>Contact Us</span>
            </h2>
            <p>
              If you have any questions about this Privacy Policy or wish to exercise your privacy rights, please contact:
            </p>
            <div className="rounded-xl border border-[#C89B54]/25 bg-[#0A1A14]/80 p-4 text-xs font-mono text-[#D8D0C0] space-y-1">
              <p className="font-semibold text-[#F4D898]">David Steltz · Steltz Design</p>
              <p>Email: <a href="mailto:projects@steltzdesign.com" className="rr-link">projects@steltzdesign.com</a></p>
              <p>Studio: <a href="https://steltzdesign.com" target="_blank" rel="noopener noreferrer" className="rr-link">steltzdesign.com</a></p>
              <p>Application: <a href="https://riffleroller.art" className="rr-link">riffleroller.art</a></p>
            </div>
          </section>
        </article>

        {/* Back Button & Colophon */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#C89B54]/25 pt-6 text-xs text-[#AEA89B]">
          <button
            type="button"
            onClick={onBack}
            className="rr-btn-primary min-h-[40px] px-5 py-2 text-xs sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Parlor</span>
          </button>

          <div className="flex items-center gap-3">
            <RRMonogramMark
              variant="wax-seal"
              surface="dark"
              className="h-10 w-10 shrink-0"
            />
            <FooterImprint privacyActive />
          </div>
        </div>
      </main>
    </div>
  );
};
