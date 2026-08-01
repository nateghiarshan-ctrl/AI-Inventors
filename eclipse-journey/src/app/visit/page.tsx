"use client";

export default function VisitPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 px-6 bg-[#0B0E14]">
      <div className="max-w-5xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-mono font-bold text-white mb-4">Visit ECLIPSE</h1>
          <p className="text-gray-400 text-lg">Plan your journey to the ultimate space exploration centre.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="glass-card p-8">
            <h2 className="text-2xl font-bold font-mono text-cyan-400 mb-6">Opening Hours</h2>
            <ul className="space-y-4 text-gray-300">
              <li className="flex justify-between border-b border-white/10 pb-2">
                <span>Monday - Friday</span>
                <span>09:00 - 18:00</span>
              </li>
              <li className="flex justify-between border-b border-white/10 pb-2">
                <span>Saturday - Sunday</span>
                <span>10:00 - 20:00</span>
              </li>
              <li className="flex justify-between text-cyan-500 pb-2">
                <span>Planetarium Shows</span>
                <span>Every 2 hours</span>
              </li>
            </ul>
          </div>

          <div className="glass-card p-8 bg-cyan-950/20 border-cyan-500/30">
            <h2 className="text-2xl font-bold font-mono text-white mb-6">Book Tickets (Demo)</h2>
            <form className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Full Name</label>
                <input type="text" className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-cyan-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Date</label>
                  <input type="date" className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-cyan-500" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Tickets</label>
                  <input type="number" min="1" className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-cyan-500" defaultValue={1} />
                </div>
              </div>
              <button type="button" className="w-full py-4 mt-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg transition-colors">
                Confirm Booking
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
