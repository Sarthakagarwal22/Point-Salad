import { X, Trophy, Info } from "lucide-react";

const TutorialModal = ({ onClose }: { onClose: () => void }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    onClick={onClose}
  >
    <div
      className={`rounded-xl shadow-2xl max-w-lg w-full p-8 relative animate-in fade-in zoom-in duration-200 bg-slate-800 text-slate-100`}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-slate-400 hover:text-white"
        aria-label="Close tutorial"
      >
        <X size={24} />
      </button>
      <h2 className="text-2xl font-black mb-4 flex items-center gap-2">
        <Info className="text-blue-500" /> How to Play
      </h2>
      <ol className="space-y-6 text-base leading-relaxed">
        <li>
          <span className="font-bold text-emerald-500">Goal:</span> Collect the
          most points by drafting veggie and point cards and fulfilling scoring
          rules.
        </li>
        <li>
          <span className="font-bold text-emerald-500">On Your Turn:</span>
          <ul className="list-disc ml-6 mt-2 space-y-1">
            <li>
              Choose <span className="font-bold">2 veggies</span> from the
              market <span className="italic">or</span>{" "}
              <span className="font-bold">1 point card</span> from a draw pile.
            </li>
            <li>
              Veggies go face up in your hand. Point cards go face up and show a
              scoring rule.
            </li>
            <li>
              After drafting, refill the market from the piles if possible.
            </li>
          </ul>
        </li>
        <li>
          <span className="font-bold text-emerald-500">Point Cards:</span> Each
          point card has a unique scoring rule. Click the{" "}
          <Info size={16} className="inline mx-1 text-blue-500" /> icon to view
          a rule's details.
        </li>
        <li>
          <span className="font-bold text-emerald-500">Flipping:</span> Once per
          turn, you may flip a point card in your hand to its veggie side
          (permanent!).
        </li>
        <li>
          <span className="font-bold text-emerald-500">End of Game:</span> When
          all piles and the market are empty, scores are calculated. The player
          with the most points wins!{" "}
          <Trophy className="inline ml-1 text-yellow-400" />
        </li>
      </ol>
      <div className="mt-8 text-xs text-center text-slate-500">
        Tap outside the modal or the <X size={14} className="inline" /> to
        close.
      </div>
    </div>
  </div>
);

export default TutorialModal;
